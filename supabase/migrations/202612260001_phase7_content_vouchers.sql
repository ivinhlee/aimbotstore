-- ============================================================================
-- aimbot — Migration: Phase 7 content + vouchers (banners, featured, editorial,
-- vouchers, voucher_redemptions) + mở rộng orders + RPC create_order/admin_upsert_featured_group
-- Task: T-702 (backend) · Nguồn: docs/ARCHITECTURE.md §3.11–§3.17, §4.2, §4.3, §5.8, §5.9
--   (D-033/D-034)
-- ----------------------------------------------------------------------------
-- Migration ADDITIVE: không sửa dữ liệu cũ; chỉ thêm bảng/cột/policy/RPC.
-- Không chứa secrets. Chạy lại an toàn trong phạm vi create if not exists /
-- create or replace / drop policy if exists / drop constraint if exists.
-- ============================================================================

begin;

-- ============================================================================
-- 1. BẢNG MỚI (ARCHITECTURE §3.11–§3.16)
-- ============================================================================

-- 1.1. home_banners (§3.11)
create table if not exists public.home_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_path text not null,
  href text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint home_banners_title_check check (char_length(btrim(title)) between 1 and 120),
  constraint home_banners_subtitle_check check (subtitle is null or char_length(subtitle) <= 200),
  constraint home_banners_image_path_check check (
    char_length(image_path) between 5 and 300 and image_path like 'banners/%'
  ),
  constraint home_banners_href_check check (href is null or char_length(href) between 1 and 500),
  constraint home_banners_sort_order_check check (sort_order >= 0),
  constraint home_banners_window_check check (
    ends_at is null or starts_at is null or ends_at > starts_at
  )
);

-- 1.2. featured_groups (§3.12)
create table if not exists public.featured_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint featured_groups_name_check check (char_length(btrim(name)) between 2 and 80),
  constraint featured_groups_description_check check (description is null or char_length(description) <= 500),
  constraint featured_groups_sort_order_check check (sort_order >= 0)
);

-- 1.3. featured_group_products (§3.13)
create table if not exists public.featured_group_products (
  group_id uuid not null,
  product_id uuid not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint featured_group_products_pkey primary key (group_id, product_id),
  constraint featured_group_products_group_id_fkey foreign key (group_id)
    references public.featured_groups (id) on delete cascade,
  constraint featured_group_products_product_id_fkey foreign key (product_id)
    references public.products (id) on delete cascade,
  constraint featured_group_products_sort_order_check check (sort_order >= 0)
);

-- 1.4. editorial_posts (§3.14)
create table if not exists public.editorial_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  excerpt text,
  body text not null,
  cover_path text,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint editorial_posts_slug_key unique (slug),
  constraint editorial_posts_slug_check check (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 120
  ),
  constraint editorial_posts_title_check check (char_length(btrim(title)) between 2 and 120),
  constraint editorial_posts_excerpt_check check (excerpt is null or char_length(excerpt) <= 300),
  constraint editorial_posts_body_check check (char_length(body) between 1 and 20000),
  constraint editorial_posts_cover_path_check check (
    cover_path is null or (
      char_length(cover_path) between 5 and 300 and cover_path like 'editorial/%'
    )
  ),
  constraint editorial_posts_status_check check (status in ('draft', 'published')),
  constraint editorial_posts_published_at_check check (
    status <> 'published' or published_at is not null
  )
);

-- 1.5. vouchers (§3.15)
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  discount_percent integer not null,
  min_subtotal bigint not null default 0,
  max_discount bigint,
  usage_limit integer,
  usage_count integer not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vouchers_code_key unique (code),
  constraint vouchers_code_check check (code ~ '^[A-Z0-9]{3,20}$'),
  constraint vouchers_discount_percent_check check (discount_percent between 1 and 100),
  constraint vouchers_min_subtotal_check check (min_subtotal >= 0 and min_subtotal <= 999999999),
  constraint vouchers_max_discount_check check (max_discount is null or max_discount > 0),
  constraint vouchers_usage_limit_check check (usage_limit is null or usage_limit between 1 and 1000000),
  constraint vouchers_usage_count_check check (
    usage_count >= 0 and (usage_limit is null or usage_count <= usage_limit)
  ),
  constraint vouchers_window_check check (
    ends_at is null or starts_at is null or ends_at > starts_at
  )
);

-- 1.6. voucher_redemptions (§3.16)
create table if not exists public.voucher_redemptions (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null,
  order_id uuid not null,
  user_id uuid,
  discount_amount bigint not null,
  created_at timestamptz not null default now(),
  constraint voucher_redemptions_voucher_id_fkey foreign key (voucher_id)
    references public.vouchers (id) on delete restrict,
  constraint voucher_redemptions_order_id_fkey foreign key (order_id)
    references public.orders (id) on delete cascade,
  constraint voucher_redemptions_user_id_fkey foreign key (user_id)
    references public.profiles (id) on delete set null,
  constraint voucher_redemptions_order_id_key unique (order_id),
  constraint voucher_redemptions_discount_amount_check check (discount_amount > 0)
);

