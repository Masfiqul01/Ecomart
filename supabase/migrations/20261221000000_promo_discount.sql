-- Promo discount applied to charged order totals.
-- Masfi approved 2026-12-21. Rules mirror lib/promo.ts: DEAL2026 = $5 off
-- subtotals of $50 or more, applied once, total never below zero.
-- The 4-argument function stays as a wrapper so older clients keep working.

alter table public.orders
  add column if not exists promo_code text,
  add column if not exists discount_amount numeric(12, 2) not null default 0
    check (discount_amount >= 0);

create or replace function public.place_customer_order(
  p_idempotency_key uuid,
  p_items jsonb,
  p_shipping_address jsonb,
  p_delivery_method public.delivery_method,
  p_promo_code text default null
)
returns table (order_id uuid, order_number text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_customer_id uuid := auth.uid();
  v_item_count integer;
  v_matched_count integer;
  v_subtotal numeric(12, 2) := 0;
  v_shipping_fee numeric(12, 2);
  v_tax_amount numeric(12, 2);
  v_total_amount numeric(12, 2);
  v_promo_code text;
  v_discount_amount numeric(12, 2) := 0;
  v_order_id uuid;
  v_order_number text;
  v_fingerprint text;
  v_existing_fingerprint text;
  v_item record;
  v_unit_price numeric(12, 2);
  v_image_url text;
begin
  if v_customer_id is null or not exists (
    select 1
    from public.profiles
    where id = v_customer_id
      and role = 'customer'
      and account_status = 'active'
  ) then
    raise exception 'An active customer account is required to place an order.';
  end if;

  if p_idempotency_key is null
    or jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) < 1
    or jsonb_array_length(p_items) > 40
  then
    raise exception 'The order request is invalid.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as requested(product_id uuid, quantity integer)
    where requested.product_id is null
      or requested.quantity is null
      or requested.quantity < 1
      or requested.quantity > 100
  ) then
    raise exception 'Each order item must have a valid product and quantity.';
  end if;

  select count(*), count(distinct requested.product_id)
  into v_item_count, v_matched_count
  from jsonb_to_recordset(p_items) as requested(product_id uuid, quantity integer);

  if v_item_count <> v_matched_count then
    raise exception 'Duplicate products are not allowed in an order request.';
  end if;

  if p_shipping_address is null
    or jsonb_typeof(p_shipping_address) is distinct from 'object'
    or coalesce(length(btrim(p_shipping_address ->> 'fullName')), 0) not between 1 and 120
    or coalesce(length(btrim(p_shipping_address ->> 'email')), 0) not between 3 and 254
    or (p_shipping_address ->> 'email') !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or coalesce(length(btrim(p_shipping_address ->> 'phone')), 0) not between 5 and 40
    or coalesce(length(btrim(p_shipping_address ->> 'street')), 0) not between 1 and 300
    or coalesce(length(btrim(p_shipping_address ->> 'city')), 0) not between 1 and 120
    or coalesce(length(btrim(p_shipping_address ->> 'state')), 0) not between 1 and 120
    or coalesce(length(btrim(p_shipping_address ->> 'zipCode')), 0) not between 1 and 32
  then
    raise exception 'A valid shipping address is required.';
  end if;

  if p_delivery_method not in ('standard', 'eco') then
    raise exception 'The selected delivery method is invalid.';
  end if;

  v_promo_code := nullif(regexp_replace(upper(btrim(coalesce(p_promo_code, ''))), '\s+', '', 'g'), '');

  v_fingerprint := md5(jsonb_build_object(
    'items', p_items,
    'shippingAddress', p_shipping_address,
    'deliveryMethod', p_delivery_method,
    'promoCode', v_promo_code
  )::text);

  perform pg_advisory_xact_lock(
    hashtextextended(v_customer_id::text || ':' || p_idempotency_key::text, 0)
  );

  select o.id, o.order_number, o.request_fingerprint
  into v_order_id, v_order_number, v_existing_fingerprint
  from public.orders o
  where o.customer_id = v_customer_id
    and o.idempotency_key = p_idempotency_key;

  if found then
    if v_existing_fingerprint is distinct from v_fingerprint then
      raise exception 'This order request key was already used for different order details.';
    end if;
    return query select v_order_id, v_order_number;
    return;
  end if;

  perform p.id
  from public.products p
  join jsonb_to_recordset(p_items) as requested(product_id uuid, quantity integer)
    on requested.product_id = p.id
  where p.status = 'active'
  order by p.id
  for update of p;

  select count(*)
  into v_matched_count
  from public.products p
  join jsonb_to_recordset(p_items) as requested(product_id uuid, quantity integer)
    on requested.product_id = p.id
  where p.status = 'active';

  if v_matched_count <> v_item_count then
    raise exception 'One or more products are unavailable.';
  end if;

  for v_item in
    select p.id, p.vendor_id, p.title, p.price, p.sale_price, p.stock, requested.quantity
    from public.products p
    join jsonb_to_recordset(p_items) as requested(product_id uuid, quantity integer)
      on requested.product_id = p.id
    where p.status = 'active'
    order by p.id
  loop
    if v_item.stock < v_item.quantity then
      raise exception 'Insufficient stock for product "%".', v_item.title;
    end if;

    v_unit_price := round(coalesce(v_item.sale_price, v_item.price), 2);
    if v_unit_price < 0 then
      raise exception 'The price for product "%" is invalid.', v_item.title;
    end if;
    v_subtotal := v_subtotal + v_unit_price * v_item.quantity;
  end loop;

  -- Promo rules mirror lib/promo.ts (single source of truth on the client;
  -- enforced again here so the charged total can never be manipulated).
  if v_promo_code is not null then
    if v_promo_code <> 'DEAL2026' then
      raise exception 'The promo code "%" is not valid.', v_promo_code;
    end if;
    if v_subtotal < 50.00 then
      raise exception 'Promo code DEAL2026 needs a subtotal of $50.00 or more.';
    end if;
    v_discount_amount := least(5.00, v_subtotal);
  end if;

  v_shipping_fee := case p_delivery_method when 'standard' then 5.00 else 0.00 end;
  v_tax_amount := round(v_subtotal * 0.08, 2);
  v_total_amount := greatest(v_subtotal - v_discount_amount + v_shipping_fee + v_tax_amount, 0);
  v_order_number := 'ES-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));

  insert into public.orders (
    order_number,
    customer_id,
    status,
    subtotal,
    shipping_fee,
    tax_amount,
    total_amount,
    shipping_address,
    billing_address,
    delivery_method,
    payment_method,
    payment_status,
    promo_code,
    discount_amount,
    idempotency_key,
    request_fingerprint
  )
  values (
    v_order_number,
    v_customer_id,
    'pending',
    v_subtotal,
    v_shipping_fee,
    v_tax_amount,
    v_total_amount,
    p_shipping_address,
    p_shipping_address,
    p_delivery_method,
    'manual',
    'pending',
    v_promo_code,
    v_discount_amount,
    p_idempotency_key,
    v_fingerprint
  )
  returning id into v_order_id;

  for v_item in
    select p.id, p.vendor_id, p.title, p.sale_price, p.price, requested.quantity
    from public.products p
    join jsonb_to_recordset(p_items) as requested(product_id uuid, quantity integer)
      on requested.product_id = p.id
    where p.status = 'active'
    order by p.id
  loop
    v_unit_price := round(coalesce(v_item.sale_price, v_item.price), 2);
    select pi.url into v_image_url
    from public.product_images pi
    where pi.product_id = v_item.id
    order by pi.is_primary desc, pi.sort_order asc
    limit 1;

    update public.products
    set stock = stock - v_item.quantity
    where id = v_item.id;

    insert into public.order_items (
      order_id,
      product_id,
      vendor_id,
      product_title_snapshot,
      product_image_snapshot,
      unit_price,
      quantity,
      line_total,
      item_status
    )
    values (
      v_order_id,
      v_item.id,
      v_item.vendor_id,
      v_item.title,
      v_image_url,
      v_unit_price,
      v_item.quantity,
      v_unit_price * v_item.quantity,
      'processing'
    );

    insert into public.stock_movements (product_id, vendor_id, change, reason, updated_by)
    values (
      v_item.id,
      v_item.vendor_id,
      -v_item.quantity,
      'Customer order ' || v_order_number,
      v_customer_id::text
    );
  end loop;

  insert into public.order_status_history (order_id, status, note, changed_by)
  values (
    v_order_id,
    'pending',
    'Order placed; manual payment is pending verification.',
    v_customer_id
  );

  return query select v_order_id, v_order_number;
end;
$$;


create or replace function public.place_customer_order(
  p_idempotency_key uuid,
  p_items jsonb,
  p_shipping_address jsonb,
  p_delivery_method public.delivery_method
)
returns table (order_id uuid, order_number text)
language sql
security definer
set search_path = public, pg_temp
as $$
  select * from public.place_customer_order(
    p_idempotency_key, p_items, p_shipping_address, p_delivery_method, null::text
  );
$$;

revoke all on function public.place_customer_order(uuid, jsonb, jsonb, public.delivery_method, text)
  from public, anon;
grant execute on function public.place_customer_order(uuid, jsonb, jsonb, public.delivery_method, text)
  to authenticated;
revoke all on function public.place_customer_order(uuid, jsonb, jsonb, public.delivery_method)
  from public, anon;
grant execute on function public.place_customer_order(uuid, jsonb, jsonb, public.delivery_method)
  to authenticated;
