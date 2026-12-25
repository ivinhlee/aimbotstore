-- aimbot — Migration: create_order chặn discount = 0 → VOUCHER_MIN_SUBTOTAL (QA T-702 Minor 1)
-- Khi v_discount <= 0 (vd voucher 100% + max_discount nhỏ, làm tròn floor về 0),
-- return mã sạch thay vì để insert redemption vi phạm CHECK discount_amount > 0.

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
      or jsonb_typeof(v_item -> 'quantity') is distinct from 'number'
      or (v_item ->> 'quantity') !~ '^[0-9]+$'
      or char_length(v_item ->> 'quantity') > 2
    then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Danh sách sản phẩm không hợp lệ.');
    end if;

    v_product_id := (v_item ->> 'product_id')::uuid;
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity not between 1 and 99 then
      return jsonb_build_object('ok', false, 'code', 'INVALID_INPUT', 'message', 'Số lượng sản phẩm không hợp lệ.');
    end if;

    v_position := array_position(v_ids, v_product_id);
    if v_position is null then
      v_ids := array_append(v_ids, v_product_id);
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
    select ids.product_id, ids.quantity
    from unnest(v_ids, v_quantities) as ids(product_id, quantity)
    order by ids.product_id
  loop
    select p.name, coalesce(p.sale_price, p.price), p.stock, p.is_active
      into v_product_name, v_price, v_stock, v_is_active
    from public.products as p
    where p.id = v_item_record.product_id;

    if not found or v_is_active is distinct from true then
      return jsonb_build_object(
        'ok', false,
        'code', 'PRODUCT_UNAVAILABLE',
        'product_id', v_item_record.product_id,
        'message', format('Sản phẩm "%s" không còn bán.', coalesce(v_product_name, v_item_record.product_id::text))
      );
    end if;

    v_requested := v_item_record.quantity;
    if v_stock < v_requested then
      return jsonb_build_object(
        'ok', false,
        'code', 'OUT_OF_STOCK',
        'product_id', v_item_record.product_id,
        'product_name', v_product_name,
        'available', v_stock,
        'requested', v_requested,
        'message', format('Sản phẩm "%s" chỉ còn %s sản phẩm.', v_product_name, v_stock)
      );
    end if;

    v_subtotal := v_subtotal + (v_price * v_requested);
  end loop;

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

    if v_subtotal < v_voucher.min_subtotal then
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
      floor(v_subtotal * v_voucher.discount_percent / 100)::bigint,
      coalesce(v_voucher.max_discount, v_subtotal),
      v_subtotal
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
  v_total := v_subtotal - v_discount + v_shipping_fee;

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
        voucher_discount_percent, shipping_fee, total
      ) values (
        v_order_code, p_client_token, v_user_id, btrim(p_customer_name), p_phone,
        nullif(btrim(p_email), ''), btrim(p_shipping_address), nullif(btrim(p_note), ''),
        p_payment_method, v_payment_status, 'pending', v_subtotal, v_discount,
        v_voucher_id, case when v_voucher_id is not null then v_voucher_code end,
        case when v_voucher_id is not null then v_voucher.discount_percent end,
        v_shipping_fee, v_total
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
    select ids.product_id, ids.quantity
    from unnest(v_ids, v_quantities) as ids(product_id, quantity)
    order by ids.product_id
  loop
    select p.name, coalesce(p.sale_price, p.price)
      into v_product_name, v_price
    from public.products as p
    where p.id = v_item_record.product_id;

    insert into public.order_items (order_id, product_id, product_name, product_price, quantity, line_total)
    values (
      v_order_id,
      v_item_record.product_id,
      v_product_name,
      v_price,
      v_item_record.quantity,
      v_price * v_item_record.quantity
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
