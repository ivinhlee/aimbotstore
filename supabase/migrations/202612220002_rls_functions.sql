-- ============================================================================
-- aimbot — Migration 2/2: RLS, grants, Storage policies and RPC functions
-- Task: T-203 (backend) · Nguồn: docs/ARCHITECTURE.md §4–§5, D-020/D-021
--
-- THỨ TỰ CHẠY:
--   1. supabase/migrations/202612220001_schema.sql
--   2. File này
--   3. supabase/seed.sql
--
-- RLS/grants deny mặc định; thao tác đơn hàng quan trọng chỉ qua RPC.
-- Không chứa secrets. Có thể chạy lại an toàn trong phạm vi policy/grant/function.
-- ============================================================================

begin;

-- ============================================================================
-- 1. ADMIN HELPER (ARCHITECTURE §4.1)
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ============================================================================
-- 2. TABLE RLS + GRANTS (ARCHITECTURE §4.2)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.site_settings enable row level security;

-- Remove broad/default table access first, then grant only what policies need.
revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.categories from public, anon, authenticated;
revoke all on table public.brands from public, anon, authenticated;
revoke all on table public.products from public, anon, authenticated;
revoke all on table public.product_images from public, anon, authenticated;
revoke all on table public.orders from public, anon, authenticated;
revoke all on table public.order_items from public, anon, authenticated;
revoke all on table public.site_settings from public, anon, authenticated;

-- Profiles: own/admin read; users may update only profile fields (role is not writable).
grant select on table public.profiles to authenticated;
grant update (full_name, phone, updated_at) on table public.profiles to authenticated;

-- Public catalog/settings reads; authenticated writes are constrained by admin RLS.
grant select on table public.categories, public.brands, public.products, public.product_images, public.site_settings to anon, authenticated;
grant insert, update, delete on table public.categories, public.brands, public.products, public.product_images, public.site_settings to authenticated;

-- Orders are readable only by their owner/admin; order writes happen only in RPCs.
grant select on table public.orders, public.order_items to authenticated;

-- Policies use DROP/CREATE to make this migration rerunnable.
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- categories
drop policy if exists categories_public_read on public.categories;
create policy categories_public_read
  on public.categories for select to anon, authenticated using (true);

drop policy if exists categories_admin_insert on public.categories;
create policy categories_admin_insert
  on public.categories for insert to authenticated with check (public.is_admin());

drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update
  on public.categories for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete
  on public.categories for delete to authenticated using (public.is_admin());

-- brands
drop policy if exists brands_public_read on public.brands;
create policy brands_public_read
  on public.brands for select to anon, authenticated using (true);

drop policy if exists brands_admin_insert on public.brands;
create policy brands_admin_insert
  on public.brands for insert to authenticated with check (public.is_admin());

drop policy if exists brands_admin_update on public.brands;
create policy brands_admin_update
  on public.brands for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists brands_admin_delete on public.brands;
create policy brands_admin_delete
  on public.brands for delete to authenticated using (public.is_admin());

-- products
drop policy if exists products_public_or_admin_read on public.products;
create policy products_public_or_admin_read
  on public.products for select to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert
  on public.products for insert to authenticated with check (public.is_admin());

drop policy if exists products_admin_update on public.products;
create policy products_admin_update
  on public.products for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete
  on public.products for delete to authenticated using (public.is_admin());

-- product_images
drop policy if exists product_images_public_or_admin_read on public.product_images;
create policy product_images_public_or_admin_read
  on public.product_images for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products as p
      where p.id = public.product_images.product_id
        and (p.is_active = true or public.is_admin())
    )
  );

drop policy if exists product_images_admin_insert on public.product_images;
create policy product_images_admin_insert
  on public.product_images for insert to authenticated with check (public.is_admin());

drop policy if exists product_images_admin_update on public.product_images;
create policy product_images_admin_update
  on public.product_images for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists product_images_admin_delete on public.product_images;
create policy product_images_admin_delete
  on public.product_images for delete to authenticated using (public.is_admin());

-- Orders and items deliberately have SELECT-only policies; anon has no grants.
drop policy if exists orders_owner_or_admin_read on public.orders;
create policy orders_owner_or_admin_read
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists order_items_owner_or_admin_read on public.order_items;
create policy order_items_owner_or_admin_read
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders as o
      where o.id = public.order_items.order_id
        and (o.user_id = (select auth.uid()) or public.is_admin())
    )
  );

-- Site settings are public to read; all direct writes are admin-only.
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read
  on public.site_settings for select to anon, authenticated using (true);

drop policy if exists site_settings_admin_insert on public.site_settings;
create policy site_settings_admin_insert
  on public.site_settings for insert to authenticated with check (public.is_admin());

drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update
  on public.site_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists site_settings_admin_delete on public.site_settings;
create policy site_settings_admin_delete
  on public.site_settings for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 3. STORAGE POLICIES (ARCHITECTURE §4.3)
-- ============================================================================