-- Mỗi tài khoản tối đa 1 lần/voucher; guest chỉ chịu usage_limit tổng (D-034).
create unique index if not exists voucher_redemptions_voucher_user_key
  on public.voucher_redemptions (voucher_id, user_id)
  where user_id is not null;

-- ============================================================================
-- 2. CỘT MỚI TRÊN `orders` (§3.6 — Phase 7, D-034)
-- ============================================================================

alter table public.orders add column if not exists voucher_id uuid;
alter table public.orders add column if not exists voucher_code text;
alter table public.orders add column if not exists voucher_discount_percent integer;
alter table public.orders add column if not exists discount_amount bigint not null default 0;

-- FK phải tạo sau khi bảng vouchers tồn tại (phần 1.5).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'orders_voucher_id_fkey' and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_voucher_id_fkey
      foreign key (voucher_id) references public.vouchers (id) on delete set null;
  end if;
end;
$$;

alter table public.orders drop constraint if exists orders_voucher_code_check;
alter table public.orders
  add constraint orders_voucher_code_check check (
    voucher_code is null or (char_length(voucher_code) between 3 and 20)
  );

alter table public.orders drop constraint if exists orders_voucher_discount_percent_check;
alter table public.orders
  add constraint orders_voucher_discount_percent_check check (
    voucher_discount_percent is null or voucher_discount_percent between 1 and 100
  );

alter table public.orders drop constraint if exists orders_discount_amount_check;
alter table public.orders
  add constraint orders_discount_amount_check check (discount_amount >= 0);

-- CHECK total mới (Phase 7 — D-034): thay `total = subtotal + shipping_fee`.
alter table public.orders drop constraint if exists orders_total_check;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'orders_total_check' and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_total_check
      check (total = subtotal - discount_amount + shipping_fee);
  end if;
end;
$$;

-- ============================================================================
-- 3. INDEX (§3.11–§3.14)
-- ============================================================================

create index if not exists home_banners_active_idx
  on public.home_banners (sort_order asc, id asc)
  where is_active;

create index if not exists featured_groups_active_idx
  on public.featured_groups (sort_order asc, id asc)
  where is_active;

create index if not exists featured_group_products_order_idx
  on public.featured_group_products (group_id, sort_order, product_id);

create index if not exists editorial_posts_published_idx
  on public.editorial_posts (published_at desc, id desc)
  where status = 'published';

create index if not exists voucher_redemptions_voucher_id_idx
  on public.voucher_redemptions (voucher_id);

-- ============================================================================
-- 4. TRIGGER set_updated_at (§5.5)
-- ============================================================================

create or replace trigger home_banners_set_updated_at
  before update on public.home_banners
  for each row
  execute function public.set_updated_at();

create or replace trigger featured_groups_set_updated_at
  before update on public.featured_groups
  for each row
  execute function public.set_updated_at();

create or replace trigger editorial_posts_set_updated_at
  before update on public.editorial_posts
  for each row
  execute function public.set_updated_at();

create or replace trigger vouchers_set_updated_at
  before update on public.vouchers
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- 5. RLS + GRANTS (§4.2)
-- ============================================================================

alter table public.home_banners enable row level security;
alter table public.featured_groups enable row level security;
alter table public.featured_group_products enable row level security;
alter table public.editorial_posts enable row level security;
alter table public.vouchers enable row level security;
alter table public.voucher_redemptions enable row level security;

revoke all on table public.home_banners from public, anon, authenticated;
revoke all on table public.featured_groups from public, anon, authenticated;
revoke all on table public.featured_group_products from public, anon, authenticated;
revoke all on table public.editorial_posts from public, anon, authenticated;
revoke all on table public.vouchers from public, anon, authenticated;
revoke all on table public.voucher_redemptions from public, anon, authenticated;

-- home_banners: public chỉ đọc active + trong window; admin đọc tất cả.
grant select on table public.home_banners to anon, authenticated;
grant insert, update, delete on table public.home_banners to authenticated;

drop policy if exists home_banners_public_or_admin_read on public.home_banners;
create policy home_banners_public_or_admin_read
  on public.home_banners for select to anon, authenticated
  using (
    (
      is_active = true
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at > now())
    )
    or public.is_admin()
  );

drop policy if exists home_banners_admin_insert on public.home_banners;
create policy home_banners_admin_insert
  on public.home_banners for insert to authenticated with check (public.is_admin());

drop policy if exists home_banners_admin_update on public.home_banners;
create policy home_banners_admin_update
  on public.home_banners for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists home_banners_admin_delete on public.home_banners;
create policy home_banners_admin_delete
  on public.home_banners for delete to authenticated using (public.is_admin());

-- featured_groups: public chỉ đọc active.
grant select on table public.featured_groups to anon, authenticated;
grant insert, update, delete on table public.featured_groups to authenticated;

drop policy if exists featured_groups_public_or_admin_read on public.featured_groups;
create policy featured_groups_public_or_admin_read
  on public.featured_groups for select to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists featured_groups_admin_insert on public.featured_groups;
