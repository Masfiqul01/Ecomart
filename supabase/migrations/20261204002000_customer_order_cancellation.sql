create or replace function public.cancel_customer_order(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_customer_id uuid := auth.uid();
  v_order public.orders%rowtype;
  v_item record;
begin
  if v_customer_id is null or not exists (
    select 1
    from public.profiles
    where id = v_customer_id
      and role = 'customer'
      and account_status = 'active'
  ) then
    raise exception 'An active customer account is required to cancel an order.';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
    and customer_id = v_customer_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_order.status <> 'pending' or v_order.payment_status <> 'pending' then
    raise exception 'Only unpaid pending orders can be cancelled.';
  end if;

  for v_item in
    select oi.product_id, oi.vendor_id, oi.quantity
    from public.order_items oi
    where oi.order_id = v_order.id
      and oi.product_id is not null
    order by oi.product_id
    for update
  loop
    update public.products
    set stock = stock + v_item.quantity
    where id = v_item.product_id;

    if found then
      insert into public.stock_movements (product_id, vendor_id, change, reason, updated_by)
      values (
        v_item.product_id,
        v_item.vendor_id,
        v_item.quantity,
        'Cancellation of order ' || v_order.order_number,
        v_customer_id::text
      );
    end if;
  end loop;

  update public.order_items
  set item_status = 'cancelled'
  where order_id = v_order.id;

  update public.orders
  set status = 'cancelled'
  where id = v_order.id;

  insert into public.order_status_history (order_id, status, note, changed_by)
  values (
    v_order.id,
    'cancelled',
    'Order cancelled before payment verification; reserved stock was restored.',
    v_customer_id
  );

  return v_order.order_number;
end;
$$;

revoke all on function public.cancel_customer_order(uuid) from public, anon;
grant execute on function public.cancel_customer_order(uuid) to authenticated;
