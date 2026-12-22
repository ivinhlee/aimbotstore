-- ============================================================================
-- aimbot — Migration 1/2: schema, index, trigger, view `catalog_products`, bucket `media`
-- Task: T-202 (backend) · Nguồn: docs/ARCHITECTURE.md §3.1–§3.10, §4.3, §5.5 (D-020)
-- ----------------------------------------------------------------------------
-- Mục đích:
--   - Tạo 8 bảng nghiệp vụ: profiles, categories, brands, products,
--     product_images, orders, order_items, site_settings (cột, CHECK, FK, UNIQUE).
--   - Tạo 15 index theo §3 (gồm partial unique index `orders_client_token_key`).
--   - Tạo trigger function `set_updated_at()` (gắn cho 6 bảng có `updated_at`)
--     và `handle_new_user()` (after insert on auth.users, security definer).
--   - Tạo view `public.catalog_products` (`security_invoker = true`) + chỉ grant select.
--   - Tạo bucket Storage `media` (public, 5 MB, JPEG/PNG/WebP).
--
-- THỨ TỰ CHẠY (bắt buộc — Supabase SQL Editor hoặc `supabase db push`):
--   1. supabase/migrations/202612220001_schema.sql          <- file này
--   2. supabase/migrations/202612220002_rls_functions.sql   <- RLS, grants, is_admin(), RPC
--   3. supabase/seed.sql                                    <- dữ liệu mẫu
--
-- CẢNH BÁO BẢO MẬT:
--   File này CHƯA bật Row Level Security, CHƯA tạo policy, CHƯA tạo storage policy
--   và CHƯA thu hồi/cấp quyền bảng (toàn bộ nằm ở migration 2 — T-203). Trên Supabase,
--   bảng mới có thể nhận default privilege cho anon/authenticated; vì vậy KHÔNG mở
--   project cho client cho tới khi đã chạy xong migration 2. Ngoại lệ duy nhất được
--   cấp quyền trong file này: view `catalog_products` (chỉ select) và bucket `media`.
--
-- Quy ước (D-020): schema public; ID uuid; tiền VND bigint (số nguyên đồng);
-- timestamps timestamptz (UTC); trạng thái/phương thức/role: text + CHECK.
-- File không chứa secret. Idempotent: `create table/index if not exists`,
-- `create or replace function/view/trigger`, `insert ... on conflict do update`.
-- ============================================================================

begin;

-- ============================================================================
-- 1. BẢNG (docs/ARCHITECTURE.md §3.1–§3.8)
-- ============================================================================

-- 1.1. profiles (§3.1) — id trùng auth.users.id, không có default ngẫu nhiên
create table if not exists public.profiles (
  id uuid primary key,
  full_name text not null default '',
  phone text,
  role text not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_id_fkey foreign key (id) references auth.users (id) on delete cascade,
  constraint profiles_full_name_check check (char_length(full_name) <= 80),
  constraint profiles_phone_check check (phone is null or phone ~ '^0[35789][0-9]{8}$'),
  constraint profiles_role_check check (role in ('customer', 'admin'))
);

-- 1.2. categories (§3.2)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  description text,
  image_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_check check (char_length(btrim(name)) between 2 and 60),
  constraint categories_slug_key unique (slug),
  constraint categories_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 120),
  constraint categories_description_check check (description is null or char_length(description) <= 1000),
  constraint categories_sort_order_check check (sort_order >= 0)
);

-- 1.3. brands (§3.3)
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  logo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint brands_name_check check (char_length(btrim(name)) between 2 and 60),
  constraint brands_slug_key unique (slug),
  constraint brands_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 120)
);

-- 1.4. products (§3.4)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  description text,
  category_id uuid not null,
  brand_id uuid,
  price bigint not null,
  sale_price bigint,
  stock integer not null default 0,
  specs jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_check check (char_length(btrim(name)) between 2 and 120),
  constraint products_slug_key unique (slug),
  constraint products_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 120),
  constraint products_description_check check (description is null or char_length(description) <= 5000),
  constraint products_category_id_fkey foreign key (category_id) references public.categories (id) on delete restrict,
  constraint products_brand_id_fkey foreign key (brand_id) references public.brands (id) on delete restrict,
  constraint products_price_check check (price > 0 and price <= 999999999),
  constraint products_sale_price_check check (sale_price is null or (sale_price > 0 and sale_price < price)),
  constraint products_stock_check check (stock >= 0 and stock <= 99999),
  constraint products_specs_check check (jsonb_typeof(specs) = 'object')
);

