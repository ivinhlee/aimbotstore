-- T-803 — Reject stale admin edits before writing inventory.
begin;

revoke insert, update on public.products from authenticated;
grant update (is_active) on public.products to authenticated;
revoke insert, update, delete on public.product_images from authenticated;

alter function public.admin_upsert_product(jsonb) rename to admin_upsert_product_unversioned;
revoke all on function public.admin_upsert_product_unversioned(jsonb) from public, anon, authenticated, service_role;

create function public.admin_upsert_product(p_product jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected timestamptz;
  v_current timestamptz;
  v_product_id uuid;
  v_groups jsonb := '[]'::jsonb;
  v_values jsonb;
  v_group jsonb;
  v_option jsonb;
  v_variant jsonb;
  v_name text;
  v_error constant jsonb := jsonb_build_object(
    'ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Thông tin thuộc tính hoặc biến thể không hợp lệ.'
  );
  v_uuid constant text := '^([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$';
  v_whitespace constant text := U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF';
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'message', 'Bạn không có quyền thực hiện thao tác này.');
  end if;

  if jsonb_typeof(p_product) is distinct from 'object' then
    return v_error;
  end if;

  if jsonb_typeof(p_product -> 'id') = 'string' then
    v_product_id := (p_product ->> 'id')::uuid;
    select p.updated_at, p.option_groups into v_current, v_groups
    from public.products as p
    where p.id = v_product_id
    for update;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy sản phẩm.');
    end if;
    if not (p_product ? 'expectedUpdatedAt')
      and (v_groups <> '[]'::jsonb or jsonb_typeof(p_product -> 'optionGroups') = 'array' and p_product -> 'optionGroups' <> '[]'::jsonb)
    then
      return jsonb_build_object(
        'ok', false, 'code', 'VALIDATION_ERROR',
        'message', 'Sản phẩm có biến thể. Vui lòng tải lại trang trước khi lưu.'
      );
    end if;
  end if;

  if p_product ? 'expectedUpdatedAt' then
    if jsonb_typeof(p_product -> 'expectedUpdatedAt') is distinct from 'string'
      or (p_product ->> 'expectedUpdatedAt') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,6})?(Z|[+-][0-9]{2}:[0-9]{2})$'
      or jsonb_typeof(p_product -> 'id') is distinct from 'string'
      or (p_product ->> 'id') !~* v_uuid
    then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Phiên bản sản phẩm không hợp lệ.');
    end if;
    begin
      v_expected := (p_product ->> 'expectedUpdatedAt')::timestamptz;
    exception when invalid_datetime_format or datetime_field_overflow or invalid_time_zone_displacement_value then
      return jsonb_build_object('ok', false, 'code', 'VALIDATION_ERROR', 'message', 'Phiên bản sản phẩm không hợp lệ.');
    end;

    v_product_id := (p_product ->> 'id')::uuid;
    select p.updated_at into v_current
    from public.products as p
    where p.id = v_product_id
    for update;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy sản phẩm.');
    end if;
    if v_current is distinct from v_expected then
      return jsonb_build_object(
        'ok', false, 'code', 'VALIDATION_ERROR',
        'message', 'Sản phẩm hoặc tồn kho đã thay đổi. Vui lòng tải lại trang trước khi lưu.'
      );
    end if;
  end if;

  if (p_product ? 'optionGroups') <> (p_product ? 'variants') then
    return v_error;
  end if;
  if p_product ? 'optionGroups' then
    if jsonb_typeof(p_product -> 'optionGroups') is distinct from 'array'
      or jsonb_typeof(p_product -> 'variants') is distinct from 'array'
    then
      return v_error;
    end if;
    if jsonb_array_length(p_product -> 'optionGroups') > 2 or jsonb_array_length(p_product -> 'variants') > 100 then
      return v_error;
    end if;

    for v_group in select value from jsonb_array_elements(p_product -> 'optionGroups')
    loop
      if jsonb_typeof(v_group) is distinct from 'object'
        or jsonb_typeof(v_group -> 'name') is distinct from 'string'
        or jsonb_typeof(v_group -> 'values') is distinct from 'array'
      then
        return v_error;
      end if;
      if (v_group - 'name' - 'values') <> '{}'::jsonb or jsonb_array_length(v_group -> 'values') not between 1 and 10 then
        return v_error;
      end if;
      v_name := btrim(v_group ->> 'name', v_whitespace);
      if char_length(v_name) not between 1 and 50 or exists (
        select 1 from jsonb_array_elements(v_groups) as grp(value)
        where lower(grp.value ->> 'name') = lower(v_name)
      ) then
        return v_error;
      end if;
      v_group := jsonb_set(v_group, '{name}', to_jsonb(v_name));

      v_values := '[]'::jsonb;
      for v_option in select value from jsonb_array_elements(v_group -> 'values')
      loop
        if jsonb_typeof(v_option) is distinct from 'object'
          or jsonb_typeof(v_option -> 'id') is distinct from 'string'
          or (v_option ->> 'id') !~* v_uuid
          or jsonb_typeof(v_option -> 'name') is distinct from 'string'
          or coalesce(jsonb_typeof(v_option -> 'imagePath'), '') not in ('null', 'string')
        then
          return v_error;
        end if;
        if (v_option - 'id' - 'name' - 'imagePath') <> '{}'::jsonb then
          return v_error;
        end if;
        v_name := btrim(v_option ->> 'name', v_whitespace);
        if char_length(v_name) not between 1 and 50 or exists (
          select 1 from jsonb_array_elements(v_values) as opt(value)
          where lower(opt.value ->> 'name') = lower(v_name)
        ) then
          return v_error;
        end if;
        v_values := v_values || jsonb_build_array(jsonb_set(v_option, '{name}', to_jsonb(v_name)));
      end loop;
      v_groups := v_groups || jsonb_build_array(jsonb_set(v_group, '{values}', v_values));
    end loop;

    for v_variant in select value from jsonb_array_elements(p_product -> 'variants')
    loop
      if jsonb_typeof(v_variant) is distinct from 'object'
        or jsonb_typeof(v_variant -> 'id') is distinct from 'string'
        or (v_variant ->> 'id') !~* v_uuid
        or jsonb_typeof(v_variant -> 'valueIds') is distinct from 'array'
        or coalesce(jsonb_typeof(v_variant -> 'imagePath'), '') not in ('null', 'string')
      then
        return v_error;
      end if;
      if (v_variant - 'id' - 'valueIds' - 'stock' - 'isActive' - 'imagePath') <> '{}'::jsonb
        or exists (
          select 1 from jsonb_array_elements(v_variant -> 'valueIds') as selection(value)
          where jsonb_typeof(selection.value) is distinct from 'string'
            or (selection.value #>> '{}') !~* v_uuid
        )
      then
        return v_error;
      end if;
    end loop;
    p_product := jsonb_set(p_product, '{optionGroups}', v_groups);
  end if;

  return public.admin_upsert_product_unversioned(p_product - 'expectedUpdatedAt');
end;
$$;

revoke all on function public.admin_upsert_product(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.admin_upsert_product(jsonb) to authenticated;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current_status text;
  v_item record;
  v_variant_active boolean;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'message', 'Bạn không có quyền thực hiện thao tác này.');
  end if;

  select o.order_status into v_current_status
  from public.orders as o
  where o.id = p_order_id
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy đơn hàng.');
  end if;

  if p_new_status is null
    or p_new_status not in ('pending', 'confirmed', 'shipping', 'delivered', 'cancelled')
  then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STATUS', 'message', 'Trạng thái đơn hàng không hợp lệ.');
  end if;

  if not (
    (v_current_status = 'pending' and p_new_status in ('confirmed', 'cancelled'))
    or (v_current_status = 'confirmed' and p_new_status in ('shipping', 'cancelled'))
    or (v_current_status = 'shipping' and p_new_status = 'delivered')
  ) then
    return jsonb_build_object(
      'ok', false,
      'code', 'INVALID_TRANSITION',
      'current_status', v_current_status,
      'message', 'Không thể chuyển trạng thái đơn hàng.'
    );
  end if;

  if p_new_status = 'cancelled' then
    perform p.id
    from public.products as p
    where p.id in (select oi.product_id from public.order_items as oi where oi.order_id = p_order_id)
    order by p.id
    for update;

    for v_item in
      select oi.product_id, oi.variant_id, sum(oi.quantity)::integer as quantity
      from public.order_items as oi
      where oi.order_id = p_order_id
      group by oi.product_id, oi.variant_id
      order by oi.product_id, oi.variant_id
    loop
      v_variant_active := true;
      if v_item.variant_id is not null then
        update public.product_variants as pv
        set stock = pv.stock + v_item.quantity
        where pv.id = v_item.variant_id and pv.product_id = v_item.product_id
        returning pv.is_active into strict v_variant_active;
      end if;
      -- Also bump the product version when restoring a disabled variant.
      update public.products as p
      set stock = p.stock + case when v_variant_active then v_item.quantity else 0 end
      where p.id = v_item.product_id;
    end loop;
  end if;

  update public.orders as o
  set order_status = p_new_status, updated_at = now()
  where o.id = p_order_id;

  return jsonb_build_object('ok', true, 'order_status', p_new_status);
end;
$$;

commit;
