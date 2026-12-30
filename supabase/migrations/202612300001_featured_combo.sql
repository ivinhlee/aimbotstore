-- T-813: apply one featured combo before vouchers and retain its order snapshot.
alter table public.featured_groups
  add column combo_discount_percent smallint
    check (combo_discount_percent between 1 and 99);

alter table public.orders
  add column combo_discount_amount bigint not null default 0,
  add column combo_group_name text,
  add constraint orders_combo_snapshot_check check (
    (combo_discount_amount = 0 and combo_group_name is null)
    or (combo_discount_amount > 0 and combo_group_name is not null)
  ),
  drop constraint orders_total_check,
  add constraint orders_total_check check (
    total = subtotal - combo_discount_amount - discount_amount + shipping_fee
  );

-- RLS remains in force. All members must be present and still publicly available.
create or replace function public.quote_featured_combo(p_items jsonb)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_empty constant jsonb := '{"combo_discount_amount":0,"combo_group_name":null}'::jsonb;
  v_result jsonb;
begin
  if jsonb_typeof(p_items) is distinct from 'array' then
    return v_empty;
  end if;
  if jsonb_array_length(p_items) not between 1 and 50 then
    return v_empty;
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_items) as line(item)
    where jsonb_typeof(item) is distinct from 'object'
      or jsonb_typeof(item -> 'product_id') is distinct from 'string'
      or (item ->> 'product_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or jsonb_typeof(item -> 'quantity') is distinct from 'number'
      or (item ->> 'quantity') !~ '^[1-9][0-9]?$'
  ) then
    return v_empty;
  end if;

  with cart as (
    select (item ->> 'product_id')::uuid as product_id,
           sum((item ->> 'quantity')::integer) as quantity
    from jsonb_array_elements(p_items) as line(item)
    group by 1
  ), eligible as (
    select fg.id, fg.name,
           floor(sum(coalesce(p.sale_price, p.price))::numeric
                 * min(cart.quantity) * fg.combo_discount_percent / 100)::bigint as amount
    from public.featured_groups as fg
    join public.featured_group_products as members on members.group_id = fg.id
    left join cart on cart.product_id = members.product_id
    left join public.products as p on p.id = members.product_id and p.is_active
    where fg.is_active and fg.combo_discount_percent is not null
    group by fg.id, fg.name, fg.combo_discount_percent
    having count(*) >= 2
       and count(cart.product_id) = count(*)
       and count(p.id) = count(*)
  )
  select jsonb_build_object('combo_discount_amount', amount, 'combo_group_name', name)
    into v_result
  from eligible
  where amount > 0
  order by amount desc, id asc
  limit 1;

  return coalesce(v_result, v_empty);
end;
$$;