-- 1.5. product_images (§3.5)
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null,
  storage_path text not null,
  alt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint product_images_product_id_fkey foreign key (product_id) references public.products (id) on delete cascade,
  constraint product_images_storage_path_key unique (storage_path),
  constraint product_images_alt_check check (char_length(alt) <= 150),
  constraint product_images_sort_order_check check (sort_order >= 0)
);

-- 1.6. orders (§3.6) — không có CHECK chéo giữa order_status và payment_status (D-013)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null,
  client_token uuid,
  user_id uuid,
  customer_name text not null,
  phone text not null,
  email text,
  shipping_address text not null,
  note text,
  payment_method text not null,
  payment_status text not null default 'unpaid',
  order_status text not null default 'pending',
  subtotal bigint not null,
  shipping_fee bigint not null default 0,
  total bigint not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_order_code_key unique (order_code),
  constraint orders_order_code_check check (order_code ~ '^AB-[0-9]{8}-[2-9A-HJ-NP-Z]{4}$'),
  constraint orders_user_id_fkey foreign key (user_id) references public.profiles (id) on delete set null,
  constraint orders_customer_name_check check (char_length(btrim(customer_name)) between 2 and 80),
  constraint orders_phone_check check (phone ~ '^0[35789][0-9]{8}$'),
  constraint orders_email_check check (email is null or char_length(email) <= 254),
  constraint orders_shipping_address_check check (char_length(btrim(shipping_address)) between 5 and 200),
  constraint orders_note_check check (note is null or char_length(note) <= 500),
  constraint orders_payment_method_check check (payment_method in ('cod', 'bank_transfer', 'mock_online')),
  constraint orders_payment_status_check check (payment_status in ('unpaid', 'paid', 'failed')),
  constraint orders_order_status_check check (order_status in ('pending', 'confirmed', 'shipping', 'delivered', 'cancelled')),
  constraint orders_subtotal_check check (subtotal > 0),
  constraint orders_shipping_fee_check check (shipping_fee >= 0),
  constraint orders_total_check check (total = subtotal + shipping_fee)
);

-- 1.7. order_items (§3.7) — snapshot tên/giá tại thời điểm đặt
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  product_id uuid not null,
  product_name text not null,
  product_price bigint not null,
  quantity integer not null,
  line_total bigint not null,
  constraint order_items_order_id_fkey foreign key (order_id) references public.orders (id) on delete cascade,
  constraint order_items_product_id_fkey foreign key (product_id) references public.products (id) on delete restrict,
  constraint order_items_product_price_check check (product_price > 0),
  constraint order_items_quantity_check check (quantity between 1 and 99),
  constraint order_items_line_total_check check (line_total = product_price * quantity)
);

-- 1.8. site_settings (§3.8) — key-value, value jsonb
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  constraint site_settings_key_check check (key ~ '^[a-z][a-z0-9_]*$')
);

-- ============================================================================
-- 2. INDEX (docs/ARCHITECTURE.md §3.2–§3.7)
-- ============================================================================

-- categories
create index if not exists categories_sort_order_idx
  on public.categories (sort_order, name);

-- brands
create index if not exists brands_name_idx
  on public.brands (name);

-- products
create index if not exists products_category_id_idx
  on public.products (category_id);

create index if not exists products_brand_id_idx
  on public.products (brand_id);

-- danh sách/sort `newest`
create index if not exists products_active_created_idx
  on public.products (created_at desc, id desc)
  where is_active;

-- `featured` / home
create index if not exists products_active_featured_idx
  on public.products (is_featured desc, created_at desc, id desc)
  where is_active;

-- sort/lọc theo giá bán thực tế COALESCE(sale_price, price)
create index if not exists products_active_price_idx
  on public.products ((coalesce(sale_price, price)), created_at desc, id desc)
  where is_active;

-- product_images (ảnh chính = sort_order nhỏ nhất)
create index if not exists product_images_product_idx
  on public.product_images (product_id, sort_order);

-- orders
create index if not exists orders_user_id_created_idx
  on public.orders (user_id, created_at desc, id desc)
  where user_id is not null;