drop policy if exists media_public_read on storage.objects;
create policy media_public_read
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists media_admin_insert on storage.objects;
create policy media_admin_insert
  on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update
  on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete
  on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ============================================================================
-- 4. RPC FUNCTIONS (ARCHITECTURE §5.1–§5.4)
-- ============================================================================

create or replace function public.create_order(
  p_items jsonb,
  p_customer_name text,
  p_phone text,
  p_email text default null,
  p_shipping_address text default null,
  p_note text default null,
  p_payment_method text default null,
  p_client_token uuid default null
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
  v_id uuid;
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
  -- This transaction-scoped lock makes a concurrent retry wait for the first order
  -- transaction to finish; hash collisions can only serialize unrelated tokens.
  if p_client_token is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtext('aimbot:create_order'::text),
      pg_catalog.hashtext(p_client_token::text)
    );
  end if;

  -- Step 2: look up by token alone after the lock, before product locking.
  -- Same-owner retries (including guest NULL ownership) return; other owners conflict.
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
  v_total := v_subtotal + v_shipping_fee;

  -- Step 6: initial payment state is fixed by the payment method.
  v_payment_status := case when p_payment_method = 'mock_online' then 'paid' else 'unpaid' end;

  -- Step 7: generate order code and insert order, retrying code collisions at most 5 times.
  for v_attempt in 1..5 loop
    v_order_code := 'AB-' || to_char(now() at time zone 'Asia/Ho_Chi_Minh', 'YYYYMMDD') || '-';
    for v_position in 1..4 loop
      v_order_code := v_order_code || substr(v_code_alphabet, floor(random() * char_length(v_code_alphabet) + 1)::integer, 1);
    end loop;

    begin
      insert into public.orders (
        order_code, client_token, user_id, customer_name, phone, email,
        shipping_address, note, payment_method, payment_status,
        order_status, subtotal, shipping_fee, total
      ) values (
        v_order_code, p_client_token, v_user_id, btrim(p_customer_name), p_phone,
        nullif(btrim(p_email), ''), btrim(p_shipping_address), nullif(btrim(p_note), ''),
        p_payment_method, v_payment_status, 'pending', v_subtotal, v_shipping_fee, v_total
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

  -- Step 9: transaction commits with the caller; return the persisted order identity.
  return jsonb_build_object('ok', true, 'order_code', v_order_code, 'order_id', v_order_id);
end;
$$;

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
    for v_item in
      select oi.product_id, sum(oi.quantity)::integer as quantity
      from public.order_items as oi
      where oi.order_id = p_order_id
      group by oi.product_id
      order by oi.product_id
    loop
      update public.products as p
      set stock = p.stock + v_item.quantity
      where p.id = v_item.product_id;
    end loop;
  end if;

  update public.orders as o
  set order_status = p_new_status, updated_at = now()
  where o.id = p_order_id;

  return jsonb_build_object('ok', true, 'order_status', p_new_status);
end;
$$;

create or replace function public.admin_update_payment_status(
  p_order_id uuid,
  p_payment_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'message', 'Bạn không có quyền thực hiện thao tác này.');
  end if;

  if p_payment_status is null or p_payment_status not in ('unpaid', 'paid', 'failed') then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STATUS', 'message', 'Trạng thái thanh toán không hợp lệ.');
  end if;

  update public.orders as o
  set payment_status = p_payment_status, updated_at = now()
  where o.id = p_order_id;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy đơn hàng.');
  end if;

  return jsonb_build_object('ok', true, 'payment_status', p_payment_status);
end;
$$;

create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'message', 'Bạn không có quyền thực hiện thao tác này.');
  end if;

  return (
    select jsonb_build_object(
      'total_orders', (select count(*) from public.orders as o),
      'pending_orders', (select count(*) from public.orders as o where o.order_status = 'pending'),
      'confirmed_orders', (select count(*) from public.orders as o where o.order_status = 'confirmed'),
      'shipping_orders', (select count(*) from public.orders as o where o.order_status = 'shipping'),
      'delivered_orders', (select count(*) from public.orders as o where o.order_status = 'delivered'),
      'cancelled_orders', (select count(*) from public.orders as o where o.order_status = 'cancelled'),
      'revenue', coalesce((select sum(o.total) from public.orders as o where o.order_status <> 'cancelled'), 0),
      'total_products', (select count(*) from public.products as p),
      'active_products', (select count(*) from public.products as p where p.is_active)
    )
  );
end;
$$;

-- Explicit function ACLs: no PUBLIC execution; create_order is the only public-facing RPC.
revoke all on function public.create_order(jsonb, text, text, text, text, text, text, uuid) from public, anon, authenticated, service_role;
grant execute on function public.create_order(jsonb, text, text, text, text, text, text, uuid) to anon, authenticated;

revoke all on function public.admin_update_order_status(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.admin_update_order_status(uuid, text) to authenticated;

revoke all on function public.admin_update_payment_status(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.admin_update_payment_status(uuid, text) to authenticated;

revoke all on function public.admin_dashboard_stats() from public, anon, authenticated, service_role;
grant execute on function public.admin_dashboard_stats() to authenticated;

commit;