revoke all on function public.quote_featured_combo(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.quote_featured_combo(jsonb) to anon, authenticated;

create or replace function public.admin_upsert_featured_group(
  p_group jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group_id uuid;
  v_name text;
  v_description text;
  v_sort_order integer;
  v_is_active boolean;
  v_combo_discount_percent smallint;
  v_products jsonb;
  v_product_count integer;
  v_entry jsonb;
  v_product_id uuid;
  v_product_sort integer;
  v_seen uuid[] := array[]::uuid[];
  v_kept uuid[] := array[]::uuid[];
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'message', 'Bạn không có quyền thực hiện thao tác này.');
  end if;

  if p_group is null or jsonb_typeof(p_group) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Dữ liệu nhóm không hợp lệ.');
  end if;

  v_name := nullif(btrim(coalesce(p_group ->> 'name', '')), '');
  v_description := nullif(btrim(coalesce(p_group ->> 'description', '')), '');
  v_sort_order := coalesce((p_group ->> 'sortOrder')::integer, 0);
  v_is_active := coalesce((p_group ->> 'isActive')::boolean, true);
  v_products := p_group -> 'products';

  if v_name is null or char_length(v_name) not between 2 and 80
    or (v_description is not null and char_length(v_description) > 500)
    or v_sort_order < 0
    or jsonb_typeof(v_products) is distinct from 'array'
    or jsonb_array_length(v_products) > 12
  then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Dữ liệu nhóm sản phẩm nổi bật không hợp lệ.');
  end if;
  v_product_count := jsonb_array_length(v_products);

  for v_entry in select value from jsonb_array_elements(v_products) as e(value)
  loop
    if jsonb_typeof(v_entry) is distinct from 'object'
      or jsonb_typeof(v_entry -> 'productId') is distinct from 'string'
      or (v_entry ->> 'productId') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or (v_entry ->> 'sortOrder') !~ '^[0-9]+$'
    then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Dữ liệu sản phẩm trong nhóm không hợp lệ.');
    end if;

    v_product_id := (v_entry ->> 'productId')::uuid;
    if v_product_id = any(v_seen) then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Một sản phẩm chỉ được xuất hiện một lần trong nhóm.');
    end if;
    v_seen := array_append(v_seen, v_product_id);
  end loop;

  -- Preflight: mọi productId phải tồn tại và còn bán.
  for v_product_id in select unnest(v_seen)
  loop
    if not exists (
      select 1 from public.products as pr
      where pr.id = v_product_id and pr.is_active = true
    ) then
      return jsonb_build_object(
        'ok', false,
        'code', 'PRODUCT_NOT_FOUND',
        'product_id', v_product_id,
        'message', 'Sản phẩm không tồn tại hoặc đã bị ẩn.'
      );
    end if;
  end loop;

  -- Preflight trước khi ghi: khóa group (nếu update) + kiểm tra tồn tại.
  v_group_id := nullif(btrim(coalesce(p_group ->> 'id', '')), '')::uuid;
  if v_group_id is not null then
    select fg.combo_discount_percent into v_combo_discount_percent
    from public.featured_groups as fg where fg.id = v_group_id for update;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy nhóm sản phẩm nổi bật.');
    end if;
  end if;

  -- Missing means an older caller left the setting unchanged; JSON null switches it off.
  if p_group ? 'comboDiscountPercent' then
    if p_group -> 'comboDiscountPercent' = 'null'::jsonb then
      v_combo_discount_percent := null;
    elsif jsonb_typeof(p_group -> 'comboDiscountPercent') = 'number'
      and (p_group ->> 'comboDiscountPercent') ~ '^[1-9][0-9]?$'
    then
      v_combo_discount_percent := (p_group ->> 'comboDiscountPercent')::smallint;
    else
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Mức giảm combo phải từ 1 đến 99%.');
    end if;
  end if;

  if v_combo_discount_percent is not null and v_product_count < 2 then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Combo cần ít nhất 2 sản phẩm.');
  end if;

  begin
    if v_group_id is null then
      insert into public.featured_groups (name, description, sort_order, is_active, combo_discount_percent)
      values (v_name, v_description, v_sort_order, v_is_active, v_combo_discount_percent)
      returning id into v_group_id;
    else
      update public.featured_groups
      set name = v_name,
          description = v_description,
          sort_order = v_sort_order,
          is_active = v_is_active,
          combo_discount_percent = v_combo_discount_percent
      where id = v_group_id;
    end if;

    -- Đồng bộ danh sách sản phẩm: xóa bị bỏ, upsert sort_order, insert mới.
    for v_entry in select value from jsonb_array_elements(v_products) as e(value)
    loop
      v_product_id := (v_entry ->> 'productId')::uuid;
      v_product_sort := coalesce((v_entry ->> 'sortOrder')::integer, 0);
      v_kept := array_append(v_kept, v_product_id);

      insert into public.featured_group_products (group_id, product_id, sort_order)
      values (v_group_id, v_product_id, v_product_sort)
      on conflict (group_id, product_id)
      do update set sort_order = excluded.sort_order;
    end loop;

    delete from public.featured_group_products
    where group_id = v_group_id
      and (v_product_count = 0 or product_id <> all(v_kept));
  exception when others then
    raise;
  end;

  return jsonb_build_object('ok', true, 'group_id', v_group_id);
end;
$$;

revoke all on function public.admin_upsert_featured_group(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.admin_upsert_featured_group(jsonb) to authenticated;

create or replace function public.create_order(
  p_items jsonb,
  p_customer_name text,
  p_phone text,
  p_email text default null,
  p_shipping_address text default null,
  p_note text default null,
  p_payment_method text default null,
  p_client_token uuid default null,
  p_voucher_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_variant_id uuid;
  v_variant_ids uuid[] := array[]::uuid[];
  v_option_groups jsonb;
  v_variant_value_ids uuid[];
  v_variant_label text;
  v_ids uuid[] := array[]::uuid[];
  v_quantities integer[] := array[]::integer[];
  v_position integer;
  v_requested integer;
  v_product_name text;
  v_price bigint;
  v_stock integer;
  v_is_active boolean;
  v_subtotal bigint := 0;
  v_shipping_fee bigint := 30000;
  v_free_shipping_threshold bigint := 500000;
  v_setting jsonb;
  v_setting_numeric numeric;
  v_total bigint;
  v_payment_status text;
  v_user_id uuid := auth.uid();
  v_existing public.orders%rowtype;
  v_existing_order_code text;
  v_existing_order_id uuid;
  v_existing_user_id uuid;
  v_order_id uuid;
  v_order_code text;
  v_code_alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_attempt integer;
  v_constraint_name text;
  v_item_record record;
  v_voucher_code text;
  v_voucher public.vouchers%rowtype;
  v_voucher_id uuid := null;
  v_discount bigint := 0;
  v_combo_quote jsonb;
  v_combo_discount bigint;
  v_combo_group_name text;
  v_voucher_subtotal bigint;
begin
  -- Step 1: defense-in-depth validation; no client-supplied prices are accepted.
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Danh sách sản phẩm không hợp lệ.');
  end if;
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Danh sách sản phẩm không hợp lệ.');
  end if;
  if p_payment_method is null
    or p_payment_method not in ('cod', 'bank_transfer', 'mock_online')
    or p_customer_name is null
    or char_length(btrim(p_customer_name)) not between 2 and 80
    or p_phone is null
    or p_phone !~ '^0[35789][0-9]{8}$'
    or p_shipping_address is null
    or char_length(btrim(p_shipping_address)) not between 5 and 200
    or (p_email is not null and char_length(p_email) > 254)
    or (p_note is not null and char_length(p_note) > 500)
  then
    return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Thông tin đặt hàng không hợp lệ.');
  end if;

  for v_item in select value from jsonb_array_elements(p_items) as e(value)
  loop
    if jsonb_typeof(v_item) is distinct from 'object'
      or jsonb_typeof(v_item -> 'product_id') is distinct from 'string'
      or (v_item ->> 'product_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or (v_item ->> 'variant_id' is not null and (
        jsonb_typeof(v_item -> 'variant_id') is distinct from 'string'
        or (v_item ->> 'variant_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      ))
      or jsonb_typeof(v_item -> 'quantity') is distinct from 'number'
      or (v_item ->> 'quantity') !~ '^[0-9]+$'
      or char_length(v_item ->> 'quantity') > 2
    then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Danh sách sản phẩm không hợp lệ.');
    end if;

    v_product_id := (v_item ->> 'product_id')::uuid;
    v_variant_id := (v_item ->> 'variant_id')::uuid;
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity not between 1 and 99 then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Số lượng sản phẩm không hợp lệ.');
    end if;

    select line.position::integer into v_position
    from unnest(v_ids, v_variant_ids) with ordinality as line(product_id, variant_id, position)
    where line.product_id = v_product_id and line.variant_id is not distinct from v_variant_id;
    if v_position is null then
      v_ids := array_append(v_ids, v_product_id);
      v_variant_ids := array_append(v_variant_ids, v_variant_id);
      v_quantities := array_append(v_quantities, v_quantity);
    else
      if v_quantities[v_position] + v_quantity > 99 then
        return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Tổng số lượng sản phẩm vượt giới hạn.');
      end if;
      v_quantities[v_position] := v_quantities[v_position] + v_quantity;
    end if;
  end loop;

  -- Serialize retries for the same non-null token before any inventory locks/checks.
  if p_client_token is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtext('aimbot:create_order'::text),
      pg_catalog.hashtext(p_client_token::text)
    );
  end if;

  -- Step 2: idempotency — runs BEFORE any voucher handling (D-034 §5.8).
  if p_client_token is not null then
    select o.order_code, o.id, o.user_id
      into v_existing_order_code, v_existing_order_id, v_existing_user_id
    from public.orders as o
    where o.client_token = p_client_token;
    if found then
      if v_existing_user_id is not distinct from v_user_id then
        return jsonb_build_object(
          'ok', true,
          'order_code', v_existing_order_code,
          'order_id', v_existing_order_id,
          'idempotent', true
        );
      end if;

      return jsonb_build_object(
        'ok', false,
        'code', 'TOKEN_CONFLICT',
        'message', 'Phiên đặt hàng không hợp lệ, vui lòng tải lại trang và thử lại.'
      );
    end if;
  end if;

  -- Step 3: lock all existing products in deterministic UUID order.
  perform p.id
  from public.products as p
  where p.id = any(v_ids)
  order by p.id
  for update;

  -- Step 4: validate availability and calculate subtotal from authoritative prices.
  for v_item_record in
    select ids.product_id, ids.variant_id, ids.quantity
    from unnest(v_ids, v_variant_ids, v_quantities) as ids(product_id, variant_id, quantity)
    order by ids.product_id, ids.variant_id
  loop
    select p.name, coalesce(p.sale_price, p.price), p.stock, p.is_active, p.option_groups
      into v_product_name, v_price, v_stock, v_is_active, v_option_groups
    from public.products as p
    where p.id = v_item_record.product_id;

    if found and v_is_active and v_item_record.variant_id is not null then
      select pv.stock into v_stock
      from public.product_variants as pv
      where pv.id = v_item_record.variant_id and pv.product_id = v_item_record.product_id and pv.is_active;
      if not found then
        v_is_active := false;
      end if;
    end if;
    if v_is_active is distinct from true
      or ((jsonb_array_length(v_option_groups) > 0) <> (v_item_record.variant_id is not null))
    then
      return jsonb_build_object(
        'ok', false,
        'code', 'PRODUCT_UNAVAILABLE',
        'product_id', v_item_record.product_id,
        'variant_id', v_item_record.variant_id,
        'message', format('Sản phẩm "%s" không còn bán.', coalesce(v_product_name, v_item_record.product_id::text))
      );
    end if;

    v_requested := v_item_record.quantity;
    if v_stock < v_requested then
      return jsonb_build_object(
        'ok', false,
        'code', 'OUT_OF_STOCK',
        'product_id', v_item_record.product_id,
        'variant_id', v_item_record.variant_id,
        'product_name', v_product_name,
        'available', v_stock,
        'requested', v_requested,
        'message', format('Sản phẩm "%s" chỉ còn %s sản phẩm.', v_product_name, v_stock)
      );
    end if;

    v_subtotal := v_subtotal + (v_price * v_requested);
  end loop;

  -- Quotes use the same catalog prices as the locked product rows above.
  select public.quote_featured_combo(
    jsonb_agg(jsonb_build_object('product_id', line.product_id, 'quantity', line.quantity))
  ) into v_combo_quote
  from unnest(v_ids, v_quantities) as line(product_id, quantity);
  v_combo_discount := (v_combo_quote ->> 'combo_discount_amount')::bigint;
  v_combo_group_name := v_combo_quote ->> 'combo_group_name';
  v_voucher_subtotal := v_subtotal - v_combo_discount;

  -- Step 4b: voucher (§5.8 bước 3 — chỉ khi có mã; mọi lỗi return khi chưa ghi gì).
  if p_voucher_code is not null and btrim(p_voucher_code) <> '' then
    v_voucher_code := upper(btrim(p_voucher_code));

    select vo.* into v_voucher
    from public.vouchers as vo
    where vo.code = v_voucher_code
    for update;
    if not found then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_NOT_FOUND',
        'message', 'Mã giảm giá không tồn tại.'
      );
    end if;

    if v_voucher.is_active is distinct from true then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_INACTIVE',
        'message', 'Mã giảm giá đã bị tắt.'
      );
    end if;

    if (v_voucher.starts_at is not null and v_voucher.starts_at > now())
      or (v_voucher.ends_at is not null and v_voucher.ends_at <= now())
    then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_EXPIRED',
        'message', 'Mã giảm giá không trong thời hạn áp dụng.'
      );
    end if;

    if v_voucher_subtotal < v_voucher.min_subtotal then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_MIN_SUBTOTAL',
        'min_subtotal', v_voucher.min_subtotal,
        'message', 'Đơn hàng chưa đạt giá trị tối thiểu để dùng mã giảm giá.'
      );
    end if;

    if v_voucher.usage_limit is not null and v_voucher.usage_count >= v_voucher.usage_limit then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_EXHAUSTED',
        'message', 'Mã giảm giá đã hết lượt sử dụng.'
      );
    end if;

    if v_user_id is not null then
      if exists (
        select 1
        from public.voucher_redemptions as vr
        where vr.voucher_id = v_voucher.id and vr.user_id = v_user_id
      ) then
        return jsonb_build_object(
          'ok', false,
          'code', 'VOUCHER_ALREADY_USED',
          'message', 'Bạn đã sử dụng mã giảm giá này.'
        );
      end if;
    end if;

    v_voucher_id := v_voucher.id;
    v_discount := least(
      floor(v_voucher_subtotal * v_voucher.discount_percent / 100)::bigint,
      coalesce(v_voucher.max_discount, v_voucher_subtotal),
      v_voucher_subtotal
    );

    -- Guard (T-702 Minor 1): discount làm tròn về 0 → mã sạch thay vì CHECK violation.
    if v_discount <= 0 then
      return jsonb_build_object(
        'ok', false,
        'code', 'VOUCHER_MIN_SUBTOTAL',
        'min_subtotal', v_voucher.min_subtotal,
        'message', 'Mã giảm giá không áp dụng được cho đơn hàng này.'
      );
    end if;
  end if;

  -- Step 5: safely read numeric JSON settings; malformed/missing values use defaults.
  begin
    select s.value into v_setting
    from public.site_settings as s
    where s.key = 'shipping_fee';
    if found and jsonb_typeof(v_setting) = 'number' then
      v_setting_numeric := (v_setting #>> '{}')::numeric;
      v_shipping_fee := greatest(0, v_setting_numeric)::bigint;
    end if;
  exception when others then
    v_shipping_fee := 30000;
  end;

  begin
    select s.value into v_setting
    from public.site_settings as s
    where s.key = 'free_shipping_threshold';
    if found and jsonb_typeof(v_setting) = 'number' then
      v_setting_numeric := (v_setting #>> '{}')::numeric;
      v_free_shipping_threshold := greatest(0, v_setting_numeric)::bigint;
    end if;
  exception when others then
    v_free_shipping_threshold := 500000;
  end;

  if v_free_shipping_threshold > 0 and v_subtotal >= v_free_shipping_threshold then
    v_shipping_fee := 0;
  end if;
  v_total := v_voucher_subtotal - v_discount + v_shipping_fee;

  -- Step 6: initial payment state is fixed by the payment method.
  v_payment_status := case when p_payment_method = 'mock_online' then 'paid' else 'unpaid' end;

  -- Step 7: insert the order with a generated code, retrying on code collisions.
  for v_attempt in 1..5 loop
    v_order_code := 'AB-' || to_char(now() at time zone 'Asia/Ho_Chi_Minh', 'YYYYMMDD') || '-';
    for v_position in 1..4 loop
      v_order_code := v_order_code || substr(v_code_alphabet, floor(random() * char_length(v_code_alphabet) + 1)::integer, 1);
    end loop;

    begin
      insert into public.orders (
        order_code, client_token, user_id, customer_name, phone, email,
        shipping_address, note, payment_method, payment_status,
        order_status, subtotal, discount_amount, voucher_id, voucher_code,
        voucher_discount_percent, shipping_fee, total, combo_discount_amount, combo_group_name
      ) values (
        v_order_code, p_client_token, v_user_id, btrim(p_customer_name), p_phone,
        nullif(btrim(p_email), ''), btrim(p_shipping_address), nullif(btrim(p_note), ''),
        p_payment_method, v_payment_status, 'pending', v_subtotal, v_discount,
        v_voucher_id, case when v_voucher_id is not null then v_voucher_code end,
        case when v_voucher_id is not null then v_voucher.discount_percent end,
        v_shipping_fee, v_total, v_combo_discount, v_combo_group_name
      ) returning id into v_order_id;
      exit;
    exception when unique_violation then
      get stacked diagnostics v_constraint_name = constraint_name;
      if v_constraint_name = 'orders_client_token_key' and p_client_token is not null then
        select o.* into v_existing
        from public.orders as o
        where o.client_token = p_client_token;
        if found and v_existing.user_id is not distinct from v_user_id then
          return jsonb_build_object(
            'ok', true,
            'order_code', v_existing.order_code,
            'order_id', v_existing.id,
            'idempotent', true
          );
        end if;
        return jsonb_build_object(
          'ok', false,
          'code', 'TOKEN_CONFLICT',
          'message', 'Phiên đặt hàng không hợp lệ, vui lòng tải lại trang và thử lại.'
        );
      elsif v_constraint_name = 'orders_order_code_key' then
        if v_attempt = 5 then
          return jsonb_build_object('ok', false, 'code', 'CODE_GEN_FAILED', 'message', 'Không thể tạo mã đơn hàng, vui lòng thử lại.');
        end if;
      else
        raise;
      end if;
    end;

    exit when v_order_id is not null;
  end loop;

  if v_order_id is null then
    return jsonb_build_object('ok', false, 'code', 'CODE_GEN_FAILED', 'message', 'Không thể tạo mã đơn hàng, vui lòng thử lại.');
  end if;

  -- Step 8: insert immutable item snapshots and decrement stock in product_id order.
  for v_item_record in
    select ids.product_id, ids.variant_id, ids.quantity
    from unnest(v_ids, v_variant_ids, v_quantities) as ids(product_id, variant_id, quantity)
    order by ids.product_id, ids.variant_id
  loop
    select p.name, coalesce(p.sale_price, p.price), p.option_groups
      into v_product_name, v_price, v_option_groups
    from public.products as p
    where p.id = v_item_record.product_id;

    v_variant_label := null;
    if v_item_record.variant_id is not null then
      select pv.value_ids into strict v_variant_value_ids
      from public.product_variants as pv
      where pv.id = v_item_record.variant_id and pv.product_id = v_item_record.product_id;

      select string_agg((g.group_data ->> 'name') || ': ' || (opt.value ->> 'name'), ' · ' order by g.position)
      into v_variant_label
      from jsonb_array_elements(v_option_groups) with ordinality as g(group_data, position)
      cross join lateral jsonb_array_elements(g.group_data -> 'values') as opt(value)
      where (opt.value ->> 'id')::uuid = v_variant_value_ids[g.position::integer];

      update public.product_variants as pv
      set stock = pv.stock - v_item_record.quantity
      where pv.id = v_item_record.variant_id;
    end if;

    insert into public.order_items (
      order_id, product_id, product_name, product_price, quantity, line_total, variant_id, variant_label
    )
    values (
      v_order_id,
      v_item_record.product_id,
      v_product_name,
      v_price,
      v_item_record.quantity,
      v_price * v_item_record.quantity,
      v_item_record.variant_id,
      v_variant_label
    );

    update public.products as p
    set stock = p.stock - v_item_record.quantity
    where p.id = v_item_record.product_id;
  end loop;

  -- Step 9: redemption + usage increment (chỉ khi có voucher, cùng transaction — §5.8 bước 7).
  if v_voucher_id is not null then
    insert into public.voucher_redemptions (voucher_id, order_id, user_id, discount_amount)
    values (v_voucher_id, v_order_id, v_user_id, v_discount);

    update public.vouchers
    set usage_count = usage_count + 1
    where id = v_voucher_id;
  end if;

  -- Step 10: transaction commits with the caller; return the persisted order identity.
  return jsonb_build_object(
    'ok', true,
    'order_code', v_order_code,
    'order_id', v_order_id,
    'discount_amount', v_discount
  );
end;
$$;

revoke all on function public.create_order(jsonb, text, text, text, text, text, text, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.create_order(jsonb, text, text, text, text, text, text, uuid, text) to anon, authenticated;