create index if not exists orders_created_idx
  on public.orders (created_at desc, id desc);

create index if not exists orders_status_created_idx
  on public.orders (order_status, created_at desc, id desc);

create index if not exists orders_payment_status_idx
  on public.orders (payment_status);

-- idempotency client_token: unique khi khác null (tên index dùng trong create_order — T-203)
create unique index if not exists orders_client_token_key
  on public.orders (client_token)
  where client_token is not null;

-- order_items
create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

create index if not exists order_items_product_id_idx
  on public.order_items (product_id);

-- ============================================================================
-- 3. TRIGGER FUNCTIONS & TRIGGERS (docs/ARCHITECTURE.md §5.5, D-020)
-- ============================================================================
-- Lưu ý: dùng `create or replace trigger` (PostgreSQL 14+) để chạy lại an toàn —
-- không cần `drop trigger` (trên Supabase, role `postgres` không sở hữu auth.users
-- nên `drop trigger` sẽ lỗi "must be owner of relation users").

-- 3.1. Tự cập nhật updated_at = now() trước mỗi lần update
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3.2. Tự tạo profile khi có user mới trong auth.users (role mặc định 'customer')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Trigger function không cần cấp EXECUTE cho client (trigger vẫn chạy khi gắn vào bảng;
-- quyền EXECUTE chỉ cần cho người tạo trigger — role `postgres`, là owner function).
revoke execute on function public.set_updated_at() from public;
revoke execute on function public.set_updated_at() from anon, authenticated;
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.handle_new_user() from anon, authenticated;

-- 3.3. Gắn set_updated_at cho 6 bảng có updated_at
create or replace trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create or replace trigger categories_set_updated_at
  before update on public.categories
  for each row
  execute function public.set_updated_at();

create or replace trigger brands_set_updated_at
  before update on public.brands
  for each row
  execute function public.set_updated_at();

create or replace trigger products_set_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

create or replace trigger orders_set_updated_at
  before update on public.orders
  for each row
  execute function public.set_updated_at();

create or replace trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row
  execute function public.set_updated_at();

-- 3.4. Gắn handle_new_user cho auth.users (mỗi user mới -> 1 profile role customer)
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================================================
-- 4. VIEW public.catalog_products (docs/ARCHITECTURE.md §3.10)
-- ============================================================================
-- security_invoker = true: view chạy với quyền + RLS của caller trên các bảng gốc
-- (anon/authenticated chỉ thấy sản phẩm active; admin thấy tất cả).
-- View chỉ đọc (không có trigger instead of); PostgREST dùng view để lọc/sort theo
-- effective_price và tên danh mục/thương hiệu.

create or replace view public.catalog_products
with (security_invoker = true)
as
select
  p.id,
  p.name,
  p.slug,
  p.description,
  p.price,
  p.sale_price,
  p.stock,
  p.specs,
  p.is_featured,
  p.is_active,
  p.created_at,
  p.updated_at,
  coalesce(p.sale_price, p.price) as effective_price,
  p.category_id,
  c.name as category_name,
  c.slug as category_slug,
  p.brand_id,
  b.name as brand_name,
  b.slug as brand_slug,
  (
    select pi.storage_path
    from public.product_images pi
    where pi.product_id = p.id
    order by pi.sort_order asc, pi.created_at asc
    limit 1
  ) as primary_image_path
from public.products p
join public.categories c on c.id = p.category_id
left join public.brands b on b.id = p.brand_id;

-- Chỉ đọc: thu hồi mọi quyền (kể cả quyền mặc định nếu có) rồi chỉ cấp select.
-- T-203 sẽ cấp SELECT trên các bảng gốc (products/categories/brands/product_images)
-- và tạo RLS policy tương ứng để view security_invoker trả dữ liệu đúng.
revoke all on public.catalog_products from anon, authenticated;
grant select on public.catalog_products to anon, authenticated;

-- ============================================================================
-- 5. STORAGE BUCKET `media` (docs/ARCHITECTURE.md §3.9, §4.3)
-- ============================================================================
-- Bucket public (đọc ảnh công khai); upload/xóa thực hiện ở server bằng admin client
-- sau khi kiểm tra admin (T-401). Storage policies (storage.objects) ở migration 2.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

commit;
