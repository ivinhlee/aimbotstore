# aimbot — Kiến trúc kỹ thuật

| | |
|---|---|
| **Phiên bản** | 1.0 — Final MVP |
| **Ngày** | 2026-12-22 |
| **Owner** | `architect` → `boss` review/chốt |
| **Trạng thái** | Final — nguồn sự thật cho `backend` / `frontend` / `devops` Phase 2–6 |
| **Tham chiếu** | `docs/PRD.md` v1.0, `docs/DECISIONS.md` D-001 → D-027, `AGENTS.md` |

> Tài liệu này mô tả **cách làm**: data model, RLS, DB functions, contract, route/page map, design system, caching, testing, ownership. Yêu cầu nghiệp vụ (user story, AC, validation, trạng thái) nằm ở `docs/PRD.md`.

## 1. Stack & lưu ý Next.js 16

| Thành phần | Lựa chọn |
|---|---|
| Framework | Next.js **16.5.3** (App Router, `src/`, Turbopack; `cacheComponents: true` + `partialPrefetching: true` trong `next.config.ts`) |
| UI | React 19.3, Tailwind CSS 4.3, shadcn/ui style `base-nova` (Base UI `@base-ui/react`), lucide-react |
| Ngôn ngữ | TypeScript strict |
| DB / Auth / Storage | Supabase (Postgres + RLS, Auth email/password, Storage bucket `media`) |
| Validation | Zod (cài ở Phase 2 — `devops`) |
| Supabase SDK | `@supabase/supabase-js` + `@supabase/ssr` (cài ở Phase 2 — `devops`) |
| Test | Vitest (unit) + Playwright (E2E smoke) — cài ở Phase 2 |
| Deploy | Vercel; package manager **npm** |

**Điểm Next.js 16 đã kiểm chứng từ `node_modules/next/dist/docs/` (dùng đúng, không dùng API cũ):**

- **`src/proxy.ts`** (không dùng `middleware.ts` — deprecated): export hàm `proxy(request: NextRequest)` (hoặc default), `config.matcher` để loại trừ static/image. Proxy chỉ dùng để **refresh session** (Supabase `getClaims()`), không phân quyền.
- **Cache Components** (`cacheComponents: true`): dữ liệu động mặc định; muốn cache dùng `"use cache"` + `cacheLife(profile)` + `cacheTag(tag)`; sau mutation gọi `updateTag(tag)` (chỉ trong Server Actions) hoặc `revalidateTag(tag, 'max')` (bắt buộc 2 tham số — 1 tham số deprecated). Runtime APIs (`cookies()`, `headers()`, `params`, `searchParams`): ở **page** phải nằm trong `<Suspense>` (page có thể dùng `loading.tsx` của cùng segment); ở **layout** phải **tự bọc `<Suspense>`** vì `loading.tsx` cùng segment **không** bọc `layout.tsx` (Next 16 docs `loading.md`/`layout.md` — layout đọc dữ liệu uncached/runtime mà không bọc sẽ lỗi blocking-route khi build). **Không** dùng `export const dynamic` / `export const runtime`.
- **`next/image`**: `priority` deprecated → dùng `preload` (ảnh hero/above-the-fold) hoặc `loading="eager"`; cấu hình remote qua `images.remotePatterns` (không dùng `images.domains`).
- **Server Actions**: mọi action kiểm tra auth/role bên trong (có thể bị POST trực tiếp); body mặc định giới hạn **1 MB** → cần `experimental.serverActions.bodySizeLimit: '6mb'` cho upload ảnh (D-024).
- **Supabase SSR**: dùng `supabase.auth.getClaims()` để xác thực (không dùng `getSession()` trong server/proxy); env key mới `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

**Sơ đồ tổng quan:**

```
Browser (RSC + Client Components)
        │
        ▼
Next.js App Router trên Vercel
  ├── (shop)   storefront (home, shop, product, cart, checkout, order, track-order, account)
  ├── (auth)   login / register
  ├── admin    quản trị (role admin)
  ├── Server Actions / (tùy chọn Route Handlers)
  └── src/proxy.ts (refresh Supabase session)     ──►  Supabase
                                                       ├── Postgres + RLS + RPC (security definer)
                                                       ├── Auth (email/password)
                                                       └── Storage bucket `media` (public read)
