-- Variant selection saved on order lines, with the option price delta
-- charged. order_items.variant_selection (jsonb) already exists; this
-- teaches place_customer_order to read `variant_selection` from each
-- p_items entry, validate it against product_variant_groups/options,
-- add the selected options' price_delta to the unit price, and store
-- the effective selection on the order item.
--
-- The same product may now appear once per variant (distinct lines);
-- the identical product+selection twice is still rejected. A missing
-- or partial selection defaults each unpicked group to its first
-- option, so older clients that send no variant_selection keep working
-- and still get a complete selection recorded.
--
-- Everything else (promo DEAL2026 = ৳5 off subtotals of ৳50 or more,
-- shipping, tax, idempotency) is unchanged from
-- 20261221000000_promo_discount.sql, which this replaces. The
-- 4-argument function stays as a wrapper so older clients keep working.
-- place_customer_order_supports_variants() lets /api/orders detect
-- whether this migration is live before accepting a variant order, so a
-- chosen option is never silently dropped by the older RPC.

-- Kept from the promo migration so this file is safe to apply on its own.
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
  v_variant_selection jsonb;
  v_variant_delta numeric(12, 2);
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
    from jsonb_to_recordset(p_items)
      as requested(product_id uuid, quantity integer, variant_selection jsonb)
    where requested.product_id is null
      or requested.quantity is null
      or requested.quantity < 1
      or requested.quantity > 100
      or (requested.variant_selection is not null
          and jsonb_typeof(requested.variant_selection) <> 'object')
  ) then
    raise exception 'Each order item must have a valid product and quantity.';
  end if;

  -- One line per product+variant; the same product in two variants is
  -- two lines, the identical selection twice is a duplicate.
  select count(*),
         count(distinct requested.product_id::text || ':' ||
               coalesce(requested.variant_selection::text, '{}'))
  into v_item_count, v_matched_count
  from jsonb_to_recordset(p_items)
    as requested(product_id uuid, quantity integer, variant_selection jsonb);

  if v_item_count <> v_matched_count then
    raise exception 'Duplicate order lines are not allowed in an order request.';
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
  where p.status = 'active'
    and p.id in (
      select requested.product_id
      from jsonb_to_recordset(p_items)
        as requested(product_id uuid, quantity integer, variant_selection jsonb)
    )
  order by p.id
  for update of p;

  select count(distinct p.id)
  into v_matched_count
  from public.products p
  join jsonb_to_recordset(p_items)
    as requested(product_id uuid, quantity integer, variant_selection jsonb)
    on requested.product_id = p.id
  where p.status = 'active';

  if v_matched_count <> (
    select count(distinct requested.product_id)
    from jsonb_to_recordset(p_items)
      as requested(product_id uuid, quantity integer, variant_selection jsonb)
  ) then
    raise exception 'One or more products are unavailable.';
  end if;

  -- Stock is shared across variant lines of the same product, so check
  -- the summed quantity per product, not each line on its own.
  if exists (
    select 1
    from public.products p
    join (
      select requested.product_id, sum(requested.quantity) as total_quantity
      from jsonb_to_recordset(p_items)
        as requested(product_id uuid, quantity integer, variant_selection jsonb)
      group by requested.product_id
    ) as totals on totals.product_id = p.id
    where p.stock < totals.total_quantity
  ) then
    raise exception 'Insufficient stock for one or more products.';
  end if;

  for v_item in
    select p.id, p.vendor_id, p.title, p.price, p.sale_price, p.stock,
           requested.quantity, requested.variant_selection
    from public.products p
    join jsonb_to_recordset(p_items)
      as requested(product_id uuid, quantity integer, variant_selection jsonb)
      on requested.product_id = p.id
    where p.status = 'active'
    order by p.id
  loop
    -- Effective selection: the picked option per group, defaulting an
    -- unpicked group to its first option. An unknown group or option
    -- (including any selection for a product without variants) rejects
    -- the whole order, so a tampered client can never invent a delta.
    if exists (
      select 1
      from jsonb_each_text(coalesce(v_item.variant_selection, '{}'::jsonb)) as picked
      where not exists (
        select 1
        from public.product_variant_groups g
        join public.product_variant_options o on o.group_id = g.id
        where g.product_id = v_item.id
          and g.name = picked.key
          and o.value = picked.value
      )
    ) then
      raise exception 'The selected option for product "%" is unavailable.', v_item.title;
    end if;

    select coalesce(jsonb_object_agg(effective.name, effective.value), '{}'::jsonb),
           coalesce(sum(effective.price_delta), 0)
    into v_variant_selection, v_variant_delta
    from (
      select g.name,
             coalesce(picked.value, first_option.value) as value,
             coalesce(picked.price_delta, first_option.price_delta) as price_delta
      from public.product_variant_groups g
      left join lateral (
        select o.value, o.price_delta
        from public.product_variant_options o
        where o.group_id = g.id
          and o.value = v_item.variant_selection ->> g.name
        limit 1
      ) as picked on true
      left join lateral (
        select o.value, o.price_delta
        from public.product_variant_options o
        where o.group_id = g.id
        order by o.sort_order asc, o.value asc
        limit 1
      ) as first_option on true
      where g.product_id = v_item.id
    ) as effective
    where effective.value is not null;

    v_unit_price := round(coalesce(v_item.sale_price, v_item.price) + v_variant_delta, 2);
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
      raise exception 'Promo code DEAL2026 needs a subtotal of ৳50.00 or more.';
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
    select p.id, p.vendor_id, p.title, p.sale_price, p.price,
           requested.quantity, requested.variant_selection
    from public.products p
    join jsonb_to_recordset(p_items)
      as requested(product_id uuid, quantity integer, variant_selection jsonb)
      on requested.product_id = p.id
    where p.status = 'active'
    order by p.id
  loop
    -- Same effective-selection computation as the pricing loop above
    -- (already validated there); kept in sync so the stored selection
    -- and unit price always match the charged subtotal.
    select coalesce(jsonb_object_agg(effective.name, effective.value), '{}'::jsonb),
           coalesce(sum(effective.price_delta), 0)
    into v_variant_selection, v_variant_delta
    from (
      select g.name,
             coalesce(picked.value, first_option.value) as value,
             coalesce(picked.price_delta, first_option.price_delta) as price_delta
      from public.product_variant_groups g
      left join lateral (
        select o.value, o.price_delta
        from public.product_variant_options o
        where o.group_id = g.id
          and o.value = v_item.variant_selection ->> g.name
        limit 1
      ) as picked on true
      left join lateral (
        select o.value, o.price_delta
        from public.product_variant_options o
        where o.group_id = g.id
        order by o.sort_order asc, o.value asc
        limit 1
      ) as first_option on true
      where g.product_id = v_item.id
    ) as effective
    where effective.value is not null;

    v_unit_price := round(coalesce(v_item.sale_price, v_item.price) + v_variant_delta, 2);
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
      variant_selection,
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
      nullif(v_variant_selection, '{}'::jsonb),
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

-- Capability probe for /api/orders: its mere existence proves the
-- variant-aware RPC above is live (same migration, applied atomically).
create or replace function public.place_customer_order_supports_variants()
returns boolean
language sql
security definer
set search_path = public, pg_temp
as $$
  select true;
$$;

revoke all on function public.place_customer_order_supports_variants()
  from public, anon;
grant execute on function public.place_customer_order_supports_variants()
  to authenticated;