create policy featured_groups_admin_insert
  on public.featured_groups for insert to authenticated with check (public.is_admin());

drop policy if exists featured_groups_admin_update on public.featured_groups;
create policy featured_groups_admin_update
  on public.featured_groups for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists featured_groups_admin_delete on public.featured_groups;
create policy featured_groups_admin_delete
  on public.featured_groups for delete to authenticated using (public.is_admin());

-- featured_group_products: đọc theo nhóm cha; ghi admin.
grant select on table public.featured_group_products to anon, authenticated;
grant insert, update, delete on table public.featured_group_products to authenticated;

drop policy if exists featured_group_products_public_or_admin_read on public.featured_group_products;
create policy featured_group_products_public_or_admin_read
  on public.featured_group_products for select to anon, authenticated
  using (
    exists (
      select 1
      from public.featured_groups as g
      where g.id = public.featured_group_products.group_id
        and (g.is_active = true or public.is_admin())
    )
  );

drop policy if exists featured_group_products_admin_insert on public.featured_group_products;
create policy featured_group_products_admin_insert
  on public.featured_group_products for insert to authenticated with check (public.is_admin());

drop policy if exists featured_group_products_admin_update on public.featured_group_products;
create policy featured_group_products_admin_update
  on public.featured_group_products for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists featured_group_products_admin_delete on public.featured_group_products;
create policy featured_group_products_admin_delete
  on public.featured_group_products for delete to authenticated using (public.is_admin());

-- editorial_posts: draft không lộ kể cả đoán được slug.
grant select on table public.editorial_posts to anon, authenticated;
grant insert, update, delete on table public.editorial_posts to authenticated;

drop policy if exists editorial_posts_public_or_admin_read on public.editorial_posts;
create policy editorial_posts_public_or_admin_read
  on public.editorial_posts for select to anon, authenticated
  using (
    (
      status = 'published'
      and published_at is not null
      and published_at <= now()
    )
    or public.is_admin()
  );

drop policy if exists editorial_posts_admin_insert on public.editorial_posts;
create policy editorial_posts_admin_insert
  on public.editorial_posts for insert to authenticated with check (public.is_admin());

drop policy if exists editorial_posts_admin_update on public.editorial_posts;
create policy editorial_posts_admin_update
  on public.editorial_posts for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists editorial_posts_admin_delete on public.editorial_posts;
create policy editorial_posts_admin_delete
  on public.editorial_posts for delete to authenticated using (public.is_admin());

-- vouchers: anon không đọc (mã không công khai qua API — D-034);
-- authenticated đọc qua RLS chỉ khi is_admin.
grant select on table public.vouchers to authenticated;
grant insert, update, delete on table public.vouchers to authenticated;

drop policy if exists vouchers_admin_read on public.vouchers;
create policy vouchers_admin_read
  on public.vouchers for select to authenticated using (public.is_admin());

drop policy if exists vouchers_admin_insert on public.vouchers;
create policy vouchers_admin_insert
  on public.vouchers for insert to authenticated with check (public.is_admin());

drop policy if exists vouchers_admin_update on public.vouchers;
create policy vouchers_admin_update
  on public.vouchers for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists vouchers_admin_delete on public.vouchers;
create policy vouchers_admin_delete
  on public.vouchers for delete to authenticated using (public.is_admin());

-- voucher_redemptions: chỉ admin đọc; ghi chỉ qua RPC create_order (không grant ghi).
grant select on table public.voucher_redemptions to authenticated;

drop policy if exists voucher_redemptions_admin_read on public.voucher_redemptions;
create policy voucher_redemptions_admin_read
  on public.voucher_redemptions for select to authenticated using (public.is_admin());

-- ============================================================================
-- 6. RPC: create_order mở rộng voucher (§5.8, D-034)
-- ============================================================================

-- Chữ ký 8 tham số cũ phải bị xóa để PostgREST khôngambiguous (PGRST203)
-- giữa hai overload khi client không gửi p_voucher_code.
drop function if exists public.create_order(jsonb, text, text, text, text, text, text, uuid);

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

-- Chữ ký 9 tham số mới (thay chữ ký 8 tham số cũ trong ACL).
revoke all on function public.create_order(jsonb, text, text, text, text, text, text, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.create_order(jsonb, text, text, text, text, text, text, uuid, text) to anon, authenticated;

-- ============================================================================
-- 7. RPC: admin_upsert_featured_group (§5.9)
-- ============================================================================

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
    if not exists (select 1 from public.featured_groups as fg where fg.id = v_group_id for update) then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'message', 'Không tìm thấy nhóm sản phẩm nổi bật.');
    end if;
  end if;

  begin
    if v_group_id is null then
      insert into public.featured_groups (name, description, sort_order, is_active)
      values (v_name, v_description, v_sort_order, v_is_active)
      returning id into v_group_id;
    else
      update public.featured_groups
      set name = v_name,
          description = v_description,
          sort_order = v_sort_order,
          is_active = v_is_active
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

commit;