```

- UI ưu tiên **Server Components**; client component chỉ khi cần state/effect/browser API (giỏ hàng, form, filter mobile, upload preview…).
- Ghi dữ liệu qua **Server Actions** (`src/server/actions/**`); đọc dữ liệu qua **query functions** (`src/server/queries/**`). Không có API công khai cho browser ngoài Server Actions (không cần REST riêng).
- Supabase clients: `public` (anon, không cookie — cho cached public queries), `server` (cookie — user session), `browser` (client component), `admin` (service role — `import "server-only"`, chỉ dùng cho lookup guest, xác nhận đơn, Storage upload/delete).

## 2. Cấu trúc thư mục & phân quyền file

```
project/
├── .env.example                      # devops
├── next.config.ts                    # devops (remotePatterns, bodySizeLimit)
├── vitest.config.ts, playwright.config.ts   # devops
├── supabase/
│   ├── migrations/                   # backend — schema, RLS, functions, storage policies
│   └── seed.sql                      # backend — categories, brands, demo products, site_settings, comment gán admin
├── tests/
│   ├── unit/                         # backend — Vitest
│   └── integration/                  # backend — tùy chọn (chạy khi có Supabase test)
├── e2e/                              # backend — Playwright specs (+ fixtures/helpers)
└── src/
    ├── app/
    │   ├── layout.tsx                # frontend — fonts, metadata, lang="vi"
    │   ├── globals.css               # frontend — design tokens
    │   ├── not-found.tsx, error.tsx, global-error.tsx   # frontend
    │   ├── robots.ts, sitemap.ts     # frontend (tùy chọn)
    │   ├── (shop)/                   # frontend — storefront + account
    │   │   ├── layout.tsx
    │   │   ├── page.tsx              # home (thay src/app/page.tsx scaffold)
    │   │   ├── loading.tsx, error.tsx
    │   │   ├── shop/page.tsx, shop/loading.tsx
    │   │   ├── product/[slug]/page.tsx, loading.tsx, not-found.tsx
    │   │   ├── cart/page.tsx
    │   │   ├── checkout/page.tsx
    │   │   ├── order/[code]/page.tsx
    │   │   ├── track-order/page.tsx
    │   │   └── account/layout.tsx, loading.tsx, page.tsx, orders/page.tsx, orders/[id]/page.tsx
    │   ├── (auth)/layout.tsx, login/page.tsx, register/page.tsx   # frontend
    │   ├── admin/                    # frontend — layout.tsx + các page (mục 7)
    │   └── api/                      # backend — tùy chọn (health)
    ├── components/
    │   ├── ui/                       # shadcn/ui (devops cài ở Phase 2; sau đó frontend dùng)
    │   ├── shop/                     # frontend
    │   ├── auth/                     # frontend
    │   ├── account/                  # frontend
    │   └── admin/                    # frontend
    ├── hooks/                        # frontend — use-cart, use-mounted…
    ├── server/                       # backend
    │   ├── constants.ts              # PAGINATION, HOME_LIMITS, DEFAULT_SITE_SETTINGS, ORDER_CODE regex…
    │   ├── auth.ts                   # getCurrentUser, requireUser, requireAdmin
    │   ├── lib/                      # pricing.ts, order-status.ts, order-code.ts, mask.ts, media-url.ts, filter-escape.ts (client-safe); order-access.ts (server-only)
    │   ├── queries/                  # public.ts (cached), account.ts, orders.ts, admin.ts
    │   └── actions/                  # checkout.ts, orders.ts, auth.ts, profile.ts, admin-products.ts, admin-catalog.ts, admin-orders.ts, admin-settings.ts, upload.ts
    ├── lib/
    │   ├── supabase/                 # backend — client.ts, server.ts, public.ts, admin.ts, proxy.ts
    │   ├── validators/               # backend — common.ts, auth.ts, shop.ts, checkout.ts, product.ts, category.ts, brand.ts, order.ts, settings.ts
    │   ├── format/                   # frontend — money.ts (formatVND), date.ts, labels.ts, order-view.ts
    │   └── utils.ts                  # cn helper (dùng chung — frontend)
    ├── types/                        # backend — database.types.ts, domain.ts (Product, Order, OrderItem, SiteSettings, ActionResult…)
    └── proxy.ts                      # backend — Next 16 proxy (refresh session)
```

**Quy tắc sở hữu (theo `AGENTS.md`, chi tiết theo vùng):**

| Vùng file | Owner | Ghi chú |
|---|---|---|
| `supabase/**`, `src/lib/supabase/**`, `src/lib/validators/**`, `src/types/**`, `src/server/**`, `src/proxy.ts`, `src/app/api/**`, `tests/**`, `e2e/**` | `backend` | Không sửa UI |
| `src/app/(shop)/**`, `src/app/(auth)/**`, `src/app/admin/**`, `src/app/layout.tsx`, `globals.css`, root UI (`not-found.tsx`, `error.tsx`, `robots.ts`, `sitemap.ts`), `src/components/**` (trừ `ui/` do devops cài lần đầu), `src/hooks/**`, `src/lib/format/**`, `src/lib/utils.ts`, `public/**` | `frontend` | Không sửa backend/config; import types/validators/actions của backend (chỉ đọc) |
| `package.json`, lockfile, `next.config.ts`, `tsconfig.json`, `eslint.config.*`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `.github/**`, `src/components/ui/**` (cài đặt shadcn), `docs/DEPLOYMENT.md` | `devops` | Mọi dependency/tooling mới đi qua boss → devops |
| `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` | `architect` (qua boss) | |

- Frontend **được phép import** (chỉ đọc, **không sửa**) từ:
  - `@/server/actions/*` (server action — gọi từ client component/form), `@/lib/validators/*` (Zod schema + helper thuần dùng chung client), `@/types/*`, `@/lib/format/*`.
  - **Module thuần client-safe** trong `@/server/lib/*`: `pricing.ts` (`computeShippingFee`, `effectivePrice`, `DEFAULT_SITE_SETTINGS`), `order-status.ts` (`getNextStatuses`, `canTransition`, `ORDER_STATUS_TRANSITIONS`), `order-code.ts` (`ORDER_CODE_REGEX`, `buildOrderCode`), `mask.ts`, `media-url.ts` (`getMediaUrl`), `filter-escape.ts` — các file này **không** chứa `server-only`, không đọc cookie/header, không dùng secret, chỉ dùng `NEXT_PUBLIC_*`. Ví dụ: `<OrderStatusActions>` dùng `getNextStatuses`; `/cart` dùng `computeShippingFee`.
  - **Không được** import từ client: `@/server/auth.ts`, `@/server/queries/**`, `@/server/lib/order-access.ts`, `@/lib/supabase/**`, `@/server/constants.ts` (backend-only — dùng cookie/secret/queries; `order-access.ts` và `src/lib/supabase/admin.ts` bắt buộc `import "server-only"`). Nếu frontend cần hằng số dùng chung, backend export qua `@/lib/validators/*`, `@/types/*` hoặc các module client-safe ở trên.
- Helper phía server dùng secret (`order-access.ts`, `src/lib/supabase/admin.ts`) bắt buộc `import "server-only"`.
- `src/app/page.tsx` scaffold hiện tại sẽ được frontend **xóa/thay** bằng `src/app/(shop)/page.tsx` (không thể cùng tồn tại hai trang `/`).

## 3. Data model (cuối cùng)

**Quy ước chung (D-020):**

- Schema `public`; bật RLS cho **mọi** bảng. ID `uuid primary key default gen_random_uuid()`.
- Tiền VND: `bigint` (số nguyên đồng). Số lượng/tồn kho/sort_order: `integer`. Timestamps: `timestamptz not null default now()` (UTC).
- Trạng thái/phương thức/role: `text` + `CHECK` (không dùng ENUM type).
- `updated_at` tự cập nhật bằng trigger `set_updated_at()` (`before update` → `new.updated_at = now()`).
- Trigger `handle_new_user()` (`after insert on auth.users`, `security definer`, `search_path = ''`) tạo `profiles(id, full_name)` với `role = 'customer'` lấy `full_name` từ `raw_user_meta_data->>'full_name'`.
- FK: `on delete restrict` cho danh mục/thương hiệu/sản phẩm đang được tham chiếu; `on delete cascade` cho ảnh/order_items; `on delete set null` cho `orders.user_id`.
- Tên constraint đặt tường minh (dễ map lỗi): `<table>_<col>_check`, `<table>_<col>_key`…

### 3.1. `profiles`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK, `references auth.users(id) on delete cascade` |
| `full_name` | text | not null default `''`, `check (char_length(full_name) <= 80)` |
| `phone` | text | nullable, `check (phone is null or phone ~ '^0[35789][0-9]{8}$')` |
| `role` | text | not null default `'customer'`, `check (role in ('customer','admin'))` |
| `created_at` / `updated_at` | timestamptz | not null default now() (trigger `set_updated_at`) |

- Index: PK đủ dùng (tra theo `id`; `is_admin()` tra theo PK).
- Grants: `revoke all ... from anon, authenticated`; `grant select ... to authenticated`; `grant update (full_name, phone, updated_at) ... to authenticated` (không cho update `role`, `id`). Trigger tạo profile chạy bằng quyền definer.

### 3.2. `categories`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | not null, `check (char_length(btrim(name)) between 2 and 60)` |
| `slug` | text | not null **unique**, `check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 120)` |
| `description` | text | nullable, `check (description is null or char_length(description) <= 1000)` |
| `image_path` | text | nullable (storage path trong bucket `media`, prefix `categories/`) |
| `sort_order` | integer | not null default 0, `check (sort_order >= 0)` |
| `created_at` / `updated_at` | timestamptz | not null default now() |

- Index: `categories_sort_order_idx (sort_order, name)`.

### 3.3. `brands`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | not null, `check (char_length(btrim(name)) between 2 and 60)` |
| `slug` | text | not null **unique**, cùng check slug như categories |
| `logo_path` | text | nullable (prefix `brands/`) |
| `created_at` / `updated_at` | timestamptz | not null default now() |

- Index: unique `slug`; `brands_name_idx (name)` (hiển thị/lọc theo tên).

### 3.4. `products`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | not null, `check (char_length(btrim(name)) between 2 and 120)` |
| `slug` | text | not null **unique**, check slug regex 2–120 |
| `description` | text | nullable, `check (description is null or char_length(description) <= 5000)` |
| `category_id` | uuid | not null, `references categories(id) on delete restrict` |
| `brand_id` | uuid | nullable, `references brands(id) on delete restrict` |
| `price` | bigint | not null, `check (price > 0 and price <= 999999999)` |
| `sale_price` | bigint | nullable, `check (sale_price is null or (sale_price > 0 and sale_price < price))` |
| `stock` | integer | not null default 0, `check (stock >= 0 and stock <= 99999)` |
| `specs` | jsonb | not null default `'{}'::jsonb`, `check (jsonb_typeof(specs) = 'object')` |
| `is_featured` | boolean | not null default false |
| `is_active` | boolean | not null default true |
| `created_at` / `updated_at` | timestamptz | not null default now() |

- Giá bán thực tế: `COALESCE(sale_price, price)`.
- Index:
  - `products_category_id_idx (category_id)`, `products_brand_id_idx (brand_id)`.
  - `products_active_created_idx (created_at desc, id desc) where is_active` — danh sách/sort `newest`.
  - `products_active_featured_idx (is_featured desc, created_at desc, id desc) where is_active` — `featured`/home.
  - `products_active_price_idx ((COALESCE(sale_price, price)), created_at desc, id desc) where is_active` — sort/lọc giá.
  - Không index cho `ILIKE '%q%'` (D-018, dữ liệu MVP nhỏ).

### 3.5. `product_images`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `product_id` | uuid | not null, `references products(id) on delete cascade` |
| `storage_path` | text | not null **unique** (ví dụ `products/<uuid>.webp`) |
| `alt` | text | not null default `''`, `check (char_length(alt) <= 150)` |
| `sort_order` | integer | not null default 0, `check (sort_order >= 0)` |
| `created_at` | timestamptz | not null default now() |

- Index: `product_images_product_idx (product_id, sort_order)`; ảnh chính = `sort_order` nhỏ nhất (UI sắp `sort_order asc, created_at asc`).
- URL public dựng bằng helper `getMediaUrl(storagePath)` (không lưu URL đầy đủ).

### 3.6. `orders`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `order_code` | text | not null **unique**, `check (order_code ~ '^AB-[0-9]{8}-[2-9A-HJ-NP-Z]{4}$')` |
| `client_token` | uuid | nullable, **unique** (idempotency; partial unique index `where client_token is not null`) |
| `user_id` | uuid | nullable, `references profiles(id) on delete set null` |
| `customer_name` | text | not null, `check (char_length(btrim(customer_name)) between 2 and 80)` |
| `phone` | text | not null, `check (phone ~ '^0[35789][0-9]{8}$')` |
| `email` | text | nullable, `check (email is null or char_length(email) <= 254)` |
| `shipping_address` | text | not null, `check (char_length(btrim(shipping_address)) between 5 and 200)` |
| `note` | text | nullable, `check (note is null or char_length(note) <= 500)` |
| `payment_method` | text | not null, `check (payment_method in ('cod','bank_transfer','mock_online'))` |
| `payment_status` | text | not null default `'unpaid'`, `check (payment_status in ('unpaid','paid','failed'))` |
| `order_status` | text | not null default `'pending'`, `check (order_status in ('pending','confirmed','shipping','delivered','cancelled'))` |
| `subtotal` | bigint | not null, `check (subtotal > 0)` |
| `shipping_fee` | bigint | not null default 0, `check (shipping_fee >= 0)` |
| `total` | bigint | not null, `check (total = subtotal + shipping_fee)` |
| `created_at` / `updated_at` | timestamptz | not null default now() |

- Index:
  - `orders_user_id_created_idx (user_id, created_at desc, id desc) where user_id is not null` — lịch sử tài khoản.
  - `orders_created_idx (created_at desc, id desc)` — admin list + đơn gần đây.
  - `orders_status_created_idx (order_status, created_at desc, id desc)` — lọc trạng thái.
  - `orders_payment_status_idx (payment_status)`.
  - `orders_client_token_key (client_token) where client_token is not null` (unique).
- Ghi chú: không có CHECK chéo giữa `order_status` và `payment_status` (D-013).

### 3.7. `order_items`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `order_id` | uuid | not null, `references orders(id) on delete cascade` |
| `product_id` | uuid | not null, `references products(id) on delete restrict` |
| `product_name` | text | not null (snapshot) |
| `product_price` | bigint | not null, `check (product_price > 0)` (snapshot giá bán thực tế) |
| `quantity` | integer | not null, `check (quantity between 1 and 99)` |
| `line_total` | bigint | not null, `check (line_total = product_price * quantity)` |

- Index: `order_items_order_id_idx (order_id)`; `order_items_product_id_idx (product_id)` (kiểm tra khi xóa sản phẩm).

### 3.8. `site_settings`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `key` | text | PK, `check (key ~ '^[a-z][a-z0-9_]*$')` |
| `value` | jsonb | not null |
| `updated_at` | timestamptz | not null default now() (trigger) |

- Key seed: `site_name` (string), `hotline` (string), `contact_email` (string), `bank_name` (string), `bank_account_number` (string), `bank_account_holder` (string), `bank_qr_url` (string | null), `shipping_fee` (number), `free_shipping_threshold` (number).
- Đọc qua `getSiteSettings()` (cache + fallback D-026); app đọc/validate bằng Zod trước khi dùng.

### 3.9. Storage bucket `media`

- Bucket public `media`: `public = true`, `file_size_limit = 5242880` (5 MB), `allowed_mime_types = {image/jpeg,image/png,image/webp}` (tạo trong migration SQL).
- Prefix: `products/`, `categories/`, `brands/`; tên file `<uuid>.<ext>`.

### 3.10. View `public.catalog_products` (chỉ đọc)

View SQL `security_invoker = true` (tôn trọng RLS của bảng gốc: anon/authenticated thấy sản phẩm active; admin thấy tất cả) để PostgREST lọc/sort theo giá bán thực tế và tên danh mục/thương hiệu mà không cần RPC:

| Cột | Nguồn |
|---|---|
| `id`, `name`, `slug`, `description`, `price`, `sale_price`, `stock`, `specs`, `is_featured`, `is_active`, `created_at`, `updated_at` | `products` |
| `effective_price` | `COALESCE(p.sale_price, p.price)` |
| `category_id`, `category_name`, `category_slug` | join `categories` |
| `brand_id`, `brand_name`, `brand_slug` | left join `brands` |
| `primary_image_path` | `(select pi.storage_path from product_images pi where pi.product_id = p.id order by pi.sort_order asc, pi.created_at asc limit 1)` |

- Dùng cho: `getShopProducts` (lọc `category_slug`, `brand_slug`, `effective_price`, `name ilike`; sort `effective_price`/`created_at`), `getHomeData`, `getAdminProducts`, `getRelatedProducts`.
- Grants: `grant select on public.catalog_products to anon, authenticated`; không cấp ghi (view chỉ đọc; không có trigger `instead of`).
- `getProductBySlug` và `getAdminProductById` truy vấn bảng `products` kèm embedded `product_images(*)`, `categories(name, slug)`, `brands(name, slug)` để lấy toàn bộ ảnh + specs.

## 4. RLS & Storage policies

### 4.1. Helper & nguyên tắc

```sql
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;
```

- Mọi bảng bật RLS (`alter table ... enable row level security`). Mặc định **deny**; chỉ mở policy cần thiết.
- Trong policy dùng `(select auth.uid())` (tối ưu theo khuyến nghị Supabase).
- `anon`: chỉ đọc dữ liệu công khai. `authenticated`: đọc dữ liệu của mình + dữ liệu công khai; ghi theo bảng. Ghi critical (đơn hàng) chỉ qua RPC security definer.
- Thu hồi quyền ghi mặc định của Supabase khỏi `anon` trên toàn bộ bảng nghiệp vụ; chỉ `grant` đúng quyền (xem bảng dưới).

### 4.2. Policy từng bảng

| Bảng | Command | Role | Policy (USING / WITH CHECK) |
|---|---|---|---|
| `profiles` | SELECT | authenticated | `id = (select auth.uid()) or public.is_admin()` |
| | UPDATE | authenticated | USING `id = (select auth.uid())`, WITH CHECK `id = (select auth.uid())` — kèm column grant chỉ `full_name, phone, updated_at` nên không đổi được `role` |
| | INSERT/DELETE | — | Không có policy (chỉ trigger definer tạo; không xóa) |
| `categories` | SELECT | anon, authenticated | `true` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` (INSERT: WITH CHECK; UPDATE: USING + WITH CHECK; DELETE: USING) |
| `brands` | SELECT | anon, authenticated | `true` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `products` | SELECT | anon, authenticated | `is_active = true or public.is_admin()` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `product_images` | SELECT | anon, authenticated | `exists (select 1 from public.products p where p.id = product_id and (p.is_active = true or public.is_admin()))` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `orders` | SELECT | authenticated | `user_id = (select auth.uid()) or public.is_admin()` |
| | INSERT/UPDATE/DELETE | — | Không có policy — chỉ qua RPC `create_order`, `admin_update_order_status`, `admin_update_payment_status` (security definer) |
| `order_items` | SELECT | authenticated | `exists (select 1 from public.orders o where o.id = order_id and (o.user_id = (select auth.uid()) or public.is_admin()))` |
| | INSERT/UPDATE/DELETE | — | Không có policy — chỉ ghi trong `create_order` |
| `site_settings` | SELECT | anon, authenticated | `true` (mọi key đều là thông tin công khai: ngân hàng, hotline, phí ship) |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |

- **`anon` không có quyền đọc `orders`/`order_items`** (tra cứu guest và xác nhận đơn đi qua server action/service role — D-015, D-021, D-023).
- Bảng `catalog_products` là view `security_invoker` — không cần RLS riêng, kế thừa RLS bảng gốc; chỉ `grant select`.
- Grants bổ sung: `profiles` như mục 3.1; các bảng còn lại `revoke insert, update, delete ... from anon`; `revoke all on orders, order_items from anon`.

### 4.3. Storage (`storage.objects`, bucket `media`)

| Policy | Command | Role | Điều kiện |
|---|---|---|---|
| `media_public_read` | SELECT | anon, authenticated | `bucket_id = 'media'` |
| `media_admin_insert` | INSERT | authenticated | `bucket_id = 'media' and public.is_admin()` |
| `media_admin_update` | UPDATE | authenticated | `bucket_id = 'media' and public.is_admin()` (USING + WITH CHECK) |
| `media_admin_delete` | DELETE | authenticated | `bucket_id = 'media' and public.is_admin()` |

- Bucket tạo trong migration: `insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('media','media', true, 5242880, array['image/jpeg','image/png','image/webp'])`.
- Upload/delete thực tế thực hiện trong **Server Action** bằng admin client (service role) sau `requireAdmin()` + validate file ở app (D-024); policy Storage là lớp chặn bổ sung nếu client gọi trực tiếp.

## 5. DB functions & transaction

Tất cả hàm: `security definer`, `set search_path = ''`, tham chiếu đầy đủ `public.*`, `revoke execute ... from public` rồi grant đúng role. Lỗi nghiệp vụ trả `jsonb` dạng `{ "ok": false, "code": "...", "message": "..." }` (không raise exception cho lỗi dự kiến); lỗi bất ngờ raise → rollback transaction.

### 5.1. `public.create_order(...) → jsonb`

```sql
create_order(
  p_items jsonb,               -- [{"product_id":"<uuid>","quantity":1..99}, ...]
  p_customer_name text,
  p_phone text,                -- đã chuẩn hóa 0xxxxxxxxx
  p_email text default null,
  p_shipping_address text,
  p_note text default null,
  p_payment_method text,       -- 'cod' | 'bank_transfer' | 'mock_online'
  p_client_token uuid default null
) returns jsonb
```

Grant: `anon, authenticated` (guest gọi được; `user_id` luôn lấy `auth.uid()` bên trong, không nhận từ tham số).

**Luồng (một transaction):**

1. **Validate đầu vào** (defense in depth): `payment_method` ∈ 3 giá trị; `p_items` là array 1..50 phần tử, mỗi phần tử `product_id` uuid + `quantity` integer 1..99; gộp dòng trùng `product_id` (tổng quantity, nếu > 99 → lỗi); name 2..80, phone regex `^0[35789][0-9]{8}$`, address 5..200, email ≤ 254, note ≤ 500. Lỗi → `{ ok:false, code:'INVALID_INPUT', message }`.
2. **Idempotency**: nếu `p_client_token is not null` và đã có đơn `client_token = p_client_token` với `user_id is not distinct from auth.uid()` → trả `{ ok:true, order_code, order_id, idempotent:true }` (không tạo đơn mới, không trừ kho lần nữa).
3. **Khóa sản phẩm**: `select ... from public.products where id = any(v_ids) order by id for update` (khóa theo thứ tự id để tránh deadlock).
4. **Kiểm tra từng dòng**: sản phẩm không tồn tại hoặc `is_active = false` → `{ ok:false, code:'PRODUCT_UNAVAILABLE', product_id, message:'Sản phẩm "<tên hoặc id>" không còn bán.' }`; `stock < quantity` → `{ ok:false, code:'OUT_OF_STOCK', product_id, product_name, available: stock, requested: quantity, message:'Sản phẩm "<tên>" chỉ còn <stock> sản phẩm.' }`. (Chưa ghi gì → return an toàn.)
5. **Tính tiền**: `v_price := coalesce(sale_price, price)`; `subtotal = Σ v_price * quantity`; đọc `site_settings` theo cách **an toàn kiểu**: với từng key, chỉ nhận khi `jsonb_typeof(value) = 'number'` (ép `(value #>> '{}')::numeric`, clamp `greatest(0, …)::bigint`), mọi trường hợp khác (thiếu key, kiểu khác, parse lỗi) → fallback; bọc block đọc trong `begin ... exception when others then null end` để không bao giờ biến lỗi dữ liệu cấu hình thành `INTERNAL`; fallback `shipping_fee = 30000`, `free_shipping_threshold = 500000`; `shipping_fee := case when threshold > 0 and subtotal >= threshold then 0 else fee end`; `total := subtotal + shipping_fee`.
6. **Trạng thái thanh toán ban đầu**: `mock_online` → `'paid'`; `cod`/`bank_transfer` → `'unpaid'`.
7. **Sinh `order_code` + insert `orders`** (retry ≤ 5): `'AB-' || to_char(now() at time zone 'Asia/Ho_Chi_Minh','YYYYMMDD') || '-' || 4 ký tự` lấy ngẫu nhiên (dùng `random()`) từ `23456789ABCDEFGHJKLMNPQRSTUVWXYZ`. Mỗi lần trong block `begin insert ... exception when unique_violation then`:
   - vi phạm constraint `orders_client_token_key` (đua idempotency) → select đơn theo token; **chỉ trả đơn cũ nếu `user_id is not distinct from auth.uid()`** (cùng chủ thể như bước 2); nếu token đã thuộc user khác → `{ ok:false, code:'TOKEN_CONFLICT', message:'Phiên đặt hàng không hợp lệ, vui lòng tải lại trang và thử lại.' }` (không retry, không tạo đơn);
   - vi phạm `orders_order_code_key` → thử mã khác; quá 5 lần → `{ ok:false, code:'CODE_GEN_FAILED', message }`.
8. **Insert `order_items`** (snapshot `product_name`, `product_price = v_price`, `quantity`, `line_total`) và **trừ kho**: `update public.products set stock = stock - quantity where id = product_id` cho từng dòng, **theo thứ tự `product_id` tăng dần** (cùng thứ tự khóa ở bước 3 → không deadlock).
9. Trả `{ ok:true, order_code, order_id }`.

**Ghi chú:** `create_order` là nơi duy nhất ghi `orders`/`order_items`/trừ kho khi đặt hàng; server action không tin bất kỳ giá/phí/tổng nào từ client.

### 5.2. `public.admin_update_order_status(p_order_id uuid, p_new_status text) → jsonb`

- Grant: `authenticated`. Bước 1: nếu `not public.is_admin()` → `{ ok:false, code:'FORBIDDEN', message }`.
- Khóa đơn (`select order_status from public.orders where id = p_order_id for update`); không có → `{ ok:false, code:'NOT_FOUND' }`.
- Kiểm tra `p_new_status` ∈ 5 giá trị (khác → `INVALID_STATUS`) và chuyển tiếp hợp lệ theo ma trận D-012 (`pending→confirmed|cancelled`, `confirmed→shipping|cancelled`, `shipping→delivered`); không hợp lệ (kể cả trùng trạng thái hiện tại) → `{ ok:false, code:'INVALID_TRANSITION', current_status }`.
- Nếu `p_new_status = 'cancelled'`: loop `select product_id, quantity from public.order_items where order_id = p_order_id order by product_id asc` → `update public.products set stock = stock + quantity where id = product_id` (hoàn kho — D-017; `product_id` không null nhờ FK restrict; **order by `product_id`** để khớp thứ tự khóa của `create_order`, tránh deadlock).
- `update public.orders set order_status = p_new_status, updated_at = now() where id = p_order_id`; trả `{ ok:true, order_status: p_new_status }`.

### 5.3. `public.admin_update_payment_status(p_order_id uuid, p_payment_status text) → jsonb`

- Grant: `authenticated`. Kiểm tra `is_admin()` → `FORBIDDEN`.
- `p_payment_status` ∉ {`unpaid`,`paid`,`failed`} → `INVALID_STATUS`.
- Update `orders.payment_status`, `updated_at`; không tìm thấy đơn → `NOT_FOUND`; trả `{ ok:true, payment_status }`. Không ràng buộc chéo với `order_status` (D-013).

### 5.4. `public.admin_dashboard_stats() → jsonb`

- Grant: `authenticated`; kiểm tra `is_admin()` → `FORBIDDEN`.
- Trả: `{ total_orders, pending_orders, confirmed_orders, shipping_orders, delivered_orders, cancelled_orders, revenue (Σ total của đơn khác cancelled, bigint → number), total_products, active_products }`. Một câu SQL với scalar subqueries.

### 5.5. Trigger functions

- `public.set_updated_at()` — `before update` trên các bảng có `updated_at` (`profiles`, `categories`, `brands`, `products`, `orders`, `site_settings`).
- `public.handle_new_user()` — `after insert on auth.users`; `insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name','')) on conflict (id) do nothing;`.

### 5.6. Double-submit / idempotency phía server action

- Client sinh `clientToken = crypto.randomUUID()` **một lần** khi mở form checkout (giữ trong state; giữ nguyên khi retry lỗi mạng; đổi token sau khi đặt thành công hoặc khi giỏ thay đổi đáng kể).
- Nút "Đặt hàng" disable khi pending (`useTransition`/`useActionState`); nếu request bị gửi lặp, `create_order` trả lại đúng đơn cũ nhờ `client_token` (kể cả khi 2 request đến đồng thời — unique constraint xử lý).
- Không lưu idempotency key ở cookie/localStorage lâu dài.

### 5.7. `public.admin_upsert_product(p_product jsonb) → jsonb` (T-404)

- **Mục tiêu:** cùng một transaction Postgres tạo/cập nhật `products` và đồng bộ toàn bộ metadata `product_images`; không còn trạng thái product đã commit nhưng danh sách ảnh mới chỉ được ghi một phần hoặc chưa ghi.
- **Tham số:** `p_product` là object JSON camelCase có shape đúng `productInputSchema` (§6.1): `id?`, `name`, `slug`, `description`, `categoryId`, `brandId`, `price`, `salePrice`, `stock`, `specs`, `isFeatured`, `isActive`, `images: [{ storagePath, alt, sortOrder }]`. UUID sản phẩm mới do DB sinh; action không tự tạo id. Zod vẫn là validate biên bắt buộc; CHECK/FK/UNIQUE ở DB là lớp cuối, không thay Zod.
- **Quyền:** chỉ `authenticated` được `EXECUTE`; function `security definer`, `set search_path = ''`, qualify đầy đủ schema, revoke execute khỏi `public`, `anon`, `service_role`; ngay trong function gọi `public.is_admin()` trước thao tác dữ liệu. Không dùng service-role client để gọi RPC. Action validate input bằng Zod rồi gọi `getCurrentUser()`: null → `UNAUTHENTICATED`, role khác admin → `FORBIDDEN`; RPC tự bảo vệ thêm nên customer gọi trực tiếp vẫn nhận `{ ok:false, code:'FORBIDDEN' }` (anon không có execute grant).
- **Transaction/luồng:** (1) kiểm tra quyền; (2) nếu có `id`, khóa product row `FOR UPDATE`, không tồn tại → `NOT_FOUND`; (3) capture slug cũ và ảnh hiện tại; (4) preflight các điều kiện có thể kiểm tra trước khi ghi (category/brand tồn tại, định dạng/list ảnh hợp lệ, path ảnh không thuộc product khác); lỗi nghiệp vụ ở đây trả trước khi có mutation; (5) insert product mới hoặc update product hiện có từ các field trong input; (6) đồng bộ ảnh theo `storagePath`: update `alt/sort_order` cho path đã thuộc product này, insert path mới, xóa row ảnh không còn trong input. Toàn bộ mutation DB ở trong một transaction. Lỗi unique race/constraint sau khi bắt đầu ghi phải raise hoặc được bắt trong exception sub-block bao trùm toàn bộ mutation để rollback toàn bộ phần ghi trước khi trả lỗi; tuyệt đối không `return {ok:false}` sau một phần mutation mà để phần đó commit. Unique `products_slug_key` → mã `SLUG_TAKEN`; unique `product_images_storage_path_key` (kể cả race sau preflight) → `IMAGE_PATH_IN_USE`; `products_category_id_fkey` / `products_brand_id_fkey` → `CATEGORY_NOT_FOUND` / `BRAND_NOT_FOUND`; constraint khác không được nuốt thành success và phải rollback.
- **Response RPC:** success `{ ok:true, product_id:<uuid>, slug:<slug mới>, previous_slug:<slug cũ|null>, removed_storage_paths:<string[]> }`; khi create, `previous_slug = null`. `removed_storage_paths` là snapshot path ảnh đã bị bỏ trong transaction, chỉ để action dọn object sau commit. Lỗi nghiệp vụ `{ ok:false, code, message }` với `FORBIDDEN`, `NOT_FOUND`, `SLUG_TAKEN`, `IMAGE_PATH_IN_USE`, `CATEGORY_NOT_FOUND`, `BRAND_NOT_FOUND`. Lỗi DB không dự kiến được raise để rollback; action map an toàn thành `INTERNAL` (không lộ SQL/chi tiết DB).
- **Storage nằm ngoài transaction:** sau khi nhận RPC success, action xóa `removed_storage_paths` qua admin Storage client (chỉ prefix `products/`, path đã kiểm tra an toàn). Storage cleanup best-effort; lỗi chỉ log tên lỗi/context, không đảo ngược DB đã commit và không trả lỗi giả rằng save thất bại. Upload file mới trước khi save bị lỗi/hủy có thể thành orphan, chấp nhận ở MVP (D-024). Không xóa object trước commit vì rollback DB khi đó sẽ làm ảnh vẫn được tham chiếu nhưng object mất.
- **Cache:** chỉ sau response RPC success, gọi `updateTag('products')`, `updateTag('brands')`, `updateTag('product:'+slug mới)` và nếu slug đổi thì cả `updateTag('product:'+previous_slug)`. Lỗi validation/RPC không thành công không invalidate cache. Lỗi mạng không xác định được transaction đã commit hay chưa là outcome ambiguous; trả `INTERNAL`, không báo success; lần đọc sau vẫn được làm mới theo cache lifetime nếu không nhận được success để invalidate.
- **Các thao tác khác:** `setProductActive` và `deleteProduct` giữ direct server-client mutation được RLS bảo vệ (admin server check + policy admin). `deleteProduct` vẫn kiểm tra `order_items`, còn FK `products` ← `order_items` `ON DELETE RESTRICT` là chốt race cuối; không cần thêm RPC cho các thao tác này ở MVP. Storage cleanup sau khi xóa DB vẫn best-effort.
- **Migration/worker scope:** backend thêm một migration mới nối tiếp migrations hiện có để định nghĩa RPC, revoke/grant execute; không sửa các migration đã áp dụng. Cập nhật generated DB function type nếu repo quản lý type RPC. Không đổi schema/bảng/index/RLS policy hiện có. Worker chỉ sửa migration mới, action `src/server/actions/admin-products.ts`, types/validators nếu thực sự cần, và integration/unit tests thuộc ownership backend.
- **Acceptance & verify T-404:** create và update ghi đúng product + danh sách ảnh; update giữ image id/path được giữ lại, cập nhật alt/sort, xóa row ảnh bị bỏ, trả đúng paths để cleanup; slug conflict trả `SLUG_TAKEN`; path ảnh trùng/thuộc product khác không làm thay đổi product hoặc ảnh hiện tại; update id không tồn tại trả `NOT_FOUND`; category/brand FK sai map field error; gọi RPC bằng customer/anon bị từ chối và không ghi DB; exception giữa đồng bộ ảnh và trả kết quả rollback mọi thay đổi DB; lỗi xóa Storage sau commit không biến mutation thành fail; tags được cập nhật sau success gồm slug cũ/mới. Chạy `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; integration tests với Supabase test (khi có env) kiểm tra transaction/RLS thật; E2E admin-products kiểm tra tạo/sửa sản phẩm kèm thay/giữ/xóa ảnh và storefront phản ánh thay đổi.

## 6. Contract (validators, actions, queries, route handlers)

### 6.0. Quy ước kết quả & mã lỗi (D-026)

```ts
// src/types/domain.ts
export type ActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;                       // thông báo tiếng Việt hiển thị được
      code?: ErrorCode;
      fieldErrors?: Record<string, string[]>; // key = tên trường trong form
      details?: { productId?: string; productName?: string; available?: number; requested?: number };
    };
```

- Server action **không throw** cho lỗi dự kiến; luôn trả `ActionResult` (lỗi bất ngờ → `{ ok:false, code:'INTERNAL', error:'Đã có lỗi xảy ra, vui lòng thử lại.' }`, log chi tiết ở server, không log secret).
- `ErrorCode`: `VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `SLUG_TAKEN`, `OUT_OF_STOCK`, `PRODUCT_UNAVAILABLE`, `PRODUCT_IN_USE`, `CATEGORY_IN_USE`, `BRAND_IN_USE`, `INVALID_TRANSITION`, `INVALID_STATUS`, `CODE_GEN_FAILED`, `TOKEN_CONFLICT`, `INVALID_CREDENTIALS`, `EMAIL_TAKEN`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`, `INTERNAL`.
- Query functions (Server Components) trả dữ liệu đã map sẵn (kèm `imageUrl`, nhãn không cần — nhãn map ở frontend) hoặc `null` khi không tìm thấy; lỗi DB → throw để `error.tsx` bắt.
- **Kiểu domain dùng chung (`src/types/domain.ts`, backend sở hữu — frontend import chỉ đọc):**

| Type | Trường |
|---|---|
| `OrderStatus` / `PaymentStatus` / `PaymentMethod` | union `'pending' \| 'confirmed' \| 'shipping' \| 'delivered' \| 'cancelled'` / `'unpaid' \| 'paid' \| 'failed'` / `'cod' \| 'bank_transfer' \| 'mock_online'` |
| `AuthUser` | `{ id: string; email: string; fullName: string; phone: string \| null; role: 'customer' \| 'admin' }` |
| `CategoryItem` | `{ id: string; name: string; slug: string; description: string \| null; imageUrl: string \| null; sortOrder: number }` |
| `BrandItem` | `{ id: string; name: string; slug: string; logoUrl: string \| null }` |
| `SiteSettings` | `{ siteName: string; hotline: string; contactEmail: string; bankName: string; bankAccountNumber: string; bankAccountHolder: string; bankQrUrl: string \| null; shippingFee: number; freeShippingThreshold: number }` |
| `ProductCard` | `{ id: string; name: string; slug: string; price: number; salePrice: number \| null; effectivePrice: number; stock: number; imageUrl: string \| null; imageAlt: string; brandName: string \| null }` |
| `ProductDetail` | `{ id: string; name: string; slug: string; description: string \| null; price: number; salePrice: number \| null; effectivePrice: number; stock: number; specs: Record<string, string>; isFeatured: boolean; category: { name: string; slug: string }; brand: { name: string; slug: string } \| null; images: { id: string; url: string; alt: string; sortOrder: number }[]; createdAt: string }` |
| `ShopParams` | `{ q: string; category: string \| null; brand: string \| null; min: number \| null; max: number \| null; sort: 'newest' \| 'price_asc' \| 'price_desc' \| 'featured'; page: number }` |
| `CartLine` | `{ productId: string; slug: string; name: string; imageUrl: string \| null; unitPrice: number; quantity: number; stock?: number; isActive?: boolean }` (snapshot localStorage — giá/tồn kho chỉ tham khảo, D-030). `stock`/`isActive` là **snapshot tham khảo** tại lần xem/thêm sản phẩm gần nhất, **không** đồng bộ server: `stock` = số nguyên an toàn ≥ 0 (`Number.isSafeInteger(stock) && stock >= 0`), `isActive` = boolean. Giỏ cũ trong localStorage **không có** 2 trường này vẫn hợp lệ khi đọc (cả hai optional). **Quy tắc chung: giá trị snapshot sai kiểu/không hợp lệ được coi là thiếu (`undefined`)** — `NaN`/`Infinity`/số âm/không nguyên/chuỗi/object/… → `undefined`; `isActive` không phải boolean → `undefined`. Giá trị cuối cùng luôn do `previewCheckout`/`createOrder` (server) xác nhận; snapshot chỉ để cảnh báo sớm ở `/cart`. |
| `CheckoutLine` | `{ productId: string; name: string; slug: string; imageUrl: string \| null; unitPrice: number; quantity: number; lineTotal: number; stock: number; status: 'ok' \| 'out_of_stock' \| 'insufficient_stock' \| 'inactive' \| 'not_found'; available: number }` |
| `CheckoutSummary` | `{ lines: CheckoutLine[]; subtotal: number; shippingFee: number; freeShippingThreshold: number; total: number; hasInvalidLines: boolean }` (`subtotal`/`total` chỉ tính dòng `ok`) |
| `OrderItemSnapshot` | `{ id: string; productId: string; productName: string; productPrice: number; quantity: number; lineTotal: number }` |
| `OrderSummary` | `{ id: string; orderCode: string; orderStatus: OrderStatus; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus; total: number; itemCount: number; createdAt: string }` (dùng cho danh sách đơn account/admin) |
| `OrderDetail` | `{ id: string; orderCode: string; userId: string \| null; orderStatus: OrderStatus; paymentStatus: PaymentStatus; paymentMethod: PaymentMethod; customerName: string; phone: string; email: string \| null; shippingAddress: string; note: string \| null; subtotal: number; shippingFee: number; total: number; items: OrderItemSnapshot[]; createdAt: string; updatedAt: string }` |
| `PublicOrder` | như `OrderDetail` nhưng **bỏ** `id`, `userId`, `note`, `updatedAt`, `phone`, `email`; thay bằng `phoneMasked: string`, `emailMasked: string \| null` (D-015) |
| `AdminProductRow` | `{ id: string; name: string; slug: string; primaryImageUrl: string \| null; price: number; salePrice: number \| null; stock: number; categoryId: string; categoryName: string; isActive: boolean; isFeatured: boolean; updatedAt: string }` |
| `AdminOrderRow` | `{ id: string; orderCode: string; createdAt: string; customerName: string; phone: string; total: number; orderStatus: OrderStatus; paymentStatus: PaymentStatus; paymentMethod: PaymentMethod }` |
| `ProductAdminForm` | `{ id: string; name: string; slug: string; description: string \| null; categoryId: string; brandId: string \| null; price: number; salePrice: number \| null; stock: number; specs: Record<string, string>; isFeatured: boolean; isActive: boolean; images: { id: string; storagePath: string; url: string; alt: string; sortOrder: number }[] }` |
| `AdminCategoryItem` / `AdminBrandItem` | `CategoryItem & { productCount: number }` / `BrandItem & { productCount: number }` |
| `DashboardStats` | `{ totalOrders: number; pendingOrders: number; confirmedOrders: number; shippingOrders: number; deliveredOrders: number; cancelledOrders: number; revenue: number; totalProducts: number; activeProducts: number }` |

- **View-model hiển thị đơn (frontend):** `OrderDetail` (xác nhận đơn, account), `PublicOrder` (tra cứu guest), `OrderSummary` (danh sách) khác shape nhau — component `components/shop/order-summary.tsx` nhận prop đã chuẩn hóa `OrderView` (định nghĩa trong `src/lib/format/order-view.ts`, frontend): `{ orderCode, orderStatus, paymentMethod, paymentStatus, items, subtotal, shippingFee, total, createdAt, customerName, shippingAddress, phoneDisplay, emailDisplay: string | null, note?: string | null }`; hàm map `toOrderView(order: OrderDetail | PublicOrder)` điền `phoneDisplay = phone ?? phoneMasked`, `emailDisplay = email ?? emailMasked`, `note` chỉ có với `OrderDetail`; `note`/thông tin nhạy cảm không bao giờ truyền cho `PublicOrder`.

### 6.1. Validators (`src/lib/validators/**`, Zod — dùng chung client + server, server quyết định)

| File | Export | Quy tắc (đối chiếu PRD 5.11) |
|---|---|---|
| `common.ts` | `normalizePhone(input: string): string` | trim; bỏ khoảng trắng, `.`, `-`, `(`, `)`; `+84` → `0`; trả chuỗi đã chuẩn hóa |
| | `phoneSchema` | `z.preprocess(normalizePhone)` → regex `^0[35789]\d{8}$`; thông báo "Số điện thoại không hợp lệ" |
| | `fullNameSchema` | trim; 2–80; không chỉ khoảng trắng; regex `^[\p{L}\p{M} .'-]+$/u` (chữ có dấu, khoảng trắng, `'`, `-`, `.`; tự động loại ký tự điều khiển/chữ số/ký tự lạ) |
| | `emailSchema` | trim + lowercase; email hợp lệ; ≤ 254 |
| | `slugSchema` / `slugify(text)` | `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 2–120; `slugify` bỏ dấu tiếng Việt → `a-z0-9-` (gợi ý slug ở form admin) |
| | `orderCodeSchema` | trim + uppercase; `^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$` |
| | `uuidSchema`, `pageSchema` | uuid; page int ≥ 1 (default 1) |
| | `updateProfileSchema` | `{ fullName: fullNameSchema, phone: optional phone — chuỗi rỗng → null }` |
| | `isSafeInternalPath(path: string): boolean` | Chỉ `true` khi: bắt đầu bằng `/`; **không** bắt đầu bằng `//` hoặc `/\`; không chứa `\`; không chứa ký tự điều khiển `[\u0000-\u001F\u007F]`; và `new URL(path, 'https://internal.invalid').origin === 'https://internal.invalid'` (bọc `new URL(...)` trong `try/catch` — lỗi parse → `false`; chặn `https://evil.com`, `//evil.com`, `/\evil.com`, `/%5Cevil.com` sau parse). Dùng chung server (login page/action) |
| | `safeRedirectPath(next: unknown, fallback = '/account'): string` | Nếu `typeof next === 'string'` và `isSafeInternalPath(next)` → trả `next`; ngược lại → `fallback`. Mọi nơi nhận `next` từ query/form đều đi qua helper này |
| `auth.ts` | `registerSchema` | `{ fullName, email, password: 8–72 (không cắt khoảng trắng), confirmPassword }` + refine khớp mật khẩu; **không có SĐT** |
| | `loginSchema` | `{ email, password: string min 1, next?: string (tùy chọn — đường dẫn quay lại sau đăng nhập, được `safeRedirectPath` kiểm tra ở server) }` |
| `shop.ts` | `parseShopParams(raw: Record<string,string\|string[]\|undefined>)` → `ShopParams` | sanitize theo D-026: `q` trim cắt 100; `category`/`brand` slug hợp lệ (sai → bỏ); `min`/`max` int ≥ 0, `min>max` → bỏ cả hai; `sort` ∈ `newest\|price_asc\|price_desc\|featured` (lạ → `newest`); `page` int ≥ 1 (default 1) |
| `checkout.ts` | `cartItemSchema` | `{ productId: uuid, quantity: int 1..99 }` |
| | `cartItemsSchema` | array 1..50 phần tử; gộp/kiểm tra trùng `productId` (tổng ≤ 99) |
| | `checkoutSchema` | `{ customerName: fullNameSchema, phone: phoneSchema, email: optional email (rỗng → null), shippingAddress: trim 5–200, note: optional trim ≤ 500 (rỗng → null), paymentMethod: enum('cod','bank_transfer','mock_online'), clientToken: uuid, items: cartItemsSchema }` — **không** nhận giá/phí/tổng từ client |
| | `lookupOrderSchema` | `{ orderCode: orderCodeSchema, phone: phoneSchema }` |
| `product.ts` | `specsSchema` | `Record<string,string>`: 1–30 cặp; key trim 1–60, không trùng; value trim ≤ 300 (rỗng cho phép) |
| | `productImageInputSchema` | `{ storagePath: string 1–300 (prefix products/), alt: string ≤ 150 (default ''), sortOrder: int ≥ 0 }`; array ≤ 8 |
| | `productInputSchema` | `{ id?: uuid, name: trim 2–120, slug: slugSchema, description: optional ≤ 5000 (rỗng → null), categoryId: uuid, brandId: uuid nullable, price: int 1..999_999_999, salePrice: int nullable + refine 0 < salePrice < price, stock: int 0..99_999, specs: specsSchema, isFeatured: boolean, isActive: boolean, images: array ≤ 8 }` |
| | `adminProductFiltersSchema` | `{ q?: string trim ≤ 100 (tìm theo tên), categoryId?: uuid (tùy chọn), status?: 'all' \| 'active' \| 'inactive' (default 'all'), page: int ≥ 1 (default 1) }` — parse từ `searchParams` admin; giá trị sai → bỏ về mặc định (không 500) |
| `category.ts` | `categoryInputSchema` | `{ id?: uuid, name: trim 2–60, slug: slugSchema, description: optional ≤ 1000 (rỗng → null), imagePath: optional string ≤ 300 (rỗng → null), sortOrder: int ≥ 0 }` |
| `brand.ts` | `brandInputSchema` | `{ id?: uuid, name: trim 2–60, slug: slugSchema, logoPath: optional string ≤ 300 (rỗng → null) }` |
| `order.ts` | `orderStatusSchema`, `paymentStatusSchema`, `paymentMethodSchema` | enum 5 / 3 / 3 giá trị chính thức |
| | `updateOrderStatusSchema` | `{ orderId: uuid, status: orderStatusSchema }` |
| | `updatePaymentStatusSchema` | `{ orderId: uuid, paymentStatus: paymentStatusSchema }` |
| | `adminOrderFiltersSchema` | `{ status?, paymentStatus?, paymentMethod?, q? (trim ≤ 100 — mã đơn hoặc SĐT), page }` |
| `settings.ts` | `siteSettingsSchema` | `{ siteName: trim 1–60 (bắt buộc), hotline: optional string ≤ 30, regex ^[0-9+\-\s().]{0,30}$ (rỗng cho phép), contactEmail: optional email hoặc rỗng, bankName: optional ≤ 80, bankAccountNumber: optional ≤ 30 — nếu khác rỗng phải ^[0-9]{6,30}$, bankAccountHolder: optional ≤ 80, bankQrUrl: optional URL http/https ≤ 500 hoặc rỗng, shippingFee: int 0..10_000_000, freeShippingThreshold: int 0..1_000_000_000 (0 = tắt miễn phí) }` |

Ghi chú:
- Form admin dùng `productInputSchema`/`categoryInputSchema`/`brandInputSchema`/`siteSettingsSchema` để validate client (cùng schema server); `slugify` chỉ để gợi ý slug khi nhập tên, không tự đổi slug đã lưu.
- **Chặn trên có chủ đích của cài đặt (D-026/D-027):** `shippingFee ≤ 10.000.000` và `freeShippingThreshold ≤ 1.000.000.000` VND là giới hạn kỹ thuật hợp lý (chống nhập nhầm/giá trị bất thường, an toàn hiển thị/JS number) — đã đồng bộ với PRD 5.11 và ghi trong `DECISIONS.md` (D-026).
- `q` trước khi đưa vào truy vấn phải escape bằng helper `src/server/lib/filter-escape.ts` (mục 6.3): `escapeIlike(q)` xử lý `\`, `%`, `_`; `escapePostgrestOrValue(q)` loại/escape `,`, `(`, `)`, `"` khi ghép chuỗi `.or(...)` của PostgREST. Áp dụng cho `getShopProducts` (tên), `getAdminProducts` (tên), `getAdminOrders` (mã đơn/SĐT).

### 6.2. Server Actions (`src/server/actions/**`, mỗi file `'use server'`)

**Quy tắc chung:** mọi action bắt đầu bằng validate Zod → (nếu cần) gọi `getCurrentUser()` rồi tự kiểm tra quyền ở server → thao tác DB → `updateTag(...)` nếu ảnh hưởng dữ liệu cached → trả `ActionResult`. **Không** dùng `requireUser()`/`requireAdmin()` (hai helper này `redirect()`/`notFound()` — chỉ dành cho page/layout/query, mục 6.3); trong action thiếu quyền → trả `{ ok:false, code:'UNAUTHENTICATED' | 'FORBIDDEN', error }` (không redirect). Cột **Quyền** trong các bảng dưới: `user` = phải đăng nhập (`getCurrentUser()` khác null, không thì `UNAUTHENTICATED`); `admin` = phải đăng nhập + `role === 'admin'` (không thì `FORBIDDEN`).

#### Auth — `actions/auth.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `signUp(input)` | `registerSchema` | công khai | `{ ok:true, data:{ redirectTo:'/account' } }`; `fieldErrors`; `EMAIL_TAKEN` | `supabase.auth.signUp({ email, password, options:{ data:{ full_name } } })`; xác nhận email **tắt** → có session ngay; trigger tạo `profiles` (role customer). Lỗi "User already registered" → `EMAIL_TAKEN` ("Email này đã được đăng ký.") |
| `signIn(input)` | `loginSchema` | công khai | `{ ok:true, data:{ redirectTo } }`; `INVALID_CREDENTIALS` ("Email hoặc mật khẩu không đúng.") | `signInWithPassword`; `redirectTo = safeRedirectPath(input.next, '/account')` (helper `common.ts` — chặn open redirect `//evil.com`, `/\evil.com`, `https://evil.com`, backslash, ký tự điều khiển; **không** tự viết `startsWith('/')`) |
| `signOut()` | — | cần user | `{ ok:true, data:null }` | `supabase.auth.signOut()`; client `router.push('/')` + `router.refresh()` |

#### Profile — `actions/profile.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `updateProfile(input)` | `updateProfileSchema` | user | `{ ok:true, data:null }`; `fieldErrors` | Update `profiles` bằng server client (column grant chỉ `full_name, phone`); không đổi được email/role |

#### Checkout & đơn — `actions/checkout.ts`, `actions/orders.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `previewCheckout(items)` | `cartItemsSchema` | công khai | `{ ok:true, data: CheckoutSummary }` (type `CheckoutSummary` + `CheckoutLine` mục 6.0: `lines[]` gồm `unitPrice`, `lineTotal`, `stock`, `status`, `available`; `subtotal`, `shippingFee`, `freeShippingThreshold`, `total`, `hasInvalidLines`) | Read-only (không phải mutation): đọc sản phẩm từ DB (server client/public), map `CheckoutLine`; `subtotal`/`total` chỉ tính dòng `ok`; dùng `computeShippingFee` + `getSiteSettings()` |
| `createOrder(input)` | `checkoutSchema` | công khai (guest/customer) | `{ ok:true, data:{ orderCode } }`; `OUT_OF_STOCK` (kèm `details`), `PRODUCT_UNAVAILABLE`, `CODE_GEN_FAILED`, `TOKEN_CONFLICT`, `VALIDATION_ERROR` | Gọi RPC `create_order` bằng server client (có JWT nếu đã đăng nhập → `auth.uid()`); **mock online**: chỉ gọi khi người dùng chọn "Thành công" (nhánh "Thất bại" không gọi action); thành công → set cookie `ab_order_access` (D-023; ghi đè mã đơn gần nhất) + `updateTag('products')` (tồn kho đổi; thương hiệu không đổi vì `getBrands` phụ thuộc active) + trả `orderCode` |
| `lookupOrder(input)` | `lookupOrderSchema` | công khai | `{ ok:true, data: PublicOrder }`; `NOT_FOUND` ("Không tìm thấy đơn hàng khớp thông tin.") | Dùng **admin client** (service role): query `orders` theo `order_code` + `order_items`; so khớp `phone` đã chuẩn hóa; map `PublicOrder`: `orderCode, orderStatus, paymentMethod, paymentStatus, items[{productName, productPrice, quantity, lineTotal}], subtotal, shippingFee, total, createdAt, customerName, shippingAddress, phoneMasked, emailMasked` — **không** trả `id`, `userId`, `note` |

#### Upload — `actions/upload.ts`

| Action | Input (FormData) | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `uploadMedia(formData)` | `file: File`, `kind: 'products' \| 'categories' \| 'brands'` | admin | `{ ok:true, data:{ storagePath, url } }`; `UNSUPPORTED_FILE_TYPE`, `FILE_TOO_LARGE`, `VALIDATION_ERROR` | Validate file không rỗng, ≤ 5 MB, MIME + đuôi (jpg/jpeg/png/webp) **và magic bytes** (đọc vài byte đầu: JPEG `FF D8 FF`; PNG `89 50 4E 47 0D 0A 1A 0A`; WebP `RIFF` tại offset 0 + `WEBP` tại offset 8) — MIME/đuôi khai báo sai → `UNSUPPORTED_FILE_TYPE`; upload admin client lên bucket `media` path `${kind}/${randomUUID()}.${ext}`; trả URL public; dùng cho ảnh sản phẩm, ảnh danh mục, logo thương hiệu |

#### Admin sản phẩm/danh mục/thương hiệu — `actions/admin-products.ts`, `actions/admin-catalog.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `upsertProduct(input)` | `productInputSchema` (Zod validate toàn bộ ở server action) | admin | `{ ok:true, data:{ id, slug } }`; `VALIDATION_ERROR` + `fieldErrors`, `UNAUTHENTICATED`, `FORBIDDEN`, `SLUG_TAKEN`, `NOT_FOUND`, `INTERNAL` | Gọi RPC `admin_upsert_product(p_product jsonb)` qua server client có JWT. RPC transactionally ghi `products` + đồng bộ `product_images`; slug trùng (constraint `products_slug_key`/SQLSTATE `23505`) → `SLUG_TAKEN`; lỗi path ảnh đang thuộc sản phẩm khác → `VALIDATION_ERROR` ở `images`; missing `id` cập nhật → `NOT_FOUND`; lỗi FK map vào `categoryId`/`brandId`. Chỉ sau khi RPC trả thành công, action xóa các `removed_storage_paths` bằng admin Storage client (best-effort; lỗi chỉ log server), gọi `updateTag('products')`, `updateTag('brands')`, `updateTag('product:'+slug)` và slug cũ nếu đổi. DB transaction không bao gồm Storage. |
| `setProductActive(id, isActive)` | `{ id: uuid, isActive: boolean }` | admin | `{ ok:true, data:null }`; `NOT_FOUND` | Update nhanh từ danh sách (0 row → `NOT_FOUND`); `updateTag('products')`, `updateTag('brands')` |
| `deleteProduct(id)` | `{ id: uuid }` | admin | `{ ok:true, data:null }`; `PRODUCT_IN_USE` ("Sản phẩm đã phát sinh đơn hàng, chỉ có thể ẩn."), `NOT_FOUND` | Kiểm tra sản phẩm tồn tại; kiểm tra `order_items` theo `product_id` trước; nếu chưa có đơn → xóa object Storage của ảnh + xóa product (cascade `product_images`); `updateTag('products')`, `updateTag('brands')`, `updateTag('product:'+slug cũ)` |
| `upsertCategory(input)` | `categoryInputSchema` | admin | `{ ok:true, data:{ id } }`; `SLUG_TAKEN`, `NOT_FOUND` (có `id` nhưng không tồn tại) | Lưu DB; nếu `imagePath` cũ khác mới (thay ảnh hoặc đặt rỗng/null) → xóa object Storage của ảnh cũ sau khi update thành công; `updateTag('categories')`, `updateTag('products')` |
| `deleteCategory(id)` | `{ id: uuid }` | admin | `{ ok:true, data:null }`; `CATEGORY_IN_USE` ("Danh mục còn sản phẩm, không thể xóa."), `NOT_FOUND` | Kiểm tra tồn tại + `products.category_id`; nếu có ảnh → xóa Storage; `updateTag('categories')`, `updateTag('products')` |
| `upsertBrand(input)` | `brandInputSchema` | admin | `{ ok:true, data:{ id } }`; `SLUG_TAKEN`, `NOT_FOUND` | Lưu DB; nếu `logoPath` cũ khác mới (thay logo hoặc đặt rỗng/null) → xóa object Storage cũ sau khi update thành công; `updateTag('brands')`, `updateTag('products')` |
| `deleteBrand(id)` | `{ id: uuid }` | admin | `{ ok:true, data:null }`; `BRAND_IN_USE` ("Thương hiệu còn sản phẩm, không thể xóa."), `NOT_FOUND` | Kiểm tra tồn tại + `products.brand_id`; nếu có `logo_path` → xóa Storage; `updateTag('brands')`, `updateTag('products')` |

#### Admin đơn hàng — `actions/admin-orders.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `updateOrderStatus(input)` | `updateOrderStatusSchema` | admin | `{ ok:true, data:{ orderStatus } }`; `INVALID_TRANSITION`, `NOT_FOUND` | Gọi RPC `admin_update_order_status`; lỗi chuyển tiếp → message "Không thể chuyển đơn từ <trạng thái cũ> sang <trạng thái mới>."; nếu chuyển sang `cancelled` thành công → `updateTag('products')` (hoàn kho) |
| `updatePaymentStatus(input)` | `updatePaymentStatusSchema` | admin | `{ ok:true, data:{ paymentStatus } }`; `NOT_FOUND` | Gọi RPC `admin_update_payment_status` |

#### Admin cài đặt — `actions/admin-settings.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `updateSiteSettings(input)` | `siteSettingsSchema` | admin | `{ ok:true, data:null }`; `fieldErrors` | Upsert 9 key vào `site_settings` (value jsonb đúng kiểu: chuỗi/số/null); `updateTag('site-settings')` |

### 6.3. Queries (`src/server/queries/**`)

**Helper server (`src/server/auth.ts`):**
- `getCurrentUser(): Promise<AuthUser | null>` — server client `auth.getClaims()` → nếu có `claims.sub` thì đọc `profiles` (id, full_name, phone, role) + email từ claims; trả `{ id, email, fullName, phone, role }`; thiếu profile → null.
- `requireUser(): Promise<AuthUser>` — gọi `getCurrentUser()`, null → `redirect('/login?next=/account')`; dùng trong component guard async của `account/layout.tsx` và trong các account query/page.
- `requireAdmin(): Promise<AuthUser>` — null → `redirect('/login?next=/admin')`; có user nhưng role ≠ admin → `notFound()`; dùng trong component guard async của `admin/layout.tsx` và admin queries. Trong **server actions** dùng `getCurrentUser()` + kiểm tra `role === 'admin'` để trả `ActionResult` (không redirect).

**Helper thuần (`src/server/lib/**`, có unit test — phân loại client-safe theo mục 2):**
- `pricing.ts` **(client-safe)**: `effectivePrice(p) = p.sale_price ?? p.price`; `computeShippingFee(subtotal, { shippingFee, freeShippingThreshold })` (threshold 0 → không miễn phí); `DEFAULT_SITE_SETTINGS` (D-026).
- `order-status.ts` **(client-safe)**: `ORDER_STATUSES`, `ORDER_STATUS_TRANSITIONS` (ma trận D-012), `canTransition(from, to)`, `getNextStatuses(from)`.
- `order-code.ts` **(client-safe)**: `ORDER_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'`, `ORDER_CODE_REGEX`, `buildOrderCode(date, suffix)`, `generateOrderSuffix()` (dùng cho unit test/format; DB function là nơi sinh thật).
- `order-access.ts` **(server-only — `import "server-only"`)**: `ORDER_ACCESS_COOKIE = 'ab_order_access'`, `signOrderAccessToken(orderCode, now?)`, `verifyOrderAccessToken(token, orderCode, now?)`. **Định dạng cookie:** `${orderCode}.${exp}.${sig}` — `exp` = Unix epoch **giây** (hết hạn sau 24h = 86400s), `sig` = `base64url(HMAC-SHA256(ORDER_ACCESS_SECRET, `${orderCode}.${exp}`))` (không padding). Verify: tách đúng 3 phần bằng `.`, kiểm tra format `orderCode` khớp tham số, `exp > now`, so sánh độ dài `sig` với giá trị tính được trước khi gọi `crypto.timingSafeEqual` (lệch độ dài → trả `false`, không throw); sai bất kỳ → `false`. Thiếu `ORDER_ACCESS_SECRET` → throw lỗi cấu hình rõ ràng.
- `mask.ts` **(client-safe)**: `maskPhone('0901234567') → '090***567'`, `maskEmail('abc@gmail.com') → 'a***@gmail.com'`.
- `media-url.ts` **(client-safe)**: `getMediaUrl(storagePath)` → `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${storagePath}`.
- `filter-escape.ts` **(client-safe)**: `escapeIlike(q)` → escape `\`, `%`, `_` bằng `\` cho `ILIKE ... ESCAPE '\'`; `escapePostgrestOrValue(q)` → loại bỏ/escape `,`, `(`, `)`, `"` (và `'` không cần trong chuỗi PostgREST nhưng loại cho an toàn) trước khi ghép `.or(...)`; `sanitizeSearchQuery(q)` = trim → cắt 100 → `escapePostgrestOrValue(escapeIlike(q))`. Dùng ở `getShopProducts`, `getAdminProducts`, `getAdminOrders`.

**Public cached queries — `queries/public.ts`** (dùng `createPublicClient` anon, KHÔNG cookie; mỗi hàm `"use cache"` + `cacheLife` + `cacheTag`; map sẵn `imageUrl`):

| Hàm | Trả về | Cache |
|---|---|---|
| `getSiteSettings()` | `SiteSettings` (merge fallback D-026, validate Zod lite) | tag `site-settings`, `cacheLife('hours')` |
| `getCategories()` | `CategoryItem[]` (`id, name, slug, description, imageUrl, sortOrder`) — order `sort_order, name` | tag `categories`, `cacheLife('minutes')` |
| `getBrands()` | `BrandItem[]` (`id, name, slug, logoUrl`) — **chỉ thương hiệu có ≥ 1 sản phẩm active** (US-A04), order `name` | tag `brands`, `cacheLife('minutes')` |
| `getHomeData()` | `{ featured: ProductCard[] (8), newest: ProductCard[] (8), categories: CategoryItem[] }` | tags `products`, `categories`, `cacheLife('minutes')` |
| `getShopProducts(params: ShopParams)` | `{ items: ProductCard[], total, page, pageSize: 12, totalPages }` — từ view `catalog_products`; ILIKE escape `%_\`; order theo D-026 | tag `products`, `cacheLife('minutes')` |
| `getProductBySlug(slug)` | `ProductDetail \| null` (`id, name, slug, description, price, salePrice, effectivePrice, stock, specs, isFeatured, category{name,slug}, brand{name,slug}\|null, images[{id, url, alt, sortOrder}], createdAt`) — null nếu không tồn tại/inactive (RLS anon ẩn) | tags `products`, `product:<slug>`, `cacheLife('minutes')` |
| `getRelatedProducts(categoryId, excludeId, limit=4)` | `ProductCard[]` — cùng danh mục, active, khác `excludeId`, order `is_featured desc, created_at desc, id desc` | tag `products`, `cacheLife('minutes')` |

**Order/Account queries:**

| Hàm (file) | Quyền | Trả về |
|---|---|---|
| `getOrderForConfirmation(code)` (`queries/orders.ts`) | công khai có điều kiện (D-023): (1) đọc cookie `ab_order_access` → `verifyOrderAccessToken(token, code)`; hợp lệ → admin client lấy đơn + items theo `order_code` (null nếu không có); (2) không có cookie hợp lệ → server client (RLS) tìm theo `order_code` — RLS chỉ trả về nếu user đang đăng nhập là chủ đơn; còn lại → `null`. Page hiển thị khối xác minh khi `null`, **không** phân biệt mã tồn tại hay không | `OrderDetail \| null` (đầy đủ: items, thông tin nhận hàng, ghi chú, payment, `createdAt`) |
| `getMyOrders(page)` (`queries/account.ts`) | `requireUser()` + RLS own | `{ items: OrderSummary[], total, page, pageSize: 20, totalPages }`, order `created_at desc, id desc` |
| `getMyOrderById(id)` (`queries/account.ts`) | `requireUser()` + RLS own; không tìm thấy → `null` (page `notFound()`) | `OrderDetail \| null` |

**Admin queries — `queries/admin.ts`** (đầu hàm gọi `getCurrentUser()` + yêu cầu admin, không phải admin → `redirect('/login?next=/admin')`/`notFound()`; đọc bằng server client với RLS admin, `count: 'exact'` cho phân trang):

| Hàm | Trả về |
|---|---|
| `getDashboardStats()` | `DashboardStats` (từ RPC `admin_dashboard_stats`) |
| `getRecentOrders(limit=8)` | `OrderSummary[]` (mới nhất trước) |
| `getAdminProducts(filters)` | `filters` parse bằng `adminProductFiltersSchema`: `{ q?, categoryId?, status?, page }` → `{ items: AdminProductRow[], total, page, pageSize: 20, totalPages }` — kể cả inactive (view `catalog_products` dưới RLS admin); `q` đã escape bằng `sanitizeSearchQuery` |
| `getAdminProductById(id)` | `ProductAdminForm \| null` — sản phẩm + toàn bộ ảnh + specs |
| `getAdminCategories()` | `AdminCategoryItem[]` (`CategoryItem & { productCount }`) |
| `getAdminBrands()` | `AdminBrandItem[]` (`BrandItem & { productCount }`) |
| `getAdminOrders(filters)` | `filters` parse bằng `adminOrderFiltersSchema`: `{ status?, paymentStatus?, paymentMethod?, q?, page }` → `{ items: AdminOrderRow[], total, page, pageSize: 20, totalPages }`; `q` (escape bằng `sanitizeSearchQuery`) khớp `.or(\`order_code.ilike.%<q>%,phone.ilike.%<q>%\`)` |
| `getAdminOrderById(id)` | `OrderDetail \| null` |
| `getAdminSettings()` | `SiteSettings` (giá trị lưu trong DB) |

### 6.4. Route Handlers

- **Không có route handler bắt buộc** cho MVP: auth qua Server Actions (email confirmation tắt — D-022), không cần `/api/auth/callback`; upload qua Server Action; tra cứu/xác nhận đơn qua Server Component + Server Action.
- Tùy chọn (không bắt buộc): `GET /api/health` → `{ ok: true }` (kiểm tra deploy).
- Nếu sau này bật xác nhận email/OAuth: thêm `src/app/api/auth/callback/route.ts` (`exchangeCodeForSession` + redirect) — ngoài MVP.

## 7. Route map & page map

### 7.1. Quy tắc chung

- Root layout `src/app/layout.tsx` (frontend): fonts, `<html lang="vi">`, metadata mặc định (title template `%s | aimbot`, description, Open Graph cơ bản, `metadataBase` từ `NEXT_PUBLIC_SITE_URL`).
- Route groups: **`(shop)`** (storefront + account — dùng chung header/footer), **`(auth)`** (layout tối giản), **`admin`** (giao diện quản trị riêng). Storefront pages ưu tiên Server Components; client component chỉ bọc phần tương tác.
- **Bảo vệ route (và quy tắc Suspense trong layout):** `loading.tsx` cùng segment chỉ bọc `page.tsx` + layout con — **không** bọc `layout.tsx` cùng cấp (Next 16 `loading.md`/`layout.md`). Vì vậy layout đọc runtime API (`cookies()`/`headers()` qua `getCurrentUser()`) **bắt buộc tự bọc `<Suspense>`**; phần tĩnh (shell) stream trước, phần cần đăng nhập fill sau.
  - `src/proxy.ts` chỉ refresh session (D-022) — không redirect phân quyền.
  - `(shop)/layout.tsx`: **không đọc cookie/header** — chỉ render `SiteHeader` (link tĩnh `/account`, link `/cart` kèm số lượng lấy từ client `useCart`) + `SiteFooter` (đọc `getSiteSettings()` đã cache — không phải runtime API). Vì vậy layout này là static shell, không cần Suspense.
  - `(shop)/account/layout.tsx`: layout là shell tĩnh, bọc component guard async trong `<Suspense>`:
    ```tsx
    // account/layout.tsx (Server Component)
    async function AccountGuard({ children }: { children: React.ReactNode }) {
      await requireUser(); // chưa đăng nhập → redirect('/login?next=/account')
      return <AccountShell>{children}</AccountShell>;
    }
    export default function AccountLayout({ children }: { children: React.ReactNode }) {
      return (
        <Suspense fallback={<AccountSkeleton />}>
          <AccountGuard>{children}</AccountGuard>
        </Suspense>
      );
    }
    ```
    Các trang con vẫn lọc dữ liệu theo `auth.uid()` + RLS (không phụ thuộc riêng layout).
  - `admin/layout.tsx`: cùng pattern — `<Suspense fallback={<AdminShellSkeleton />}><AdminGuard>{children}</AdminGuard></Suspense>`, trong đó `AdminGuard` (async) gọi `requireAdmin()` (chưa đăng nhập → `redirect('/login?next=/admin')`; không phải admin → `notFound()`) rồi render `<AdminShell>{children}</AdminShell>`. **Mọi** admin query/action kiểm tra lại admin (defense in depth).
  - `(auth)/login`, `(auth)/register`: Server **page** kiểm tra `getCurrentUser()` → đã đăng nhập thì `redirect('/account')`; vì là page nên được bọc trong `<Suspense>` (hoặc `loading.tsx` của segment).
  - `next` sau đăng nhập: đọc từ `searchParams` ở `/login` và từ input ẩn của form; **luôn** đi qua `safeRedirectPath` (`src/lib/validators/common.ts`) ở server action `signIn` — chặn `//evil.com`, `/\evil.com`, backslash, scheme ngoài, ký tự điều khiển.
  - `/account/orders/[id]`: query lọc theo `user_id = auth.uid()`, không khớp → `notFound()`.
- **Trạng thái chung:** mỗi nhóm route có `loading.tsx` (skeleton — bọc page + layout con) + `error.tsx` (thông báo tiếng Việt + nút thử lại `reset()`); `not-found.tsx` ở root (và `product/[slug]` khi cần). Bảng dưới ghi rõ ngoại lệ.
- **Lưu ý `notFound()` khi streaming (Cache Components):** `notFound()` gọi tại request-time sau khi shell đã stream có thể trả **HTTP 200** kèm UI 404 đã stream (Next.js gắn `noindex`); vì vậy E2E/QA phải assert **UI 404** (tiêu đề "Không tìm thấy…"), **không** assert HTTP status 404.

### 7.2. Storefront & Auth & Account

| Route | File (frontend) | Loại / dữ liệu | Trạng thái loading / empty / error | Ghi chú |
|---|---|---|---|---|
| `/` | `(shop)/page.tsx` | Server; `getHomeData()` (cached) + `getSiteSettings()` cho footer (layout) | Không cần loading (static/cached); section rỗng → ẩn/empty gọn; lỗi → `(shop)/error.tsx` | Hero editorial, lối tắt danh mục, Favorites (8), New (8), giới thiệu, footer |
| `/shop` | `(shop)/shop/page.tsx` | Server (đọc `searchParams` trong page, bọc `<Suspense>`); `getShopProducts(parseShopParams(searchParams))` + `getCategories()` + `getBrands()` | `loading.tsx` skeleton lưới + filter; empty "Không tìm thấy sản phẩm phù hợp" + nút xóa lọc; lỗi → `error.tsx` | Filter bar (danh mục, thương hiệu, khoảng giá, sort, tìm kiếm) — client component cập nhật URL `router.push`/form GET; phân trang 12/trang |
| `/product/[slug]` | `(shop)/product/[slug]/page.tsx` (+ `loading.tsx`) | Server; `params.slug` (trong Suspense); `getProductBySlug` + `getRelatedProducts` + `generateMetadata`; `notFound()` nếu null | `loading.tsx` skeleton; 404 cho slug sai/đã ẩn; lỗi → `error.tsx` | Gallery client (đổi ảnh), nút thêm giỏ (client, disabled nếu `stock = 0`), specs mono, sản phẩm liên quan |
| `/cart` | `(shop)/cart/page.tsx` (Server) + `components/shop/cart-view.tsx` (client) | Server page đọc `getSiteSettings()` (cached — không runtime API) → truyền `siteSettings` cho client; client dùng `CartProvider` + localStorage (`useCart`), **không** gọi DB. Phí ship dự kiến tính client bằng `computeShippingFee(subtotalDongHopLe, siteSettings)` (import client-safe `@/server/lib/pricing`); hiển thị ghi chú miễn phí ship theo ngưỡng; phí cuối cùng do `previewCheckout`/`createOrder` xác nhận | Hydration skeleton ngắn (trước `hydrated`); empty + CTA `/shop` | Hiển thị dòng, sửa SL 1–99, xóa. **Phân loại từng dòng** (snapshot `stock`/`isActive` sai kiểu/không hợp lệ = thiếu `undefined` theo §6.0 `CartLine`; `/cart` tự phòng thủ bằng cùng quy tắc, không cần type guard mới): **(a) dòng không hợp lệ (`isInvalid = true`)** — không tính vào tạm tính/phí ship dự kiến, hiện lý do tiếng Việt, có nút xóa; xét theo đúng thứ tự: `productId` không phải UUID → "Mã sản phẩm không hợp lệ."; `slug`/`name` rỗng hoặc quá dài (> 120 ký tự) → "Thông tin sản phẩm không đầy đủ."; `unitPrice` không phải số nguyên dương an toàn → "Giá sản phẩm chưa hợp lệ."; `quantity` không phải số nguyên 1–99 → "Số lượng cần nằm trong khoảng 1–99."; **`isActive === false` (ưu tiên TRƯỚC khi xét `stock`) → "Sản phẩm đã ẩn, vui lòng xóa khỏi giỏ."**; `stock` (hợp lệ) ≤ 0 → "Sản phẩm đã hết hàng."; `stock` (hợp lệ) < `quantity` → "Chỉ còn {stock} sản phẩm.". **(b) dòng cần xác nhận (`needsConfirmation = true`, `isInvalid = false`)** — sau khi đã qua các kiểm tra trên, chỉ cần **một trong hai** trường thiếu: `stock === undefined` **HOẶC** `isActive === undefined` (kể cả do sai kiểu đã coi là thiếu) → cảnh báo trung tính "Tình trạng còn hàng sẽ được xác nhận ở thanh toán." (không phải lỗi, không tô `destructive`); dòng **vẫn được tính** vào tạm tính/phí ship dự kiến vì không có bằng chứng không hợp lệ. **(c) dòng hợp lệ đầy đủ** — `isActive === true`, `stock` hợp lệ ≥ `quantity`: không cảnh báo. Tạm tính = tổng các dòng không `isInvalid` (gồm cả dòng `needsConfirmation`); phí ship dự kiến = `computeShippingFee(subtotalDongHopLe, siteSettings)`. CTA `/checkout`: disable khi giỏ rỗng (`items.length === 0`), khi không còn dòng hợp lệ, hoặc khi còn dòng `isInvalid` (phải xóa/giảm trước; nhất quán T-316 `checkout-form` chặn gửi dòng lỗi); dòng `needsConfirmation` **không** chặn CTA (checkout kiểm tra lại bằng `previewCheckout`) |
| `/checkout` | `(shop)/checkout/page.tsx` (+ `loading.tsx`) + `components/shop/checkout-form.tsx` | Server page lấy `getSiteSettings()` (cached) + `getCurrentUser()` (đọc cookie — page có `loading.tsx`/bọc `<Suspense>`; nếu đã đăng nhập → điền sẵn họ tên/SĐT/email, vẫn sửa được) → truyền props cho client form; client đọc giỏ localStorage → `previewCheckout(items)` → `createOrder(...)` | Form loading skeleton tóm tắt; empty giỏ → CTA `/shop`; lỗi preview → nút thử lại; lỗi đặt hàng → hiển thị cạnh trường/lỗi chung (giữ giỏ); mock online thất bại → lỗi, không gọi `createOrder` | Success → `clearCart()` + `router.push('/order/' + orderCode)`; nút disable khi pending; `clientToken` sinh 1 lần/form; dòng không hợp lệ (`inactive`/`not_found`/thiếu hàng) không gửi khi checkout, bắt người dùng xóa/giảm trước khi đặt |
| `/order/[code]` | `(shop)/order/[code]/page.tsx` (+ `loading.tsx`) | Server; `params.code` (trong `<Suspense>`/`loading.tsx`) → `getOrderForConfirmation(code)` (cookie HMAC hoặc owner — D-023; cookie chỉ giữ 1 mã đơn gần nhất) | Mã sai định dạng → `notFound()`; mã đúng định dạng nhưng thiếu bằng chứng truy cập (không cookie hợp lệ, không phải chủ đơn) → **không truy vấn bằng service role** (nếu user đang đăng nhập, server client chỉ query theo RLS own — chủ đơn mới thấy), hiển thị khối "Xác minh đơn hàng" + link `/track-order?code=<code>` (không tiết lộ mã có tồn tại hay không) | Truyền `OrderDetail` đã map qua `toOrderView` cho component `order-summary` (đầy đủ, kèm ghi chú); `bank_transfer` → khối thông tin ngân hàng + nội dung CK = mã đơn |
| `/track-order` | `(shop)/track-order/page.tsx` + `components/shop/lookup-order-form.tsx` | Server page đọc `searchParams.code` để prefill (trong Suspense) + client form gọi `lookupOrder({ orderCode, phone })` | idle → loading (pending) → lỗi chung "Không tìm thấy đơn hàng khớp thông tin." → kết quả `PublicOrder` map qua `toOrderView` cho `order-summary` (SĐT/email đã che; không có ghi chú) | Không cần đăng nhập |
| `/login` | `(auth)/login/page.tsx` + `components/auth/login-form.tsx` | Server page check `getCurrentUser()` (Suspense) → client form `signIn` | Pending state; lỗi chung/fieldErrors | Đọc `next` từ `searchParams`, **validate bằng `safeRedirectPath`** trước khi truyền vào form; form gửi `next` trong input ẩn; `signIn` validate lại ở server |
| `/register` | `(auth)/register/page.tsx` + `components/auth/register-form.tsx` | Server page check `getCurrentUser()` (Suspense) → client form `signUp` | Pending state; fieldErrors (email đã tồn tại…) | Không có SĐT; thành công → `/account` |
| `/account` | `(shop)/account/layout.tsx`, `(shop)/account/page.tsx` (+ `account/loading.tsx`) | `layout`: `<Suspense>` bọc `AccountGuard` async gọi `requireUser()`; page Server đọc `getCurrentUser()` (đọc cookie — đã được `account/loading.tsx` bọc) → `<ProfileForm>` client gọi `updateProfile` | Pending; thông báo thành công | Hiển thị email (read-only), họ tên, SĐT |
| `/account/orders` | `(shop)/account/orders/page.tsx` | Server; `searchParams.page` (Suspense) → `getMyOrders(page)` (20/trang) | `loading.tsx`; empty + CTA `/shop`; lỗi → `error.tsx` | Bảng/thẻ đơn dùng `OrderSummary`: mã, ngày, tổng, trạng thái đơn/thanh toán |
| `/account/orders/[id]` | `(shop)/account/orders/[id]/page.tsx` | Server; `params.id` → `getMyOrderById(id)`; null → `notFound()` | `loading.tsx`; lỗi → `error.tsx` | Chi tiết đơn của chính user |

**Đăng xuất:** nút trong header/account (client) gọi `signOut()` → `router.push('/')` + `router.refresh()`.

### 7.3. Admin (`/admin/**`)

`admin/layout.tsx` (Server, shell tĩnh): `<Suspense fallback={<AdminShellSkeleton />}><AdminGuard>{children}</AdminGuard></Suspense>` — `AdminGuard` là async component gọi `requireAdmin()` (chưa đăng nhập → `redirect('/login?next=/admin')`; không phải admin → `notFound()`) rồi render `<AdminShell>{children}</AdminShell>` (sidebar/topbar điều hướng: Dashboard, Sản phẩm, Danh mục, Thương hiệu, Đơn hàng, Cài đặt, link về storefront, nút đăng xuất). `admin/loading.tsx` (skeleton) chỉ bọc phần `children` (page + layout con) — **không** dùng thay `<Suspense>` của layout. `admin/error.tsx` cho lỗi khu vực admin.

| Route | File (frontend) | Dữ liệu (queries/actions) | Trạng thái loading / empty / error | Ghi chú UI |
|---|---|---|---|---|
| `/admin` | `admin/page.tsx` | `getDashboardStats()`, `getRecentOrders(8)` | Số 0 khi chưa có dữ liệu; lỗi → `error.tsx` | Thẻ thống kê (tổng đơn, chờ xác nhận, đang giao, đã giao, doanh thu, sản phẩm active/tổng) + bảng đơn gần đây |
| `/admin/products` | `admin/products/page.tsx` | `getAdminProducts(filters)` (filters gồm `page`), `getAdminCategories()`; actions `setProductActive`, `deleteProduct` | Empty "Chưa có sản phẩm" + CTA tạo; pending khi toggle/xóa | Bộ lọc (q, danh mục, trạng thái), bảng 20/trang, nút Sửa / Ẩn-Hiện / Xóa (chỉ khi chưa có đơn), nút "+ Thêm sản phẩm" |
| `/admin/products/new` | `admin/products/new/page.tsx` | `getAdminCategories()`, `getAdminBrands()`; `<ProductForm>` gọi `uploadMedia` + `upsertProduct` | Pending khi upload/lưu; lỗi cạnh trường | Form đầy đủ (tên, slug tự gợi ý, mô tả, danh mục, thương hiệu, giá, sale, tồn kho, nổi bật, hiển thị, specs editor, ảnh ≤ 8 kèm preview/alt/thứ tự) |
| `/admin/products/[id]` | `admin/products/[id]/page.tsx` | `getAdminProductById(id)` (null → `notFound()`), `getAdminCategories()`, `getAdminBrands()`; cùng `<ProductForm>` | Như trên | Ảnh hiện có: xóa khỏi danh sách sẽ xóa Storage khi lưu |
| `/admin/categories` | `admin/categories/page.tsx` | `getAdminCategories()`; `<CategoryManager>` gọi `upsertCategory`, `deleteCategory`, `uploadMedia` | Empty state; pending; lỗi `CATEGORY_IN_USE` hiển thị toast | Danh sách + dialog thêm/sửa (tên, slug, mô tả, ảnh tùy chọn, sort_order) |
| `/admin/brands` | `admin/brands/page.tsx` | `getAdminBrands()`; `<BrandManager>` gọi `upsertBrand`, `deleteBrand`, `uploadMedia` | Empty state; lỗi `BRAND_IN_USE` | Danh sách + dialog thêm/sửa (tên, slug, logo tùy chọn) |
| `/admin/orders` | `admin/orders/page.tsx` | `getAdminOrders(filters)` (filters gồm `page`) | Empty; lỗi → `error.tsx` | Bộ lọc trạng thái đơn/thanh toán/phương thức + tìm mã đơn/SĐT; bảng 20/trang |
| `/admin/orders/[id]` | `admin/orders/[id]/page.tsx` | `getAdminOrderById(id)` (null → `notFound()`); `<OrderStatusActions>` gọi `updateOrderStatus` (chỉ truyền `getNextStatuses(current)`), `<PaymentStatusSelect>` gọi `updatePaymentStatus` | Pending; lỗi `INVALID_TRANSITION` hiển thị rõ | Thông tin khách + items snapshot + tổng tiền + trạng thái + thời gian |
| `/admin/settings` | `admin/settings/page.tsx` | `getAdminSettings()`; `<SettingsForm>` gọi `updateSiteSettings` | Pending; fieldErrors; toast thành công | Form 9 trường (site_name, hotline, contact_email, bank_*, bank_qr_url, shipping_fee, free_shipping_threshold) |

### 7.4. Root & phụ trợ

| File | Vai trò |
|---|---|
| `src/app/not-found.tsx` | Trang 404 tiếng Việt, CTA về `/` và `/shop` |
| `src/app/error.tsx` | Error boundary gốc (client) — thông báo chung + nút thử lại |
| `src/app/global-error.tsx` | Lỗi root layout |
| `src/app/(shop)/error.tsx`, `admin/error.tsx` | Error boundary theo khu vực |
| `src/app/robots.ts` | Disallow `/admin`, `/account`, `/checkout`, `/cart`; cho phép còn lại; trỏ sitemap nếu có |
| `src/app/sitemap.ts` (tùy chọn) | `/`, `/shop`, các `/product/[slug]` active (dùng `getShopProducts`/query public) |

## 8. Auth & session flow

1. **Đăng ký:** client gọi `signUp` → server action `supabase.auth.signUp({ email, password, options: { data: { full_name } } })` bằng server client (ghi cookie được trong Server Action). Xác nhận email **tắt** (D-022) → Supabase trả session ngay → cookie `sb-<ref>-auth-token` được set; trigger `handle_new_user` tạo `profiles(role = 'customer')`. Action trả ok; client `router.push('/account')` + `router.refresh()`.
2. **Đăng nhập:** `signIn` → `supabase.auth.signInWithPassword` → set cookie session → `redirectTo = safeRedirectPath(input.next, '/account')` (chặn open redirect) → trả `redirectTo`; lỗi → "Email hoặc mật khẩu không đúng."
3. **Mỗi request:** `src/proxy.ts` (`config.matcher` loại `_next/static`, `_next/image`, `favicon.ico`, `*.svg|png|jpg|jpeg|gif|webp`) gọi `updateSession(request)` trong `src/lib/supabase/proxy.ts`: tạo server client với `request.cookies.getAll()`/`setAll` (set cả `request.cookies` và `response.cookies` + copy headers cache `Cache-Control`/`Expires`/`Pragma`), gọi `supabase.auth.getClaims()` (KHÔNG `getSession()`), trả `supabaseResponse`.
4. **Server Component/Server Action:** `createClient()` từ `src/lib/supabase/server.ts` (dùng `await cookies()`); `getClaims()` để xác thực; đọc `profiles` theo `claims.sub` để lấy `role`, `full_name`, `phone`. `setAll` bọc try/catch (Server Component không ghi cookie được — proxy đã lo).
5. **Phân quyền:** `requireUser()`/`requireAdmin()` ở `src/server/auth.ts`; `admin/layout.tsx` và `account/layout.tsx` gọi trong component guard async **được bọc `<Suspense>`** (mục 7.1); mọi admin query/action kiểm tra lại; query account lọc theo `auth.uid()` + RLS.
6. **Đăng xuất:** `signOut()` → `supabase.auth.signOut()` (xóa cookie) → client về `/`.
7. **Ghi chú vận hành:** Supabase Dashboard → Authentication → Providers → Email: tắt "Confirm email"; nếu bật lại sau này: cần thêm route `/api/auth/callback` (`exchangeCodeForSession`) + cấu hình Site URL/Redirect URLs + cập nhật `signUp` flow (hiển thị "kiểm tra hộp thư").

## 9. Design system & kiến trúc UI

### 9.1. Design tokens (`src/app/globals.css`, Tailwind v4)

- Palette thương hiệu (D-006): `--color-obsidian: #0A0A0B`, `--color-ivory: #F4F0E8`, `--color-champagne: #B99A5F`, `--color-forest: #1C3B32`. Thêm sắc trung tính dẫn xuất (ivory đậm nhạt cho border/muted, obsidian nhạt cho card tối) giữ đúng tinh thần; không dùng màu ngoài palette làm màu chủ đạo (destructive đỏ chỉ cho lỗi/xóa).
- Map vào biến shadcn (`--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--primary`, `--primary-foreground`, `--secondary`, `--muted`, `--muted-foreground`, `--accent`, `--border`, `--input`, `--ring`, `--destructive`, `--radius`) trong `:root` và `@theme inline`; mặc định **nền ivory, chữ obsidian**, accent champagne gold + deep forest; các khối tối (hero, footer, admin sidebar) dùng obsidian + ivory. `--radius` ~ `0.25rem`–`0.5rem` (vuông vức, tinh tế); container chuẩn `max-w-6xl`/`max-w-7xl` + padding ngang responsive.
- Font variables: `--font-display` (Cormorant Garamond), `--font-sans` (Be Vietnam Pro), `--font-mono` (JetBrains Mono) gán trong `@theme inline` để dùng `font-display`, `font-sans`, `font-mono`.
- Typography: display serif cho heading/hero (tracking nhẹ), body sans 15–16px line-height thoáng, mono cho giá/specs/mã đơn; nhãn nhỏ uppercase letter-spacing cho eyebrow.

### 9.2. Font setup (`src/app/layout.tsx`)

```tsx
import { Cormorant_Garamond, Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";

const display = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["400","500","600","700"], variable: "--font-cormorant", display: "swap" });
const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["300","400","500","600","700"], variable: "--font-be-vietnam-pro", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], weight: ["400","500","600"], variable: "--font-jetbrains-mono", display: "swap" });
// <html lang="vi" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
```

- Bắt buộc kiểm tra dấu tiếng Việt đầy đủ (Đ, ệ, ợ, ữ, ắ, ỹ, ẩ, ộ, ư, ơ…) ở heading, nút, placeholder, bảng mono — không để fallback font nhảy giữa chữ có dấu/không dấu.

### 9.3. shadcn/ui components cần cài (devops, Phase 2 — `npx shadcn@latest add ...`)

`button`, `input`, `textarea`, `label`, `select`, `checkbox`, `switch`, `radio-group`, `badge`, `card`, `table`, `dialog`, `alert-dialog`, `dropdown-menu`, `sheet`, `separator`, `skeleton`, `sonner`, `breadcrumb`.

- Nếu component kéo theo dependency mới → `devops` cài (ghi rõ trong task Phase 2). Sau khi cài, `src/components/ui/**` do frontend dùng/sửa khi cần style (không tự ý thêm package).
- Bases UI (`@base-ui/react`) — dùng đúng component shadcn `base-nova` đã sinh, không trộn Radix.

### 9.4. Component tự viết (frontend)

| Thư mục | Components chính |
|---|---|
| `components/shop/` | `site-header` (server/static — nav desktop + `sheet` mobile; icon giỏ dùng client `useCart` cho số lượng; link **tĩnh** `/account` không đọc cookie), `site-footer` (nhận `siteSettings` từ layout đã cache), `product-card`, `product-grid`, `price` (giá bán + giá gốc gạch ngang), `product-gallery` (client), `add-to-cart-form` (client: chọn SL 1..min(99,stock), disable khi hết hàng; gọi `addItem` kèm snapshot `stock` + `isActive: true` — D-030), `shop-filters` (client cập nhật URL), `pagination` (link giữ query), `product-specs-table`, `related-products`, `cart-provider` + `cart-view` (client, nhận `siteSettings` từ server page) + `cart-line-item` + `cart-summary`, `checkout-form` (client), `payment-method-selector`, `order-summary` (component hiển thị dùng chung cho `/order/[code]`, `/track-order`, `/account/orders/[id]` — **chỉ nhận `OrderView` đã chuẩn hóa** (mục 6.0), không tự fetch), `order-status-badge`, `lookup-order-form`, `empty-state`, `section-heading`, `skeleton` helpers |
| `components/auth/` | `login-form`, `register-form` |
| `components/account/` | `account-shell` (layout shell tài khoản — dùng trong `AccountGuard`), `profile-form`, `orders-list`, `account-skeleton` (fallback cho `AccountGuard`) |
| `components/admin/` | `admin-shell` (sidebar/topbar, active link), `admin-shell-skeleton` (fallback cho `AdminGuard`), `stats-cards`, `product-form` (client), `image-uploader` (client, preview + alt + sắp xếp), `specs-editor` (client key-value), `category-manager`, `brand-manager`, `order-status-actions`, `payment-status-select`, `settings-form`, `filter-bar` admin |
| `hooks/` | `use-cart.ts` (context + localStorage `aimbot_cart_v1`: `CartLine[]` đúng §6.0 — `{ productId, slug, name, imageUrl, unitPrice, quantity, stock?, isActive? }[]`, D-030; `AddCartItem = CartLine`; context: `addItem(item: CartLine): void` — **một chữ ký duy nhất**, đã bỏ tham số thứ hai `stock?` (snapshot nằm trong `item`), `updateQuantity(productId, 1..99)`, `removeItem`, `clearCart`, `count`, `subtotal`, `hydrated`), `use-mounted.ts` |

- **Giỏ hàng:** chỉ lưu trình duyệt (localStorage), không đồng bộ server; giá/tồn kho hiển thị trong giỏ là tham khảo — `previewCheckout`/`createOrder` xác nhận lại từ DB. Trước khi `hydrated = true` hiển thị skeleton/0 để tránh lệch hydration.
- **Snapshot `stock`/`isActive` trong giỏ (D-030):**
  - **Quy tắc chuẩn hóa (dùng chung `use-cart.ts` + `/cart`):** `stock` hợp lệ ⇔ `typeof stock === "number" && Number.isSafeInteger(stock) && stock >= 0`; `isActive` hợp lệ ⇔ `typeof isActive === "boolean"`. **Không hợp lệ/sai kiểu = thiếu (`undefined`).** Không có field → `undefined` (giỏ cũ vẫn hợp lệ).
  - **`parseSnapshot`/`isCartLine` (`use-cart.ts`):** đọc giỏ cũ thiếu `stock`/`isActive` → vẫn nhận dòng, 2 trường là `undefined`; gặp `stock`/`isActive` sai kiểu → bỏ qua trường đó (coi là `undefined`), **không** loại cả dòng, không crash. Dòng có trường bắt buộc sai (`productId` không UUID, `slug`/`name` không phải chuỗi 2–120, `imageUrl` không phải `null`/chuỗi ≤ 2000, `unitPrice` không phải số nguyên an toàn 1..999.999.999, `quantity` không phải số nguyên 1–99) vẫn bị loại như hiện tại. `commitCart` luôn `normalizeCart` lại (áp cùng quy tắc chuẩn hóa) trước khi ghi localStorage — không bao giờ ghi `stock`/`isActive` sai kiểu. Dedupe dòng trùng `productId` khi đọc: cộng dồn `quantity` (clamp 99) và giữ snapshot của dòng xuất hiện đầu tiên.
  - **`addItem(item: CartLine): void`** (frontend, `use-cart.ts`):
    1. Validate trường bắt buộc như `isCartLine`; sai → no-op (không ghi, không thông báo).
    2. Sanitize snapshot → `snapStock`/`snapIsActive` (`undefined` nếu thiếu/sai kiểu). `stockLimit = snapStock !== undefined ? Math.min(99, snapStock) : 99`.
    3. `snapIsActive === false` **hoặc** `snapStock === 0`: **không thêm dòng mới**. Nếu sản phẩm đã có trong giỏ → chỉ cập nhật snapshot `stock`/`isActive` (ghi đè bằng giá trị đã sanitize của lần gọi mới nhất, kể cả `undefined`), **giữ nguyên `quantity`** hiện có (không tăng, không kẹp về 0, không xóa dòng — `/cart` sẽ cảnh báo "đã ẩn"/"hết hàng"/cần xác nhận).
    4. Sản phẩm đã có trong giỏ (và không rơi vào bước 3): ghi đè snapshot `stock`/`isActive` từ lần gọi mới nhất; `quantity = Math.min(stockLimit, quantityHiệnCó + quantityGửi)` — nếu `snapStock` mới nhỏ hơn số lượng đang có thì số lượng giảm xuống theo `snapStock`; nếu snapshot thiếu → chỉ clamp 99. Các trường khác của dòng (`productId`, `slug`, `name`, `imageUrl`, `unitPrice`) giữ nguyên như lần thêm đầu.
    5. Dòng mới: giỏ đủ 50 dòng → no-op; ngược lại `quantity = Math.min(stockLimit, quantity)` kèm snapshot đã sanitize.
  - **`add-to-cart-form` (frontend, NGHĨA VỤ gửi snapshot):** gọi `addItem({ productId, slug, name, imageUrl, unitPrice, quantity: quantityToAdd, stock, isActive: true })` — `stock` là `product.stock` của `ProductDetail` (số nguyên từ DB), `isActive: true` vì `/product/[slug]` chỉ render sản phẩm đang active (`getProductBySlug` trả `null` nếu ẩn; form đã disable khi `stock = 0` nên không gọi `addItem`). **Không** cần thêm `isActive` vào `ProductDetail`/`domain.ts` (giữ nguyên contract backend).
  - `updateQuantity(1..99)`, `removeItem`, `clearCart`: không đổi hành vi, **không** sửa snapshot.
  - **Ownership (quan trọng — tránh 2 worker cùng sửa 1 file):** `src/types/domain.ts` (`CartLine`) thuộc **backend**; `src/hooks/use-cart.ts`, `src/components/shop/add-to-cart-form.tsx`, `src/components/shop/cart-view.tsx` (và `cart-line-item.tsx`/`cart-summary.tsx` nếu cần) thuộc **frontend**. Khi mở lại T-313/T-315: **boss giao `backend` sửa `src/types/domain.ts` trước và chờ xong**, sau đó mới giao `frontend` sửa các file còn lại (không giao song song nếu backend còn chạm `src/types/domain.ts`).
- **Format (`src/lib/format/`):** `money.ts` — `formatVND(n: number): string` = `new Intl.NumberFormat("vi-VN").format(n) + " ₫"`; `date.ts` — `formatDate`/`formatDateTime` với `timeZone: "Asia/Ho_Chi_Minh"`, locale `vi-VN`; `labels.ts` — `ORDER_STATUS_LABELS`, `PAYMENT_STATUS_LABELS`, `PAYMENT_METHOD_LABELS`, `ORDER_STATUS_BADGE_VARIANT` (Record typed theo `@/types`); `order-view.ts` — type `OrderView` + `toOrderView(order: OrderDetail | PublicOrder): OrderView` (chuẩn hóa dữ liệu cho component `order-summary`, che/hiện liên hệ đúng loại đơn).
- **SEO:** metadata per page (`generateMetadata` cho product/shop tĩnh), OG images (dùng ảnh sản phẩm chính nếu có), `robots: { index: false }` cho `/admin`, `/account`, `/cart`, `/checkout`; ảnh dùng `next/image` với `alt` bắt buộc, `sizes` phù hợp lưới; ảnh above-the-fold dùng `preload` (không dùng `priority`), còn lại `loading="lazy"` mặc định.
- **A11y & responsive:** skip link (tùy chọn), landmark `header/nav/main/footer`, heading đúng cấp, label gắn input, `aria-invalid` + `aria-describedby` cho lỗi, focus-visible ring dùng token champagne/forest, vùng bấm ≥ 44px trên mobile, menu mobile bằng `sheet` (focus trap của Base UI), màu không phải tín hiệu duy nhất (trạng thái có text + badge).

## 10. Caching & rendering (Next.js 16 Cache Components — D-025)

| Vùng | Cơ chế | Ghi chú |
|---|---|---|
| Home, danh mục/thương hiệu, `/shop`, `/product/[slug]`, footer `site_settings` | `"use cache"` + `cacheLife('minutes'/'hours')` + `cacheTag(...)` trong `queries/public.ts`; đọc bằng `createPublicClient()` (anon, không cookie) | `params`/`searchParams` đọc ở **page** (runtime API) rồi truyền giá trị thuần vào hàm cached; page bọc phần async bằng `<Suspense>` hoặc dùng `loading.tsx` cùng segment. Layout chỉ đọc dữ liệu cached (`getSiteSettings()`) mới được để ngoài Suspense |
| Sau mutation admin (sản phẩm/danh mục/thương hiệu/cài đặt) | `updateTag(...)` ngay trong Server Action: sửa sản phẩm (kể cả bật/tắt active) → `'products'` + `'brands'` + `'product:<slug>'` (slug cũ nếu đổi); danh mục → `'categories'` + `'products'`; thương hiệu → `'brands'` + `'products'`; cài đặt → `'site-settings'` | Người dùng thấy thay đổi ngay (read-your-own-writes); `updateTag('brands')` ở thao tác sản phẩm để bộ lọc thương hiệu (`getBrands` chỉ gồm thương hiệu có sản phẩm active) không trễ. `revalidateTag` phải có tham số thứ 2 (`'max'` hoặc `{ expire: 0 }`) nếu dùng ngoài Server Action |
| Tạo đơn / hủy đơn | `updateTag('products')` sau khi RPC thành công | Tồn kho hiển thị cập nhật; checkout luôn kiểm tra lại tồn kho thật trong RPC. Không cần `updateTag('brands')` (tồn kho không ảnh hưởng bộ lọc thương hiệu) |
| Giỏ, `/checkout` preview, `/order/[code]`, `/track-order`, `/account/**`, `/admin/**`, auth | Dynamic tại request time (không cache) | Runtime API (`cookies()`/`headers()`/`params`/`searchParams`): ở **page** → `<Suspense>` hoặc `loading.tsx`; ở **layout** → **bắt buộc tự bọc `<Suspense>`** (`loading.tsx` cùng segment không bọc layout — `admin/layout.tsx`, `account/layout.tsx` theo pattern mục 7.1). **Không** dùng `export const dynamic` / `export const runtime` |
| Trang không đọc runtime API và không gọi DB (ví dụ 404 tĩnh) | Tự prerender (mặc định) | — |

- Cache key của `"use cache"` gồm tham số truyền vào (ví dụ `getProductBySlug(slug)` cache theo slug; `getShopProducts(params)` cache theo toàn bộ params đã sanitize).
- Không gọi `cookies()`/`headers()`/`createClient()` (cookie-based) bên trong hàm `"use cache"` — chỉ `createPublicClient()`.
- Khi gặp lỗi dev overlay "blocking-route": bọc thành phần async trong `<Suspense>` (page có thể chuyển vào `loading.tsx`; **layout phải tự bọc `<Suspense>`**) — không tắt `cacheComponents`.
- Trang admin/account không cần cache; RLS + dynamic rendering đảm bảo dữ liệu tươi.

## 11. Biến môi trường (cuối cùng)

| Biến | Phạm vi | Mô tả |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | Project URL Supabase (`https://<ref>.supabase.co`); dùng cho mọi client + `remotePatterns` (devops cấu hình) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Publishable key (`sb_publishable_...`) — theo tài liệu Supabase SSR hiện hành; **không** dùng tên cũ `NEXT_PUBLIC_SUPABASE_ANON_KEY`. (Project cũ chỉ có legacy anon key dạng JWT `eyJ...` — `devops` xác nhận key thực tế khi tạo project Phase 2; nếu chỉ có legacy anon key thì ghi chú trong `.env.example` rằng giá trị đó điền vào biến này) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server-only** | Secret key server-side — **có thể là legacy `service_role` JWT (`eyJ...`) hoặc secret key mới `sb_secret_...`** (Supabase Dashboard → API Keys / Project Settings); `devops` xác nhận loại key và tên biến cuối cùng khi tạo project Phase 2 (nếu Supabase đổi tên biến, cập nhật đồng bộ `src/lib/supabase/admin.ts` + `.env.example` qua task devops). Chỉ dùng trong `src/lib/supabase/admin.ts` (`import "server-only"`); dùng cho `lookupOrder`, đọc đơn xác nhận không phải chủ, upload/delete Storage. Không log, không prefix `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | public | URL site (`http://localhost:3000` dev, domain production) — `metadataBase`, canonical, OG, link trong email/redirect nội bộ |
| `ORDER_ACCESS_SECRET` | **server-only** | Chuỗi random ≥ 32 ký tự (ví dụ `openssl rand -hex 32`) — khóa HMAC-SHA256 cho cookie `ab_order_access` (D-023). Thiếu → `createOrder`/xác nhận đơn báo lỗi cấu hình |
| `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`, `E2E_USER_EMAIL`, `E2E_USER_PASSWORD` | test-only | Chỉ dùng cho Playwright (không đưa lên production); ghi chú trong `.env.example` |
| `SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY` | test-only | Chỉ dùng cho integration test `tests/integration/**` (mục 12.3) với Supabase test project; thiếu → test `describe.skip`; không đưa lên production |

- `devops` tạo `.env.example` (Phase 2) chỉ gồm **tên biến + mô tả + ví dụ placeholder**, không chứa giá trị thật. `.env*` không commit.

## 12. Test plan

### 12.1. Tooling & lệnh (devops cài ở Phase 2)

- `vitest` (unit, Node environment) — `vitest.config.ts` alias `@/*` → `src/*`; script `npm run test` = `vitest run`, `npm run test:watch` = `vitest`.
- `@playwright/test` — `playwright.config.ts` (`webServer: npm run dev` hoặc build+start; baseURL từ `NEXT_PUBLIC_SITE_URL`/`http://localhost:3000`); script `npm run test:e2e` = `playwright test`.
- QA gate: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` (và `npm run test:e2e` khi môi trường Supabase test sẵn sàng).

### 12.2. Unit tests — `tests/unit/**` (backend, Vitest; không cần DB)

| File | Nội dung |
|---|---|
| `validators/common.test.ts` | `normalizePhone` (khoảng trắng, dấu chấm/gạch, `+84`, số sai đầu số/độ dài), `phoneSchema`, `slugSchema`/`slugify` (bỏ dấu tiếng Việt), `orderCodeSchema` (đúng/sai format, chữ thường → uppercase), **`isSafeInternalPath`/`safeRedirectPath`** (`/account` ok, `/account/orders?page=2` ok, `//evil.com` → fallback, `/\evil.com` → fallback, `https://evil.com` → fallback, `/foo\bar` → fallback, rỗng/không phải chuỗi → fallback) |
| `validators/checkout.test.ts` | `checkoutSchema` (trường bắt buộc, email rỗng → null, note ≤ 500, paymentMethod enum), `cartItemsSchema` (1..50 dòng, quantity 1..99, gộp trùng > 99 lỗi), `lookupOrderSchema` |
| `validators/product.test.ts` | `salePrice` (null ok; 0/âm/≥ price lỗi; < price ok), price bounds, stock bounds, `specsSchema` (≤ 30 dòng, key trùng, value ≤ 300), ảnh ≤ 8; **`adminProductFiltersSchema`** (mặc định, q cắt 100, status lạ → `all`, page sai → 1) |
| `validators/shop.test.ts` | `parseShopParams`: `q` cắt 100, `sort` lạ → `newest`, `min > max` → bỏ cả hai, `min/max` không phải số → bỏ, `page` < 1 → 1 |
| `validators/settings.test.ts` | `siteSettingsSchema`: biên `shippingFee`/`freeShippingThreshold` (0, âm, quá max — max có chủ đích), email rỗng, `bankQrUrl` rỗng/URL sai, `bankAccountNumber` chữ cái lỗi |
| `lib/pricing.test.ts` | `computeShippingFee`: dưới ngưỡng → phí; bằng ngưỡng → 0; trên ngưỡng → 0; ngưỡng 0 → không miễn phí; fallback mặc định 30.000/500.000 |
| `lib/order-status.test.ts` | `canTransition` đủ 25 cặp (đúng ma trận D-012), `getNextStatuses`, trạng thái cuối không có next |
| `lib/order-code.test.ts` | `buildOrderCode` đúng regex, ngày theo `Asia/Ho_Chi_Minh`, alphabet không chứa `0 O 1 I`, suffix 4 ký tự |
| `lib/order-access.test.ts` | token đúng dạng `${orderCode}.${exp}.${sig}` (3 phần, sig base64url, exp giây); sign → verify ok; sai mã đơn; token hết hạn (exp ≤ now); sửa exp/sig → fail; secret thiếu → lỗi rõ |
| `lib/filter-escape.test.ts` | `escapeIlike` escape `\`, `%`, `_`; `escapePostgrestOrValue` loại `,`, `(`, `)`, `"`; `sanitizeSearchQuery` kết hợp trim + cắt 100 + escape |
| `lib/mask.test.ts` | `maskPhone`, `maskEmail` (độ dài ngắn, email 1 ký tự trước `@`) |

### 12.3. Integration tests — `tests/integration/**` (tùy chọn, best-effort)

- Chạy khi có biến môi trường test Supabase (ví dụ `SUPABASE_TEST_URL` + `SUPABASE_TEST_SERVICE_ROLE_KEY`); không cấu hình → `describe.skip` (không chặn QA gate).
- `create_order.rpc.test.ts`: happy path (2 sản phẩm, 1 có `sale_price`) → tổng tiền/subtotal/shipping/total đúng, tồn kho giảm, snapshot giá đúng; `mock_online` → `payment_status = 'paid'`; thiếu hàng → `OUT_OF_STOCK` + không trừ kho; sản phẩm inactive → `PRODUCT_UNAVAILABLE`; gửi lại cùng `client_token` cùng chủ thể → cùng đơn, không trừ kho lần 2; cùng `client_token` nhưng khác chủ thể → `TOKEN_CONFLICT` (không tạo đơn, không trừ kho); `site_settings` hỏng/thiếu → dùng fallback 30.000/500.000; `admin_update_order_status` hủy → hoàn kho; chuyển trạng thái sai → `INVALID_TRANSITION`; gọi RPC admin bằng user thường → `FORBIDDEN`.
- RLS smoke (SQL hoặc supabase-js anon/authenticated): anon không đọc được `orders`; user A không đọc được đơn user B; user không update được `profiles.role`.

### 12.4. E2E smoke — `e2e/**` (backend viết, Playwright)

| Spec | Kịch bản |
|---|---|
| `checkout-cod.spec.ts` | Home → `/shop` lọc/tìm → `/product/[slug]` → thêm giỏ → `/cart` sửa SL → `/checkout` COD → `/order/[code]` (cookie) → `/track-order` sai SĐT báo lỗi chung, đúng SĐT hiện đơn (SĐT/email che) → admin đăng nhập thấy đơn, chuyển `pending→confirmed→shipping→delivered`, đánh dấu `paid` |
| `mock-online.spec.ts` | Chọn mock "Thất bại" → báo lỗi, giỏ còn, không có đơn mới; chọn "Thành công" → đơn `payment_status = paid` |
| `admin-products.spec.ts` | Admin tạo danh mục/thương hiệu → tạo sản phẩm kèm upload ảnh (fixture PNG) + specs + giá/sale → hiện trên storefront; validation `sale_price ≥ price` bị chặn; ẩn sản phẩm → `/product/[slug]` hiển thị **UI 404** |
| `admin-order-cancel.spec.ts` | Đặt đơn làm giảm tồn kho (kiểm tra ở admin product detail) → admin hủy đơn từ `pending`/`confirmed` → tồn kho hoàn lại; đơn `shipping` không có nút hủy |
| `auth-account.spec.ts` | Đăng ký → vào `/account`; đăng xuất → đăng nhập lại; user B không xem được đơn user A (`/account/orders/[id]` → **UI 404**); customer vào `/admin` → **UI 404** |

- **Lưu ý assert 404 (Cache Components/streaming):** `notFound()` gọi tại request-time sau khi shell đã stream có thể trả **HTTP 200** kèm UI 404 (Next.js gắn `noindex`) — E2E assert **UI 404** (heading/thông báo "Không tìm thấy…"), **không** assert `response.status() === 404`.
- Helpers: `e2e/helpers/auth.ts` (đăng nhập admin/user bằng env test), `e2e/helpers/orders.ts` (tạo đơn qua UI hoặc service role để chuẩn bị dữ liệu), `e2e/fixtures/` (ảnh mẫu ≤ 5 MB). Dữ liệu test dùng Supabase project test + `supabase/seed.sql`; cleanup bằng service role trong `global-setup`/`afterAll` (chỉ xóa dữ liệu có prefix test, không xóa seed).

## 13. Phân định file ownership theo nhóm task Phase 2–6

> `boss` sẽ chia task chi tiết ở T-103; bảng này là ranh giới để không chồng chéo. Task song song chỉ giao khi tập file rời nhau.

| Nhóm task | `devops` (config/deps) | `backend` | `frontend` |
|---|---|---|---|
| **Phase 2 — Nền tảng & design system** | Dependencies (`@supabase/supabase-js`, `@supabase/ssr`, `zod`, `server-only`, `vitest`, `@playwright/test`); `next.config.ts` (`images.remotePatterns`, `experimental.serverActions.bodySizeLimit: '6mb'`); `.env.example`; `vitest.config.ts`; `playwright.config.ts`; scripts `test`/`test:watch`/`test:e2e`; cài bộ shadcn (mục 9.3) | `supabase/migrations/*` (schema, RLS, trigger, functions, view, storage bucket+policies); `supabase/seed.sql`; `src/lib/supabase/**` (client, server, public, admin, proxy); `src/lib/validators/**`; `src/types/**`; `src/proxy.ts`; `src/server/constants.ts`; `src/server/auth.ts`; `src/server/lib/**`; `tests/unit/**` | `src/app/layout.tsx` (fonts, metadata); `src/app/globals.css` (tokens); `src/app/(shop)/layout.tsx`; `components/shop/site-header.tsx`, `site-footer.tsx`; `src/lib/format/**`; `src/app/not-found.tsx`, `error.tsx`, `global-error.tsx`; xóa/thay `src/app/page.tsx` scaffold; dùng thử shadcn trên trang mẫu |
| **Phase 3 — Storefront** | — | `src/server/queries/public.ts`, `orders.ts`, `account.ts`; `src/server/actions/checkout.ts`, `orders.ts`, `auth.ts`, `profile.ts`; hoàn thiện `src/server/lib/order-access.ts`; unit tests bổ sung; bắt đầu `e2e/` | `src/app/(shop)/**` (home, shop, product, cart, checkout, order, track-order, account); `src/app/(auth)/**`; `components/shop/**` (trừ header/footer đã có), `components/auth/**`, `components/account/**`; `hooks/use-cart.ts`, `use-mounted.ts` |
| **Phase 4 — Admin** | — | `src/server/actions/admin-products.ts`, `admin-catalog.ts`, `admin-orders.ts`, `admin-settings.ts`, `upload.ts`; `src/server/queries/admin.ts`; `src/server/lib/media-url.ts`; unit tests cho phần mới | `src/app/admin/**` (layout + toàn bộ page); `components/admin/**` |
| **Phase 5 — QA/E2E/polish** | Hỗ trợ tooling nếu thiếu (Playwright browser install, script) | `e2e/**` (5 spec mục 12.4 + helpers/fixtures); cập nhật `supabase/seed.sql` dữ liệu demo; `tests/integration/**` (tùy chọn) | Polish responsive/a11y/SEO (`robots.ts`, `sitemap.ts`, metadata), kiểm tra font tiếng Việt, sửa UI theo QA |
| **Phase 6 — Deploy** | `docs/DEPLOYMENT.md` (env, Supabase setup, tạo admin SQL, Vercel, Playwright CI tùy chọn); kiểm tra build production | Hỗ trợ migration/seed chạy trên Supabase production; xác nhận RLS/function | Sửa lỗi UI phát sinh trên production/preview (nếu có) |

- File dùng chung **chỉ `devops` sửa**: `package.json`, lockfile, `next.config.ts`, `tsconfig.json`, config eslint/test, `.env.example`, `.github/**`.
- `src/components/ui/**`: `devops` cài lần đầu; sau đó `frontend` được sửa style nếu cần (không thêm dependency).
- **Mở lại T-313/T-315 (snapshot giỏ hàng — D-030):** `src/types/domain.ts` (`CartLine` thêm `stock?: number; isActive?: boolean`) thuộc **backend** → boss giao backend trước (chỉ 1 file, chờ xong); sau đó **frontend** sửa `src/hooks/use-cart.ts`, `src/components/shop/add-to-cart-form.tsx`, `src/components/shop/cart-view.tsx` (và `cart-line-item.tsx`/`cart-summary.tsx` nếu cần). Không giao backend + frontend song song cho cùng đợt này.
- `src/server/lib/**` do **backend** sở hữu; frontend được **import chỉ đọc** các module client-safe: `pricing.ts`, `order-status.ts`, `order-code.ts`, `mask.ts`, `media-url.ts`, `filter-escape.ts` (xem mục 2). `order-access.ts` + `src/server/auth.ts` + `src/server/queries/**` + `src/server/constants.ts` + `src/lib/supabase/**` là server-only — không import từ client. `safeRedirectPath`/`isSafeInternalPath` nằm trong `src/lib/validators/common.ts` (backend sở hữu, frontend import được).
- Không agent nào `git push`/deploy production khi chưa có user đồng ý; không đọc `.env*`.

## 14. Rủi ro & trade-off

| Rủi ro / trade-off | Mức | Giảm thiểu / ghi chú |
|---|---|---|
| Cache Components: quên `<Suspense>` quanh dữ liệu động/runtime API → lỗi blocking-route khi dev/build | Cao | Theo mục 10: **page** dùng `loading.tsx` hoặc `<Suspense>`; **layout** đọc cookie/header phải **tự bọc `<Suspense>`** (`loading.tsx` cùng segment không bọc layout) — áp dụng cho `admin/layout.tsx` (`AdminGuard`), `account/layout.tsx` (`AccountGuard`); `(shop)/layout.tsx` giữ static shell (link `/account` tĩnh, cart count client). Dev overlay hướng dẫn sửa; không tắt `cacheComponents` |
| Tồn kho hiển thị trên trang cached có thể trễ vài phút | Trung bình | `updateTag('products')` sau `createOrder`/hủy đơn/admin sửa; checkout luôn xác nhận tồn kho thật trong `create_order` (source of truth) |
| Server Action body limit 1 MB mặc định → upload ảnh 5 MB thất bại | Trung bình | `experimental.serverActions.bodySizeLimit: '6mb'` (devops, Phase 2); mỗi request 1 file; validate ≤ 5 MB |
| Sai sót `security definer` (search_path, quyền execute) → lỗ hổng leo thang | Cao | `set search_path = ''` + fully-qualified; `revoke execute from public`; test RLS/RPC ở mục 12.3; function admin luôn kiểm tra `is_admin()` bên trong |
| Service role key lộ ra client | Cao | Chỉ `src/lib/supabase/admin.ts` + `import "server-only"`; không log; không `NEXT_PUBLIC_` |
| Dò mã đơn ở `/track-order` (không rate-limit) | Thấp–TB | Cần đúng cặp mã (≥ 1 triệu tổ hợp/ngày) + SĐT; lỗi chung không lộ thông tin; ghi nhận cải tiến sau |
| `create_order` công khai **không rate-limit**: spam tạo đơn giữ tồn kho ảo, hoặc `mock_online` đánh dấu `paid` mà không có thanh toán thật | Trung bình | Chấp nhận ở MVP (đồ án/học tập, admin hủy đơn để hoàn kho, `mock_online` chỉ là mô phỏng theo D-003/D-013); cải tiến sau: rate-limit theo IP/tài khoản ở tầng server/edge, CAPTCHA, kiểm tra tồn kho tạm giữ hoặc bật cổng thanh toán thật. Không để lộ số lượng tồn kho chính xác quá mức cần thiết (chỉ báo "còn <n>" khi thiếu hàng) |
| `ORDER_ACCESS_SECRET` thiếu/cấu hình sai → không xem được trang xác nhận | Thấp | Ghi rõ `.env.example` + thông báo lỗi cấu hình; fallback: vẫn tra cứu được bằng mã đơn + SĐT |
| Ảnh upload dở dang (không lưu sản phẩm) hoặc Storage remove lỗi sau commit → file mồ côi trong Storage | Thấp | Chấp nhận MVP; dọn định kỳ thủ công nếu cần; không ảnh hưởng tính đúng của product/product_images trong DB. DB upsert nguyên tử qua `admin_upsert_product`, nhưng không thể transaction hóa object Storage (D-024/D-029) |
| Mất kết nối sau khi RPC commit nhưng trước khi action nhận response → outcome mutation không xác định | Thấp | Action trả `INTERNAL`, không báo success; DB không ở trạng thái nửa product/nửa ảnh; cache invalidation có thể không chạy và chờ hết cache lifetime. Không thêm outbox/retry ở MVP (D-029) |
| Xóa sản phẩm/ danh mục/thương hiệu bị chặn bởi FK → lỗi khó hiểu nếu không check trước | Thấp | Action kiểm tra trước (`PRODUCT_IN_USE`, …) + thông báo tiếng Việt; FK `restrict` là lớp chốt |
| Tắt xác nhận email: không xác minh email, quên mật khẩu chưa có | Thấp | Chấp nhận MVP; ghi chú bật lại ở mục 8; không có tính năng reset password trong phạm vi |
| Tìm kiếm không dấu không hỗ trợ (D-018) | Thấp | Tên sản phẩm tiếng Anh; ghi rõ trong PRD/UI; nâng cấp bằng `unaccent` sau |
| `bigint` → JSON number | Thấp | Giá ≤ 999.999.999; tổng đơn thực tế << 9×10¹⁵ (giới hạn an toàn JS); không dùng phép chia/float cho tiền |
| E2E phụ thuộc Supabase cloud (không có local Supabase) | Trung bình | Dùng project test + env test; integration test tùy chọn skip nếu thiếu env; unit test là gate bắt buộc |
| Next.js 16 còn mới, một số API đổi tên (`proxy`, `updateTag`, `preload`, `remotePatterns`) | Trung bình | Đã đối chiếu `node_modules/next/dist/docs/`; worker phải đọc docs trước khi code (AGENTS.md) |

## 15. Đối chiếu PRD → kiến trúc (traceability)

| User story | Route chính | Query / Action | Bảng / RPC | Test |
|---|---|---|---|---|
| US-S01 Home | `/` | `getHomeData`, `getSiteSettings` | `catalog_products`, `categories`, `site_settings` | E2E checkout (bước đầu), unit shop/pricing |
| US-S02 Shop/filter/search/sort | `/shop` | `getShopProducts`, `getCategories`, `getBrands`, `parseShopParams` | `catalog_products` (view), `categories`, `brands` | Unit `shop.test.ts`; E2E |
| US-S03 Product detail | `/product/[slug]` | `getProductBySlug`, `getRelatedProducts` | `products`, `product_images`, `categories`, `brands` | E2E admin-products/checkout; unit product validator |
| US-S04 Cart | `/cart` | `getSiteSettings` (server page, cached) → `computeShippingFee` (client-safe) + `useCart` (localStorage, snapshot `stock`/`isActive` D-030); `previewCheckout` khi sang checkout | `site_settings`, `products` | Unit pricing/checkout; E2E |
| US-S05 Checkout | `/checkout` | `getSiteSettings`, `previewCheckout`, `createOrder` | `create_order` RPC → `orders`, `order_items`, `products.stock`, `site_settings` | Unit pricing/checkout; integration `create_order`; E2E checkout-cod/mock |
| US-S06 Xác nhận đơn | `/order/[code]` | `getOrderForConfirmation` (+ cookie HMAC) | `orders`, `order_items`, `site_settings` | Unit `order-access`; E2E checkout-cod |
| US-S07 Tra cứu guest | `/track-order` | `lookupOrder` | `orders`, `order_items` (service role, che dữ liệu) | Unit `lookupOrderSchema`/mask; E2E |
| US-S08 Auth | `/register`, `/login` (đăng xuất = action `signOut`, không có route `/logout`) | `signUp`, `signIn`, `signOut`; `proxy.ts`; `safeRedirectPath` | `auth.users`, `profiles` (trigger, RLS) | Unit `common.test.ts` (redirect); E2E auth-account |
| US-S09 Account & lịch sử đơn | `/account`, `/account/orders`, `/account/orders/[id]` | `getCurrentUser`, `getMyOrders`, `getMyOrderById`, `updateProfile` | `profiles`, `orders`, `order_items` (RLS own) | E2E auth-account |
| US-A01 Dashboard | `/admin` | `getDashboardStats`, `getRecentOrders` | `admin_dashboard_stats` RPC | E2E (gián tiếp), integration |
| US-A02 Sản phẩm CRUD + ảnh + specs | `/admin/products`, `.../new`, `.../[id]` | `getAdminProducts`, `getAdminProductById`, `upsertProduct`, `setProductActive`, `deleteProduct`, `uploadMedia` | `products`, `product_images`, storage `media` | Unit product/settings; E2E admin-products |
| US-A03 Danh mục | `/admin/categories` | `getAdminCategories`, `upsertCategory`, `deleteCategory`, `uploadMedia` | `categories`, storage `media` | E2E admin-products |
| US-A04 Thương hiệu | `/admin/brands` | `getAdminBrands`, `upsertBrand`, `deleteBrand`, `uploadMedia` | `brands`, storage `media` | E2E admin-products |
| US-A05 Đơn hàng | `/admin/orders`, `.../[id]` | `getAdminOrders`, `getAdminOrderById`, `updateOrderStatus`, `updatePaymentStatus` | `admin_update_order_status`, `admin_update_payment_status` RPC; `orders`, `order_items`, `products.stock` | Unit order-status; E2E checkout-cod/admin-order-cancel |
| US-A06 Cài đặt site | `/admin/settings` | `getAdminSettings`, `updateSiteSettings` | `site_settings` | Unit settings; E2E checkout (hiển thị phí ship/thông tin CK) |

## 16. Câu hỏi mở

**Không có câu hỏi blocking.** Các lựa chọn kỹ thuật đã chốt trong `docs/DECISIONS.md`:

- D-020 (schema/trigger/grants), D-021 (DB functions & idempotency), D-022 (auth: tắt xác nhận email, `proxy.ts`, env key), D-023 (`/order/[code]` + cookie HMAC `${orderCode}.${exp}.${sig}`, `/account/orders/[id]`), D-024 (Storage `media`, upload Server Action + magic bytes, `bodySizeLimit`, `remotePatterns`/`preload`), D-025 (caching Cache Components), D-026 (envelope, phân trang, sort, sanitize tham số, fallback `site_settings`, chặn trên cài đặt), **D-027** (module client-safe trong `src/server/lib/**`, `safeRedirectPath`, Suspense bắt buộc cho layout, `/cart` nhận `site_settings` từ server page), **D-030** (snapshot `stock?`/`isActive?` trong `CartLine`/localStorage, quy tắc "sai kiểu = thiếu", phân loại dòng `/cart` `isInvalid` vs `needsConfirmation`, chữ ký `addItem(item: CartLine)`).

Ghi chú cho boss: nếu user muốn **bật xác nhận email** thay vì tắt, cần bổ sung route `/api/auth/callback` + cấu hình Supabase Redirect URLs + đổi thông báo sau đăng ký (mục 8, D-022) — nên chốt trước Phase 3; mặc định MVP là tắt.
