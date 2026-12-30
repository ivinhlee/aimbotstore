# aimbot — Kiến trúc kỹ thuật

| | |
|---|---|
| **Phiên bản** | 1.2 — MVP + Phase 8 (T-802–806) |
| **Ngày** | 2026-12-28 |
| **Owner** | `architect` → `boss` review/chốt |
| **Trạng thái** | Final — nguồn sự thật cho `backend` / `frontend` / `devops` Phase 2–8 |
| **Tham chiếu** | `docs/PRD.md` v1.2, `docs/DECISIONS.md` D-001 → D-034, `docs/TASKS.md` Phase 8, `AGENTS.md` |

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
| `stock` | integer | not null default 0, `check (stock >= 0)`. Tồn trực tiếp hoặc tổng tổ hợp đang bật (§3.4.1) |
| `option_groups` | jsonb | not null default `[]`, mảng tối đa 2 nhóm theo thứ tự hiển thị (§6.0) |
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

### 3.4.1. `product_variants` (Phase 8)

- `id uuid` PK, `product_id uuid` FK → `products(id) on delete cascade`, `value_ids uuid[]` chứa 1–2 UUID theo thứ tự nhóm, `stock integer >= 0`, `is_active boolean default true`, `image_path text`. Chỉ ảnh được null. Unique trên `(product_id, value_ids)` và `(product_id, id)`.
- `option_groups = []` giữ nguyên cách bán và tồn của sản phẩm thường. Nếu có nhóm, tồn từng tổ hợp là nguồn để kiểm tra khi mua. Danh sách dùng `products.stock` bằng tổng tồn các tổ hợp bật, kể cả khi tổng bằng 0. Giá và giá khuyến mãi luôn lấy từ sản phẩm.
- Khi nhập, tồn từng tổ hợp và tổng đang bán tối đa 99.999. DB chỉ ràng buộc không âm để có thể hoàn đủ hàng khi hủy đơn sau khi admin đã nhập thêm hàng.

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
| `total` | bigint | not null, `check (total = subtotal - discount_amount + shipping_fee)` (Phase 7 — D-034; trước đây là `subtotal + shipping_fee`) |
| `voucher_id` | uuid | nullable, `references vouchers(id) on delete set null` (Phase 7) |
| `voucher_code` | text | nullable, `check (voucher_code is null or voucher_code ~ '^[A-Z0-9]{3,20}$')` (snapshot) |
| `voucher_discount_percent` | integer | nullable, `check (voucher_discount_percent is null or voucher_discount_percent between 1 and 100)` (snapshot) |
| `discount_amount` | bigint | not null default 0, `check (discount_amount >= 0 and discount_amount <= subtotal)` |
| `created_at` / `updated_at` | timestamptz | not null default now() |

- Index:
  - `orders_user_id_created_idx (user_id, created_at desc, id desc) where user_id is not null` — lịch sử tài khoản.
  - `orders_created_idx (created_at desc, id desc)` — admin list + đơn gần đây.
  - `orders_status_created_idx (order_status, created_at desc, id desc)` — lọc trạng thái.
  - `orders_payment_status_idx (payment_status)`.
  - `orders_client_token_key (client_token) where client_token is not null` (unique).
  - `orders_voucher_id_idx (voucher_id)` (Phase 7 — đối soát voucher).
- Coherence voucher (1 CHECK): `(voucher_id is null and voucher_code is null and voucher_discount_percent is null and discount_amount = 0) or (voucher_id is not null and voucher_code is not null and voucher_discount_percent is not null and discount_amount > 0)`.
- Ghi chú: không có CHECK chéo giữa `order_status` và `payment_status` (D-013). Migration Phase 7 additive: drop `orders_total_check` cũ, tạo lại với công thức mới — không sửa migration đã áp dụng.

### 3.7. `order_items`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `order_id` | uuid | not null, `references orders(id) on delete cascade` |
| `product_id` | uuid | not null, `references products(id) on delete restrict` |
| `variant_id` / `variant_label` | uuid / text | Cùng null cho đơn cũ hoặc dòng thường, cùng có giá trị cho dòng biến thể. FK `(product_id, variant_id)` → `product_variants(product_id, id) on delete restrict` |
| `product_name` | text | not null (snapshot) |
| `product_price` | bigint | not null, `check (product_price > 0)` (snapshot giá bán thực tế) |
| `quantity` | integer | not null, `check (quantity between 1 and 99)` |
| `line_total` | bigint | not null, `check (line_total = product_price * quantity)` |

- Index: `order_items_order_id_idx (order_id)`; `order_items_product_id_idx (product_id)` (kiểm tra khi xóa sản phẩm). Có index `order_items_variant_id_idx` cho `variant_id` khác null.

### 3.8. `site_settings`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `key` | text | PK, `check (key ~ '^[a-z][a-z0-9_]*$')` |
| `value` | jsonb | not null |
| `updated_at` | timestamptz | not null default now() (trigger) |

- Key seed: `site_name` (string), `hotline` (string), `contact_email` (string), `bank_name` (string), `bank_account_number` (string), `bank_account_holder` (string), `bank_qr_url` (string | null), `shipping_fee` (number), `free_shipping_threshold` (number), `promo_nav_text` (string, Phase 7 — rỗng = ẩn promo bar), `promo_nav_href` (string, Phase 7).
- Đọc qua `getSiteSettings()` (cache + fallback D-026); app đọc/validate bằng Zod trước khi dùng.

### 3.9. Storage bucket `media`

- Bucket public `media`: `public = true`, `file_size_limit = 5242880` (5 MB), `allowed_mime_types = {image/jpeg,image/png,image/webp}` (tạo trong migration SQL).
- Prefix: `products/`, `categories/`, `brands/`, `banners/` (Phase 7), `editorial/` (Phase 7); tên file `<uuid>.<ext>`.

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
- `getProductBySlug` và `getAdminProductById` đọc thêm `option_groups`, `product_variants`, `product_images`, danh mục và thương hiệu. Chi tiết công khai chỉ trả tổ hợp đang bật, kể cả khi hết hàng. Form admin đọc cả tổ hợp đã tắt.

### 3.11. `home_banners` (Phase 7 — D-033)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `title` | text | not null, `check (char_length(btrim(title)) between 1 and 120)` |
| `subtitle` | text | nullable, `check (subtitle is null or char_length(subtitle) <= 200)` |
| `image_path` | text | not null, `check (char_length(image_path) between 5 and 300 and image_path like 'banners/%')` (storage path bucket `media`) |
| `href` | text | nullable, `check (href is null or char_length(href) between 1 and 500)` — đường dẫn nội bộ `/...` hoặc URL `https://...`; validate chặt ở Zod (`bannerInputSchema` §6.5) |
| `sort_order` | integer | not null default 0, `check (sort_order >= 0)` |
| `is_active` | boolean | not null default true |
| `starts_at` / `ends_at` | timestamptz | nullable (UTC), `check (ends_at is null or starts_at is null or ends_at > starts_at)` |
| `created_at` / `updated_at` | timestamptz | not null default now() (trigger `set_updated_at`) |

- Index: `home_banners_active_idx (sort_order asc, id asc) where is_active`; window lọc trong query (`now()` không index được, dữ liệu MVP nhỏ).

### 3.12. `featured_groups` (Phase 7 — D-033)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | not null, `check (char_length(btrim(name)) between 2 and 80)` |
| `description` | text | nullable, `check (description is null or char_length(description) <= 500)` |
| `sort_order` | integer | not null default 0, `check (sort_order >= 0)` |
| `is_active` | boolean | not null default true |
| `created_at` / `updated_at` | timestamptz | not null default now() (trigger) |

- Không có `slug` — nhóm chỉ hiển thị section trên trang chủ, không có trang riêng ở MVP.
- Index: `featured_groups_active_idx (sort_order asc, id asc) where is_active`.

### 3.13. `featured_group_products` (Phase 7 — D-033)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `group_id` | uuid | not null, `references featured_groups(id) on delete cascade`, một nửa PK |
| `product_id` | uuid | not null, `references products(id) on delete cascade`, một nửa PK |
| `sort_order` | integer | not null default 0, `check (sort_order >= 0)` |
| `created_at` | timestamptz | not null default now() |

- PK `(group_id, product_id)` — một sản phẩm chỉ xuất hiện một lần trong cùng nhóm.
- Index: `featured_group_products_order_idx (group_id, sort_order, product_id)`.
- Giới hạn mềm 12 SP/nhóm áp ở validator (`featuredGroupInputSchema`).

### 3.14. `editorial_posts` (Phase 7 — D-033)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `slug` | text | not null **unique**, check slug regex như `categories` |
| `title` | text | not null, `check (char_length(btrim(title)) between 2 and 120)` |
| `excerpt` | text | nullable, `check (excerpt is null or char_length(excerpt) <= 300)` |
| `body` | text | not null, `check (char_length(body) between 1 and 20000)` — Markdown tối giản; **không** raw HTML |
| `cover_path` | text | nullable, `check (cover_path is null or (char_length(cover_path) between 5 and 300 and cover_path like 'editorial/%'))` |
| `status` | text | not null default `'draft'`, `check (status in ('draft','published'))` |
| `published_at` | timestamptz | nullable, `check (status <> 'published' or published_at is not null)` |
| `created_at` / `updated_at` | timestamptz | not null default now() (trigger) |

- Index: unique `slug`; `editorial_posts_published_idx (published_at desc, id desc) where status = 'published'`.

### 3.15. `vouchers` (Phase 7 — D-034, Accepted 2026-12-26)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `code` | text | not null **unique**, `check (code ~ '^[A-Z0-9]{3,20}$')` — luôn lưu uppercase |
| `discount_percent` | integer | not null, `check (discount_percent between 1 and 100)` |
| `min_subtotal` | bigint | not null default 0, `check (min_subtotal >= 0 and min_subtotal <= 999999999)` |
| `max_discount` | bigint | nullable, `check (max_discount is null or max_discount > 0)` |
| `usage_limit` | integer | nullable, `check (usage_limit is null or usage_limit between 1 and 1000000)` |
| `usage_count` | integer | not null default 0, `check (usage_count >= 0 and (usage_limit is null or usage_count <= usage_limit))` |
| `is_active` | boolean | not null default true |
| `starts_at` / `ends_at` | timestamptz | nullable, `check (ends_at is null or starts_at is null or ends_at > starts_at)` |
| `created_at` / `updated_at` | timestamptz | not null default now() (trigger) |

- Unique `vouchers_code_key` là lớp chốt chống trùng code (race do `FOR UPDATE` xử lý ở §5.8).

### 3.16. `voucher_redemptions` (Phase 7 — D-034)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `voucher_id` | uuid | not null, `references vouchers(id) on delete restrict` (xóa cứng bị chặn khi đã có redemption — quy tắc disable-only D-034) |
| `order_id` | uuid | not null, `references orders(id) on delete cascade`, **unique** (1 đơn — 1 voucher) |
| `user_id` | uuid | nullable, `references profiles(id) on delete set null` |
| `discount_amount` | bigint | not null, `check (discount_amount > 0)` (snapshot số tiền thực giảm) |
| `created_at` | timestamptz | not null default now() |

- Partial unique `voucher_redemptions_voucher_user_key (voucher_id, user_id) where user_id is not null` — mỗi tài khoản tối đa 1 lần/voucher; **guest chỉ chịu `usage_limit` tổng, không giới hạn theo SĐT/email** (D-034 chốt).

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
| | UPDATE (`is_active`), DELETE | authenticated | `public.is_admin()`. Chỉ cấp quyền cập nhật trực tiếp cột hiển thị. Tạo và sửa nội dung qua RPC §5.7 |
| `product_variants` | SELECT | anon, authenticated | Tổ hợp bật và sản phẩm đang hiển thị. Policy bổ sung cho `authenticated` có `public.is_admin()` đọc cả tổ hợp tắt và sản phẩm ẩn |
| | INSERT/UPDATE/DELETE | — | Không cấp quyền ghi trực tiếp cho `anon` hay `authenticated`. Các RPC ở §5.1, §5.2 và §5.7 quản lý tồn và tổ hợp |
| `product_images` | SELECT | anon, authenticated | `exists (select 1 from public.products p where p.id = product_id and (p.is_active = true or public.is_admin()))` |
| | INSERT/UPDATE/DELETE | — | Thu hồi quyền ghi trực tiếp của `authenticated`. Đồng bộ qua RPC §5.7 hoặc xóa theo sản phẩm |
| `orders` | SELECT | authenticated | `user_id = (select auth.uid()) or public.is_admin()` |
| | INSERT/UPDATE/DELETE | — | Không có policy — chỉ qua RPC `create_order`, `admin_update_order_status`, `admin_update_payment_status` (security definer) |
| `order_items` | SELECT | authenticated | `exists (select 1 from public.orders o where o.id = order_id and (o.user_id = (select auth.uid()) or public.is_admin()))` |
| | INSERT/UPDATE/DELETE | — | Không có policy — chỉ ghi trong `create_order` |
| `site_settings` | SELECT | anon, authenticated | `true` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `home_banners` (7) | SELECT | anon, authenticated | `is_active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()) or public.is_admin()` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `featured_groups` (7) | SELECT | anon, authenticated | `is_active = true or public.is_admin()` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `featured_group_products` (7) | SELECT | anon, authenticated | `exists (select 1 from public.featured_groups g where g.id = group_id and (g.is_active = true or public.is_admin()))` |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `editorial_posts` (7) | SELECT | anon, authenticated | `(status = 'published' and published_at is not null and published_at <= now()) or public.is_admin()` — draft không lộ kể cả đoán được slug |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `vouchers` (7) | SELECT | authenticated | `public.is_admin()` — anon không đọc (mã voucher không công khai qua API; khách chỉ nhập mã ở checkout, kiểm tra qua `previewCheckout`/RPC) |
| | INSERT/UPDATE/DELETE | authenticated | `public.is_admin()` |
| `voucher_redemptions` (7) | SELECT | authenticated | `public.is_admin()` — guest/user không đọc; ghi chỉ trong `create_order` (không policy ghi) |
| | INSERT/UPDATE/DELETE | — | Không có policy — chỉ qua RPC `create_order` |

- **`anon` không có quyền đọc `orders`/`order_items`/`vouchers`/`voucher_redemptions`** (tra cứu guest và xác nhận đơn đi qua server action/service role — D-015, D-021, D-023).
- Bảng `catalog_products` là view `security_invoker` — không cần RLS riêng, kế thừa RLS bảng gốc; chỉ `grant select`.
- Grants bổ sung: `profiles` như mục 3.1; các bảng còn lại `revoke insert, update, delete ... from anon`; `revoke all on orders, order_items, voucher_redemptions from anon`.

### 4.3. Storage (`storage.objects`, bucket `media`)

| Policy | Command | Role | Điều kiện |
|---|---|---|---|
| `media_public_read` | SELECT | anon, authenticated | `bucket_id = 'media'` |
| `media_admin_insert` | INSERT | authenticated | `bucket_id = 'media' and public.is_admin()` |
| `media_admin_update` | UPDATE | authenticated | `bucket_id = 'media' and public.is_admin()` (USING + WITH CHECK) |
| `media_admin_delete` | DELETE | authenticated | `bucket_id = 'media' and public.is_admin()` |

- Bucket tạo trong migration: `insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('media','media', true, 5242880, array['image/jpeg','image/png','image/webp'])`.
- Upload/delete thực tế thực hiện trong **Server Action** bằng admin client (service role) sau `requireAdmin()` + validate file ở app (D-024); policy Storage là lớp chặn bổ sung nếu client gọi trực tiếp.
- Phase 7: không policy mới (policy theo `bucket_id`); chỉ thêm prefix sử dụng `banners/`, `editorial/` — `uploadMedia` mở rộng `kind` (§6.6). `getMediaUrl(path)` giữ nguyên.

## 5. DB functions & transaction

Tất cả hàm: `security definer`, `set search_path = ''`, tham chiếu đầy đủ `public.*`, `revoke execute ... from public` rồi grant đúng role. Lỗi nghiệp vụ trả `jsonb` dạng `{ "ok": false, "code": "...", "message": "..." }` (không raise exception cho lỗi dự kiến); lỗi bất ngờ raise → rollback transaction.

### 5.1. `public.create_order(...) → jsonb`

```sql
create_order(
  p_items jsonb,               -- [{product_id, variant_id?, quantity}]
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

1. **Validate đầu vào** (defense in depth): `payment_method` ∈ 3 giá trị; `p_items` là array 1..50 phần tử, mỗi phần tử `product_id` uuid, `variant_id` uuid tùy chọn và `quantity` integer 1..99. Gộp dòng trùng `(product_id, variant_id)` (tổng quantity, nếu > 99 → lỗi); name 2..80, phone regex `^0[35789][0-9]{8}$`, address 5..200, email ≤ 254, note ≤ 500. Lỗi → `{ ok:false, code:'INVALID_INPUT', message }`.
2. **Idempotency**: nếu `p_client_token is not null` và đã có đơn `client_token = p_client_token` với `user_id is not distinct from auth.uid()` → trả `{ ok:true, order_code, order_id, idempotent:true }` (không tạo đơn mới, không trừ kho lần nữa).
3. **Khóa sản phẩm**: `select ... from public.products where id = any(v_ids) order by id for update` (khóa theo thứ tự id để tránh deadlock).
4. **Kiểm tra từng dòng** sau khi khóa. Sản phẩm ẩn hoặc không tồn tại, thiếu biến thể bắt buộc, tổ hợp bị tắt, sai sản phẩm hay gửi biến thể cho sản phẩm thường → `PRODUCT_UNAVAILABLE`. Tồn của đúng lựa chọn dưới số lượng yêu cầu → `OUT_OF_STOCK` kèm `product_name`, `available`, `requested`. Cả hai lỗi trả `product_id`, `variant_id` và `message` trước khi ghi.
5. **Tính tiền**: `v_price := coalesce(sale_price, price)`; `subtotal = Σ v_price * quantity`; đọc `site_settings` theo cách **an toàn kiểu**: với từng key, chỉ nhận khi `jsonb_typeof(value) = 'number'` (ép `(value #>> '{}')::numeric`, clamp `greatest(0, …)::bigint`), mọi trường hợp khác (thiếu key, kiểu khác, parse lỗi) → fallback; bọc block đọc trong `begin ... exception when others then null end` để không bao giờ biến lỗi dữ liệu cấu hình thành `INTERNAL`; fallback `shipping_fee = 30000`, `free_shipping_threshold = 500000`; `shipping_fee := case when threshold > 0 and subtotal >= threshold then 0 else fee end`; `total := subtotal + shipping_fee`.
6. **Trạng thái thanh toán ban đầu**: `mock_online` → `'paid'`; `cod`/`bank_transfer` → `'unpaid'`.
7. **Sinh `order_code` + insert `orders`** (retry ≤ 5): `'AB-' || to_char(now() at time zone 'Asia/Ho_Chi_Minh','YYYYMMDD') || '-' || 4 ký tự` lấy ngẫu nhiên (dùng `random()`) từ `23456789ABCDEFGHJKLMNPQRSTUVWXYZ`. Mỗi lần trong block `begin insert ... exception when unique_violation then`:
   - vi phạm constraint `orders_client_token_key` (đua idempotency) → select đơn theo token; **chỉ trả đơn cũ nếu `user_id is not distinct from auth.uid()`** (cùng chủ thể như bước 2); nếu token đã thuộc user khác → `{ ok:false, code:'TOKEN_CONFLICT', message:'Phiên đặt hàng không hợp lệ, vui lòng tải lại trang và thử lại.' }` (không retry, không tạo đơn);
   - vi phạm `orders_order_code_key` → thử mã khác; quá 5 lần → `{ ok:false, code:'CODE_GEN_FAILED', message }`.
8. **Ghi `order_items` và trừ kho** theo `(product_id, variant_id)` tăng dần. Lưu tên, giá thực bán, số lượng, thành tiền và nếu có, ID cùng nhãn biến thể dựng từ DB theo thứ tự nhóm (ví dụ `Màu: Đen · Switch: Red`). Trừ `product_variants.stock` của tổ hợp đã chọn nếu có và luôn trừ `products.stock` trong cùng giao dịch.
9. Trả `{ ok:true, order_code, order_id }`.

**Ghi chú:** `create_order` là nơi duy nhất ghi `orders`/`order_items`/trừ kho khi đặt hàng; server action không tin bất kỳ giá/phí/tổng nào từ client.

### 5.2. `public.admin_update_order_status(p_order_id uuid, p_new_status text) → jsonb`

- Grant: `authenticated`. Bước 1: nếu `not public.is_admin()` → `{ ok:false, code:'FORBIDDEN', message }`.
- Khóa đơn (`select order_status from public.orders where id = p_order_id for update`); không có → `{ ok:false, code:'NOT_FOUND' }`.
- Kiểm tra `p_new_status` ∈ 5 giá trị (khác → `INVALID_STATUS`) và chuyển tiếp hợp lệ theo ma trận D-012 (`pending→confirmed|cancelled`, `confirmed→shipping|cancelled`, `shipping→delivered`); không hợp lệ (kể cả trùng trạng thái hiện tại) → `{ ok:false, code:'INVALID_TRANSITION', current_status }`.
- Khi hủy, khóa các dòng `products` theo ID tăng dần rồi hoàn số lượng theo `(product_id, variant_id)`. Hoàn cả tổ hợp đã tắt, chỉ tăng `products.stock` cho dòng thường hoặc tổ hợp còn bật. Cập nhật phiên bản sản phẩm cả khi hoàn cho tổ hợp đã tắt. Không hoàn lượt voucher theo D-034.
- `update public.orders set order_status = p_new_status, updated_at = now() where id = p_order_id`; trả `{ ok:true, order_status: p_new_status }`.

### 5.3. `public.admin_update_payment_status(p_order_id uuid, p_payment_status text) → jsonb`

- Grant: `authenticated`. Kiểm tra `is_admin()` → `FORBIDDEN`.
- `p_payment_status` ∉ {`unpaid`,`paid`,`failed`} → `INVALID_STATUS`.
- Update `orders.payment_status`, `updated_at`; không tìm thấy đơn → `NOT_FOUND`; trả `{ ok:true, payment_status }`. Không ràng buộc chéo với `order_status` (D-013).

### 5.4. `public.admin_dashboard_stats() → jsonb`

- Grant: `authenticated`; kiểm tra `is_admin()` → `FORBIDDEN`.
- Trả: `{ total_orders, pending_orders, confirmed_orders, shipping_orders, delivered_orders, cancelled_orders, revenue (Σ total của đơn khác cancelled, bigint → number), total_products, active_products }`. Một câu SQL với scalar subqueries.

### 5.5. Trigger functions

- `public.set_updated_at()` — `before update` trên các bảng có `updated_at` (`profiles`, `categories`, `brands`, `products`, `orders`, `site_settings`, `home_banners`, `featured_groups`, `editorial_posts`, `vouchers` — Phase 7).
- `public.handle_new_user()` — `after insert on auth.users`; `insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name','')) on conflict (id) do nothing;`.

### 5.6. Double-submit / idempotency phía server action

- Client sinh `clientToken = crypto.randomUUID()` **một lần** khi mở form checkout (giữ trong state; giữ nguyên khi retry lỗi mạng; đổi token sau khi đặt thành công hoặc khi giỏ thay đổi đáng kể).
- Nút "Đặt hàng" disable khi pending (`useTransition`/`useActionState`); nếu request bị gửi lặp, `create_order` trả lại đúng đơn cũ nhờ `client_token` (kể cả khi 2 request đến đồng thời — unique constraint xử lý).
- Không lưu idempotency key ở cookie/localStorage lâu dài.

### 5.7. `public.admin_upsert_product(p_product jsonb) → jsonb` (T-404)

- **Mục tiêu** là ghi `products`, `product_images` và `product_variants` trong cùng giao dịch.
- **Tham số:** `p_product` là object JSON camelCase có shape đúng `productInputSchema` (§6.1): `id?`, `expectedUpdatedAt` khi sửa, `name`, `slug`, `description`, `categoryId`, `brandId`, `price`, `salePrice`, `stock`, `specs`, `isFeatured`, `isActive`, `images: [{ storagePath, alt, sortOrder }]`, `optionGroups`, `variants`. UUID sản phẩm mới do DB sinh; action không tự tạo id. Zod vẫn là validate biên bắt buộc; CHECK/FK/UNIQUE ở DB là lớp cuối, không thay Zod.
- **Quyền:** chỉ `authenticated` được `EXECUTE`; function `security definer`, `set search_path = ''`, qualify đầy đủ schema, revoke execute khỏi `public`, `anon`, `service_role`; ngay trong function gọi `public.is_admin()` trước thao tác dữ liệu. Không dùng service-role client để gọi RPC. Action validate input bằng Zod rồi gọi `getCurrentUser()`: null → `UNAUTHENTICATED`, role khác admin → `FORBIDDEN`; RPC tự bảo vệ thêm nên customer gọi trực tiếp vẫn nhận `{ ok:false, code:'FORBIDDEN' }` (anon không có execute grant).
- **Transaction/luồng:** (1) kiểm tra quyền; (2) nếu có `id`, khóa product row `FOR UPDATE`, không tồn tại → `NOT_FOUND`; (3) capture slug cũ và ảnh hiện tại; (4) preflight các điều kiện có thể kiểm tra trước khi ghi (category/brand tồn tại, định dạng/list ảnh hợp lệ, path ảnh không thuộc product khác); lỗi nghiệp vụ ở đây trả trước khi có mutation; (5) insert product mới hoặc update product hiện có từ các field trong input; (6) đồng bộ ảnh theo `storagePath`: update `alt/sort_order` cho path đã thuộc product này, insert path mới, xóa row ảnh không còn trong input. Toàn bộ mutation DB ở trong một transaction. Lỗi unique race/constraint sau khi bắt đầu ghi phải raise hoặc được bắt trong exception sub-block bao trùm toàn bộ mutation để rollback toàn bộ phần ghi trước khi trả lỗi; tuyệt đối không `return {ok:false}` sau một phần mutation mà để phần đó commit. Unique `products_slug_key` → mã `SLUG_TAKEN`; unique `product_images_storage_path_key` (kể cả race sau preflight) → `IMAGE_PATH_IN_USE`; `products_category_id_fkey` / `products_brand_id_fkey` → `CATEGORY_NOT_FOUND` / `BRAND_NOT_FOUND`; constraint khác không được nuốt thành success và phải rollback.
- **Chống ghi đè** khi sửa. `ProductForm` chuyển nguyên chuỗi `ProductAdminForm.updatedAt` từ DB thành `expectedUpdatedAt`. Server chuyển tiếp sang `p_product.expectedUpdatedAt`. RPC so sánh thời điểm này với `products.updated_at` sau `FOR UPDATE` và trước khi ghi. Nếu khác, trả `VALIDATION_ERROR`, yêu cầu tải lại và giữ nguyên dữ liệu. Hàm `admin_upsert_product_unversioned` chỉ dùng nội bộ.
- **Đồng bộ biến thể** sau khi khóa sản phẩm. RPC tính lại tổng tồn từ tổ hợp bật, cập nhật theo UUID và xóa tổ hợp bị bỏ nếu chưa có đơn tham chiếu. Trả `VALIDATION_ERROR` nếu dùng lại ID cho sản phẩm hoặc tập giá trị khác, bỏ tổ hợp đã có đơn (có thể tắt), thiếu dữ liệu biến thể khi sửa sản phẩm đã có nhóm hoặc thêm nhóm khi còn đơn thường `pending`/`confirmed`.
- **Response RPC:** success `{ ok:true, product_id:<uuid>, slug:<slug mới>, previous_slug:<slug cũ|null>, removed_storage_paths:<string[]> }`; khi create, `previous_slug = null`. `removed_storage_paths` là snapshot path ảnh đã bị bỏ trong transaction, chỉ để action dọn object sau commit. Lỗi nghiệp vụ `{ ok:false, code, message }` với `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`, `SLUG_TAKEN`, `IMAGE_PATH_IN_USE`, `CATEGORY_NOT_FOUND`, `BRAND_NOT_FOUND`. Lỗi DB không dự kiến được raise để rollback; action map an toàn thành `INTERNAL` (không lộ SQL/chi tiết DB).
- **Storage nằm ngoài transaction:** sau khi nhận RPC success, action xóa `removed_storage_paths` qua admin Storage client (chỉ prefix `products/`, path đã kiểm tra an toàn). Storage cleanup best-effort; lỗi chỉ log tên lỗi/context, không đảo ngược DB đã commit và không trả lỗi giả rằng save thất bại. Upload file mới trước khi save bị lỗi/hủy có thể thành orphan, chấp nhận ở MVP (D-024). Không xóa object trước commit vì rollback DB khi đó sẽ làm ảnh vẫn được tham chiếu nhưng object mất.
- **Cache:** chỉ sau response RPC success, gọi `updateTag('products')`, `updateTag('brands')`, `updateTag('product:'+slug mới)` và nếu slug đổi thì cả `updateTag('product:'+previous_slug)`. Lỗi validation/RPC không thành công không invalidate cache. Lỗi mạng không xác định được transaction đã commit hay chưa là outcome ambiguous; trả `INTERNAL`, không báo success; lần đọc sau vẫn được làm mới theo cache lifetime nếu không nhận được success để invalidate.
- **Các thao tác khác:** `setProductActive` và `deleteProduct` giữ direct server-client mutation được RLS bảo vệ (admin server check + policy admin). `deleteProduct` vẫn kiểm tra `order_items`, còn FK `products` ← `order_items` `ON DELETE RESTRICT` là chốt race cuối; không cần thêm RPC cho các thao tác này ở MVP. Storage cleanup sau khi xóa DB vẫn best-effort.
- **Migration/worker scope:** backend thêm một migration mới nối tiếp migrations hiện có để định nghĩa RPC, revoke/grant execute; không sửa các migration đã áp dụng. Cập nhật generated DB function type nếu repo quản lý type RPC. Không đổi schema/bảng/index/RLS policy hiện có. Worker chỉ sửa migration mới, action `src/server/actions/admin-products.ts`, types/validators nếu thực sự cần, và integration/unit tests thuộc ownership backend.
- **Acceptance & verify T-404:** create và update ghi đúng product + danh sách ảnh; update giữ image id/path được giữ lại, cập nhật alt/sort, xóa row ảnh bị bỏ, trả đúng paths để cleanup; slug conflict trả `SLUG_TAKEN`; path ảnh trùng/thuộc product khác không làm thay đổi product hoặc ảnh hiện tại; update id không tồn tại trả `NOT_FOUND`; category/brand FK sai map field error; gọi RPC bằng customer/anon bị từ chối và không ghi DB; exception giữa đồng bộ ảnh và trả kết quả rollback mọi thay đổi DB; lỗi xóa Storage sau commit không biến mutation thành fail; tags được cập nhật sau success gồm slug cũ/mới. Chạy `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; integration tests với Supabase test (khi có env) kiểm tra transaction/RLS thật; E2E admin-products kiểm tra tạo/sửa sản phẩm kèm thay/giữ/xóa ảnh và storefront phản ánh thay đổi.

### 5.8. `public.create_order` mở rộng voucher (Phase 7 — D-034, Accepted 2026-12-26)

**Tham số mới** (signature mở rộng của §5.1, không tạo hàm mới):

```sql
create_order(
  p_items jsonb,
  p_customer_name text,
  p_phone text,
  p_email text default null,
  p_shipping_address text,
  p_note text default null,
  p_payment_method text,
  p_client_token uuid default null,
  p_voucher_code text default null   -- MỚI (D-034); null = không dùng voucher
) returns jsonb
```

Grant, `security definer`, `search_path = ''`, định dạng lỗi jsonb — giữ nguyên §5.1.

**Luồng mở rộng (chèn sau bước 4, trước bước tính tiền của §5.1; các bước cũ giữ nguyên thứ tự tương đối):**

1. (Bước 1–4 của §5.1 không đổi: validate input, idempotency `client_token`, khóa products `FOR UPDATE` theo `product_id` tăng dần, kiểm active/stock.)
2. **Tính `v_subtotal`** từ giá DB (`COALESCE(sale_price, price)`) — tách thành biến trước khi áp voucher.
3. **Voucher (chỉ khi `p_voucher_code is not null`)** — normalize `upper(btrim(p_voucher_code))`:
   1. Khóa voucher: `select * from public.vouchers where code = v_code for update`. Không có dòng → `{ ok:false, code:'VOUCHER_NOT_FOUND', message:'Mã giảm giá không tồn tại.' }` (chưa ghi gì — return an toàn).
   2. Kiểm tra lần lượt: `is_active = false` → `VOUCHER_INACTIVE`; ngoài window (`starts_at > now()` hoặc `ends_at <= now()`) → `VOUCHER_EXPIRED`; `v_subtotal < min_subtotal` → `VOUCHER_MIN_SUBTOTAL` (kèm `min_subtotal` trong response); `usage_limit is not null and usage_count >= usage_limit` → `VOUCHER_EXHAUSTED`; nếu `auth.uid() is not null` và tồn tại `voucher_redemptions (voucher_id, user_id = auth.uid())` → `VOUCHER_ALREADY_USED`. Bất kỳ lỗi nào → return (rollback, chưa ghi gì, không tăng `usage_count`).
   3. Tính giảm: `v_discount := least(floor(v_subtotal * discount_percent / 100)::bigint, coalesce(max_discount, v_subtotal), v_subtotal)`.
4. **`shipping_fee`/`total`**: như bước 5 cũ nhưng `total := v_subtotal - v_discount + shipping_fee` (khớp CHECK mới §3.6). `payment_status` ban đầu giữ nguyên.
5. **Insert `orders`** kèm cột mới: có voucher → `voucher_id, voucher_code (snapshot), voucher_discount_percent (snapshot), discount_amount = v_discount`; ngược lại `discount_amount = 0`, 3 cột voucher `null`.
6. **Insert `order_items` + trừ kho**: như bước 8 cũ.
7. **Redemption + lượt dùng** (chỉ khi có voucher, trong cùng transaction): `insert into public.voucher_redemptions (voucher_id, order_id, user_id, discount_amount) values (v_voucher_id, v_order_id, auth.uid(), v_discount)` (guest → `user_id null` — **guest không giới hạn theo SĐT/email, chỉ chịu `usage_limit` tổng**, D-034 chốt); `update public.vouchers set usage_count = usage_count + 1 where id = v_voucher_id` (row đã khóa `FOR UPDATE`; CHECK `usage_count <= usage_limit` là chốt cuối).
8. Trả `{ ok:true, order_code, order_id, discount_amount: v_discount }`.

**Mã lỗi mới:** `VOUCHER_NOT_FOUND`, `VOUCHER_INACTIVE`, `VOUCHER_EXPIRED`, `VOUCHER_MIN_SUBTOTAL`, `VOUCHER_EXHAUSTED`, `VOUCHER_ALREADY_USED` (bổ sung vào `ErrorCode` §6.0).

**Idempotency giữ nguyên:** bước 2 cũ (trả đơn cũ theo `client_token`) chạy **trước** mọi xử lý voucher → retry cùng token không tính lại giảm giá, không tăng `usage_count`. Lỗi voucher xảy ra khi chưa ghi gì → rollback tự nhiên.

**Hủy đơn không hoàn lượt voucher (MVP, D-034 chốt):** `admin_update_order_status(... 'cancelled')` hoàn kho nhưng **không** xóa `voucher_redemptions`, **không** giảm `usage_count`.

### 5.9. `public.admin_upsert_featured_group(p_group jsonb) → jsonb` (Phase 7)

- Pattern §5.7: `security definer`, `search_path = ''`, chỉ grant `EXECUTE` cho `authenticated`, kiểm `is_admin()` bên trong.
- Input: shape `featuredGroupInputSchema` (§6.5): `id?`, `name`, `description?`, `sortOrder`, `isActive`, `products: [{ productId, sortOrder }]` (≤ 12).
- Luồng: khóa group `FOR UPDATE` (có `id`); preflight: mọi `productId` tồn tại + active; insert/update group; đồng bộ `featured_group_products` theo `productId` (insert mới / xóa bị bỏ / update `sort_order`) trong 1 transaction; raise → rollback toàn bộ.
- Response: `{ ok:true, group_id }`; lỗi: `FORBIDDEN`, `NOT_FOUND`, `PRODUCT_NOT_FOUND` (productId sai → kèm productId), `INTERNAL`.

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
      details?: { productId?: string; variantId?: string; productName?: string; available?: number; requested?: number };
    };
```

- Server action **không throw** cho lỗi dự kiến; luôn trả `ActionResult` (lỗi bất ngờ → `{ ok:false, code:'INTERNAL', error:'Đã có lỗi xảy ra, vui lòng thử lại.' }`, log chi tiết ở server, không log secret).
- `ErrorCode`: `VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `SLUG_TAKEN`, `OUT_OF_STOCK`, `PRODUCT_UNAVAILABLE`, `PRODUCT_IN_USE`, `CATEGORY_IN_USE`, `BRAND_IN_USE`, `INVALID_TRANSITION`, `INVALID_STATUS`, `CODE_GEN_FAILED`, `TOKEN_CONFLICT`, `INVALID_CREDENTIALS`, `EMAIL_TAKEN`, `FILE_TOO_LARGE`, `UNSUPPORTED_FILE_TYPE`, `VOUCHER_NOT_FOUND`, `VOUCHER_INACTIVE`, `VOUCHER_EXPIRED`, `VOUCHER_MIN_SUBTOTAL`, `VOUCHER_EXHAUSTED`, `VOUCHER_ALREADY_USED`, `VOUCHER_IN_USE`, `CODE_TAKEN`, `PRODUCT_NOT_FOUND`, `INTERNAL`.
- Query functions (Server Components) trả dữ liệu đã map sẵn (kèm `imageUrl`, nhãn không cần — nhãn map ở frontend) hoặc `null` khi không tìm thấy; lỗi DB → throw để `error.tsx` bắt.
- **Kiểu domain dùng chung (`src/types/domain.ts`, backend sở hữu — frontend import chỉ đọc):**

| Type | Trường |
|---|---|
| `OrderStatus` / `PaymentStatus` / `PaymentMethod` | union `'pending' \| 'confirmed' \| 'shipping' \| 'delivered' \| 'cancelled'` / `'unpaid' \| 'paid' \| 'failed'` / `'cod' \| 'bank_transfer' \| 'mock_online'` |
| `AuthUser` | `{ id: string; email: string; fullName: string; phone: string \| null; role: 'customer' \| 'admin' }` |
| `CategoryItem` | `{ id: string; name: string; slug: string; description: string \| null; imageUrl: string \| null; sortOrder: number }` |
| `BrandItem` | `{ id: string; name: string; slug: string; logoUrl: string \| null }` |
| `SiteSettings` | `{ siteName: string; hotline: string; contactEmail: string; bankName: string; bankAccountNumber: string; bankAccountHolder: string; bankQrUrl: string \| null; shippingFee: number; freeShippingThreshold: number; promoNavText: string; promoNavHref: string \| null }` (2 trường cuối Phase 7 — rỗng/null → ẩn promo bar) |
| `ProductCard` | `{ id: string; name: string; slug: string; price: number; salePrice: number \| null; effectivePrice: number; stock: number; imageUrl: string \| null; imageAlt: string; brandName: string \| null }` |
| `ProductOptionGroup` | `{ name: string; values: { id: string; name: string; imagePath: string \| null }[] }` |
| `ProductVariant` | `{ id: string; valueIds: string[]; stock: number; isActive: boolean; imagePath: string \| null }` |
| `ProductDetail` | `{ id: string; name: string; slug: string; description: string \| null; price: number; salePrice: number \| null; effectivePrice: number; stock: number; specs: Record<string, string>; isFeatured: boolean; category: { name: string; slug: string }; brand: { name: string; slug: string } \| null; optionGroups: ProductOptionGroup[]; variants: ProductVariant[]; images: { id: string; storagePath: string; url: string; alt: string; sortOrder: number }[]; createdAt: string }` |
| `ShopParams` | `{ q: string; category: string \| null; brand: string \| null; min: number \| null; max: number \| null; sort: 'newest' \| 'price_asc' \| 'price_desc' \| 'featured'; page: number }` |
| `CartLine` | `{ productId: string; variantId?: string \| null; variantLabel?: string \| null; slug: string; name: string; imageUrl: string \| null; unitPrice: number; quantity: number; stock?: number; isActive?: boolean }` (snapshot localStorage — giá/tồn kho chỉ tham khảo, D-030; giá trị sai kiểu = thiếu `undefined`) |
| `CheckoutLine` | `{ productId: string; variantId?: string \| null; variantLabel?: string \| null; name: string; slug: string; imageUrl: string \| null; unitPrice: number; quantity: number; lineTotal: number; stock: number; status: 'ok' \| 'out_of_stock' \| 'insufficient_stock' \| 'inactive' \| 'not_found'; available: number }` |
| `CheckoutSummary` | `{ lines: CheckoutLine[]; subtotal: number; shippingFee: number; freeShippingThreshold: number; discountAmount: number; voucher: { code: string; discountPercent: number } \| null; total: number; hasInvalidLines: boolean }` (Phase 7 — `discountAmount`/`voucher` thêm theo D-034; `subtotal`/`total` chỉ tính dòng `ok`; `total = subtotal - discountAmount + shippingFee`) |
| `OrderItemSnapshot` | `{ id: string; productId: string; variantId?: string \| null; variantLabel?: string \| null; productName: string; productPrice: number; quantity: number; lineTotal: number }` |
| `OrderSummary` | `{ id: string; orderCode: string; orderStatus: OrderStatus; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus; total: number; itemCount: number; createdAt: string }` |
| `OrderDetail` | `{ id: string; orderCode: string; userId: string \| null; orderStatus: OrderStatus; paymentStatus: PaymentStatus; paymentMethod: PaymentMethod; customerName: string; phone: string; email: string \| null; shippingAddress: string; note: string \| null; subtotal: number; discountAmount: number; voucherCode: string \| null; voucherDiscountPercent: number \| null; shippingFee: number; total: number; items: OrderItemSnapshot[]; createdAt: string; updatedAt: string }` (Phase 7 — voucher snapshot luôn giữ dù voucher bị xóa/disable) |
| `PublicOrder` | như `OrderDetail` nhưng **bỏ** `id`, `userId`, `note`, `updatedAt`, `phone`, `email`; thay bằng `phoneMasked: string`, `emailMasked: string \| null` (D-015); giữ voucher snapshot |
| `AdminProductRow` | `{ id: string; name: string; slug: string; primaryImageUrl: string \| null; price: number; salePrice: number \| null; stock: number; categoryId: string; categoryName: string; isActive: boolean; isFeatured: boolean; updatedAt: string }` |
| `AdminOrderRow` | `{ id: string; orderCode: string; createdAt: string; customerName: string; phone: string; total: number; orderStatus: OrderStatus; paymentStatus: PaymentStatus; paymentMethod: PaymentMethod }` |
| `ProductAdminForm` | `{ id: string; updatedAt: string; name: string; slug: string; description: string \| null; categoryId: string; brandId: string \| null; price: number; salePrice: number \| null; stock: number; specs: Record<string, string>; isFeatured: boolean; isActive: boolean; optionGroups: ProductOptionGroup[]; variants: ProductVariant[]; images: { id: string; storagePath: string; url: string; alt: string; sortOrder: number }[] }` |
| `AdminCategoryItem` / `AdminBrandItem` | `CategoryItem & { productCount: number }` / `BrandItem & { productCount: number }` |
| `DashboardStats` | `{ totalOrders: number; pendingOrders: number; confirmedOrders: number; shippingOrders: number; deliveredOrders: number; cancelledOrders: number; revenue: number; totalProducts: number; activeProducts: number }` |
| `BannerItem` (7) | `{ id, title, subtitle: string \| null, imageUrl, href: string \| null, sortOrder }` |
| `FeaturedGroupCard` (7) | `{ id, name, description: string \| null, products: ProductCard[] }` |
| `EditorialCard` (7) | `{ slug, title, excerpt: string \| null, coverUrl: string \| null, publishedAt: string }` |
| `EditorialPost` (7) | `EditorialCard & { body: string }` |
| `VoucherAdminRow` (7) | `{ id, code, discountPercent, minSubtotal, maxDiscount: number \| null, usageLimit: number \| null, usageCount, isActive, startsAt: string \| null, endsAt: string \| null, redemptionCount, updatedAt }` |

- **View-model hiển thị đơn (frontend):** `OrderDetail` (xác nhận đơn, account), `PublicOrder` (tra cứu guest), `OrderSummary` (danh sách) khác shape nhau — component `components/shop/order-summary.tsx` nhận prop đã chuẩn hóa `OrderView` (định nghĩa trong `src/lib/format/order-view.ts`, frontend): `{ orderCode, orderStatus, paymentMethod, paymentStatus, items, subtotal, discountAmount, voucherCode, voucherDiscountPercent, shippingFee, total, createdAt, customerName, shippingAddress, phoneDisplay, emailDisplay: string | null, note?: string | null }` (3 trường voucher/discount thêm Phase 7); hàm map `toOrderView(order: OrderDetail | PublicOrder)` điền `phoneDisplay = phone ?? phoneMasked`, `emailDisplay = email ?? emailMasked`, `note` chỉ có với `OrderDetail`; `note`/thông tin nhạy cảm không bao giờ truyền cho `PublicOrder`.

### 6.1. Validators (`src/lib/validators/**`, Zod — dùng chung client + server, server quyết định)

| File | Export | Quy tắc (đối chiếu PRD 5.11) |
|---|---|---|
| `common.ts` | `normalizePhone(input: string): string` | trim; bỏ khoảng trắng, `.`, `-`, `(`, `)`; `+84` → `0`; trả chuỗi đã chuẩn hóa |
| | `phoneSchema` | `z.preprocess(normalizePhone)` → regex `^0[35789]\d{8}$`; thông báo "Số điện thoại không hợp lệ" |
| | `fullNameSchema` | trim; 2–80; không chỉ khoảng trắng; regex `^[\p{L}\p{M} .'-]+$/u` |
| | `emailSchema` | trim + lowercase; email hợp lệ; ≤ 254 |
| | `slugSchema` / `slugify(text)` | `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 2–120; `slugify` bỏ dấu tiếng Việt → `a-z0-9-` |
| | `orderCodeSchema` | trim + uppercase; `^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$` |
| | `uuidSchema`, `pageSchema` | uuid; page int ≥ 1 (default 1) |
| | `updateProfileSchema` | `{ fullName: fullNameSchema, phone: optional phone — chuỗi rỗng → null }` |
| | `isSafeInternalPath(path: string): boolean` | Chỉ `true` khi: bắt đầu bằng `/`; **không** bắt đầu bằng `//` hoặc `/\`; không chứa `\`; không chứa ký tự điều khiển; và `new URL(path, 'https://internal.invalid').origin === 'https://internal.invalid'` (bọc try/catch). Dùng chung server |
| | `safeRedirectPath(next: unknown, fallback = '/account'): string` | `typeof next === 'string'` và `isSafeInternalPath(next)` → `next`; ngược lại → `fallback` |
| `auth.ts` | `registerSchema` | `{ fullName, email, password: 8–72, confirmPassword }` + refine khớp; **không có SĐT** |
| | `loginSchema` | `{ email, password: min 1, next?: string }` |
| `shop.ts` | `parseShopParams(raw)` → `ShopParams` | sanitize theo D-026 |
| `checkout.ts` | `cartItemSchema` | Strict `{ productId: uuid, variantId?: uuid \| null, quantity: int 1..99 }`. UUID về chữ thường |
| | `cartItemsSchema` | 1–50 dòng, gộp trùng `(productId, variantId ?? null)` với tổng mỗi lựa chọn ≤ 99 |
| | `checkoutSchema` | `{ customerName, phone, email?, shippingAddress, note?, paymentMethod, clientToken: uuid, items, voucherCode?: voucherCodeSchema (Phase 7 — rỗng/undefined → null; **không** nhận giá/phí/tổng/percent nào từ client) }` |
| | `lookupOrderSchema` | `{ orderCode, phone }` |
| `product.ts` | `specsSchema`, `productImageInputSchema`, `productInputSchema`, `adminProductFiltersSchema` | như trước (specs 1–30 cặp; ảnh ≤ 8; filters q/categoryId/status/page) |
| | `productOptionGroupsSchema`, `productInputSchema` | Bỏ cả `optionGroups` và `variants` cho dữ liệu thường cũ hoặc gửi cả hai mảng cùng rỗng/cùng có phần tử. Tối đa 2 nhóm, mỗi nhóm 1–10 giá trị. Tên trim 1–50, tên nhóm và tên giá trị trong mỗi nhóm duy nhất khi bỏ phân biệt hoa thường. UUID giá trị duy nhất trong sản phẩm |
| | `productInputSchema` | ≤ 100 tổ hợp, UUID và `valueIds` không trùng. Mỗi tổ hợp có đúng một UUID thuộc từng nhóm theo thứ tự. Kiểm giới hạn tồn §3.4.1 và `imagePath` null hoặc thuộc `images[].storagePath` cho cả giá trị và tổ hợp |
| | `productInputSchema` | Form sửa gửi `expectedUpdatedAt` là chuỗi thời gian ISO 8601 có múi giờ, giữ nguyên độ chính xác từ DB. Form tạo bỏ trường này |
| `category.ts` | `categoryInputSchema` | `{ id?, name, slug, description?, imagePath?, sortOrder }` |
| `brand.ts` | `brandInputSchema` | `{ id?, name, slug, logoPath? }` |
| `order.ts` | `orderStatusSchema`, `paymentStatusSchema`, `paymentMethodSchema`, `updateOrderStatusSchema`, `updatePaymentStatusSchema`, `adminOrderFiltersSchema` | như trước |
| `settings.ts` | `siteSettingsSchema` | 9 trường cũ + **Phase 7:** `promoNavText: optional string trim ≤ 80 (rỗng → '')`, `promoNavHref: optional — rỗng → null; nếu có: `isSafeInternalPath` **hoặc** URL `https?://` ≤ 500` |
| `voucher.ts` (7) | `voucherCodeSchema` | trim + uppercase; `^[A-Z0-9]{3,20}$`; thông báo "Mã giảm giá không hợp lệ" |
| | `voucherAdminSchema` | `{ id?: uuid, code: voucherCodeSchema, discountPercent: int 1..100, minSubtotal: int 0..999_999_999 (default 0), maxDiscount: int nullable > 0 (rỗng → null), usageLimit: int nullable 1..1_000_000 (rỗng → null), isActive: boolean, startsAt/endsAt: datetime nullable, refine endsAt > startsAt khi cả hai có }`. **Khóa trường tài chính khi đã có redemption (D-034 chốt)** áp ở action `upsertVoucher`: có redemption → chỉ nhận `isActive`, `startsAt`, `endsAt`, và `usageLimit` **tăng** (≥ `usage_count`); `code`/`discountPercent`/`minSubtotal`/`maxDiscount` phải bằng giá trị cũ (khác → `VALIDATION_ERROR` message rõ) |
| `content.ts` (7) | `bannerInputSchema` | `{ id?: uuid, title: trim 1–120, subtitle: optional trim ≤ 200 (rỗng → null), imagePath: string ≤ 300 startsWith 'banners/', href: optional — `isSafeInternalPath` **hoặc** URL `https?://` ≤ 500 (rỗng → null), sortOrder: int ≥ 0, isActive: boolean, startsAt/endsAt datetime nullable + refine endsAt > startsAt }` |
| | `featuredGroupInputSchema` | `{ id?: uuid, name: trim 2–80, description: optional trim ≤ 500 (rỗng → null), sortOrder: int ≥ 0, isActive: boolean, products: array ≤ 12 của { productId: uuid, sortOrder: int ≥ 0 }, refine productId không trùng }` |
| | `editorialPostInputSchema` | `{ id?: uuid, slug: slugSchema, title: trim 2–120, excerpt: optional trim ≤ 300 (rỗng → null), body: trim 1..20000 (Markdown tối giản; **reject raw HTML** — match `/<\/?[a-z][^>]*>/i` → lỗi), coverPath: optional ≤ 300 startsWith 'editorial/', status: enum('draft','published'), publishedAt: datetime nullable }` |

Ghi chú:
- Form admin dùng các `*InputSchema`/`voucherAdminSchema`/`siteSettingsSchema` validate client + server; `slugify` chỉ gợi ý slug.
- `q` trước khi truy vấn escape bằng `src/server/lib/filter-escape.ts` (`escapeIlike`, `escapePostgrestOrValue`, `sanitizeSearchQuery`).

### 6.2. Server Actions (`src/server/actions/**`, mỗi file `'use server'`)

**Quy tắc chung:** validate Zod → (nếu cần) `getCurrentUser()` + kiểm tra quyền ở server → thao tác DB → `updateTag(...)` nếu ảnh hưởng dữ liệu cached → trả `ActionResult`. **Không** dùng `requireUser()`/`requireAdmin()` trong action (trả `UNAUTHENTICATED`/`FORBIDDEN`, không redirect). Quyền `user` = phải đăng nhập; `admin` = đăng nhập + `role === 'admin'`.

#### Auth — `actions/auth.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `signUp(input)` | `registerSchema` | công khai | `{ ok:true, data:{ redirectTo:'/account' } }`; `fieldErrors`; `EMAIL_TAKEN` | `signUp` với `data.full_name`; xác nhận email tắt → session ngay |
| `signIn(input)` | `loginSchema` | công khai | `{ ok:true, data:{ redirectTo } }`; `INVALID_CREDENTIALS` | `redirectTo = safeRedirectPath(input.next, '/account')` |
| `signOut()` | — | cần user | `{ ok:true, data:null }` | client `router.push('/')` + `refresh()` |

#### Profile — `actions/profile.ts`

| Action | Input | Quyền | Output / Lỗi |
|---|---|---|---|
| `updateProfile(input)` | `updateProfileSchema` | user | `{ ok:true, data:null }`; `fieldErrors` — column grant chỉ `full_name, phone` |

#### Checkout & đơn — `actions/checkout.ts`, `actions/orders.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `previewCheckout(items, voucherCode?)` | `cartItemsSchema` + `voucherCode?` (7) | công khai | `{ ok:true, data: CheckoutSummary }` (gồm `discountAmount`, `voucher` Phase 7); lỗi voucher → `ActionResult` fail với `code` `VOUCHER_*` tương ứng (preview là tham khảo) | Đọc lại sản phẩm, tổ hợp, nhãn, giá và ảnh từ DB. Lựa chọn sai hoặc đã tắt → `inactive`, hết hoặc thiếu tồn → `out_of_stock` hoặc `insufficient_stock`. Chỉ tính dòng `ok`. Đọc voucher từ DB, voucher hợp lệ (active + window + min_subtotal) → `discountAmount = min(floor(subtotal*pct/100), maxDiscount ?? subtotal, subtotal)`; **không** kiểm `usage_limit`/redemption chặt ở preview (D-034); dùng `computeShippingFee` + `getSiteSettings()`; `total = subtotal - discountAmount + shippingFee` |
| `createOrder(input)` | `checkoutSchema` (có `voucherCode`) | công khai | `{ ok:true, data:{ orderCode, discountAmount } }`; `OUT_OF_STOCK`, `PRODUCT_UNAVAILABLE`, `CODE_GEN_FAILED`, `TOKEN_CONFLICT`, `VALIDATION_ERROR`, `VOUCHER_*` (6 mã mới) | Gọi RPC `create_order` (p_voucher_code); mock online chỉ gọi khi chọn "Thành công"; thành công → cookie `ab_order_access` + `updateTag('products')` + nếu có voucher `updateTag('vouchers')` |
| `lookupOrder(input)` | `lookupOrderSchema` | công khai | `{ ok:true, data: PublicOrder }`; `NOT_FOUND` | Admin client; map PublicOrder gồm voucher snapshot; che SĐT/email (D-015) |

#### Upload — `actions/upload.ts`

| Action | Input (FormData) | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `uploadMedia(formData)` | `file: File`, `kind: 'products' \| 'categories' \| 'brands' \| 'banners' \| 'editorial'` (7) | admin | `{ ok:true, data:{ storagePath, url } }`; `UNSUPPORTED_FILE_TYPE`, `FILE_TOO_LARGE` | Validate ≤ 5 MB, MIME + đuôi + magic bytes; path `${kind}/${randomUUID()}.${ext}` |

#### Admin sản phẩm/danh mục/thương hiệu — `actions/admin-products.ts`, `actions/admin-catalog.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `upsertProduct(input)` | `productInputSchema` | admin | `{ ok:true, data:{ id, slug } }`; `VALIDATION_ERROR`, `FORBIDDEN`, `SLUG_TAKEN`, `NOT_FOUND`, `INTERNAL` | Gọi RPC `admin_upsert_product`; cleanup Storage sau commit (best-effort); `updateTag('products')`, `updateTag('brands')`, `updateTag('product:'+slug)` (slug cũ nếu đổi) |
| `setProductActive(id, isActive)` | `{ id, isActive }` | admin | `{ ok:true, data:null }`; `NOT_FOUND` | `updateTag('products')`, `updateTag('brands')` |
| `deleteProduct(id)` | `{ id }` | admin | `{ ok:true, data:null }`; `PRODUCT_IN_USE`, `NOT_FOUND` | Kiểm `order_items` trước; xóa ảnh Storage; `updateTag('products')`, `updateTag('brands')`, slug cũ |
| `upsertCategory(input)` / `deleteCategory(id)` | `categoryInputSchema` / `{ id }` | admin | `SLUG_TAKEN`, `NOT_FOUND` / `CATEGORY_IN_USE`, `NOT_FOUND` | Xóa ảnh cũ khi thay/bỏ/xóa; `updateTag('categories')`, `updateTag('products')` |
| `upsertBrand(input)` / `deleteBrand(id)` | `brandInputSchema` / `{ id }` | admin | `SLUG_TAKEN`, `NOT_FOUND` / `BRAND_IN_USE`, `NOT_FOUND` | Xóa logo cũ; `updateTag('brands')`, `updateTag('products')` |

#### Admin nội dung trang chủ — `actions/admin-content.ts` (mới, Phase 7)

| Action | Input | Quyền | Output / Lỗi | Invalidation |
|---|---|---|---|---|
| `upsertBanner(input)` | `bannerInputSchema` | admin | `{ ok:true, data:{ id } }`; `VALIDATION_ERROR`, `NOT_FOUND` | `updateTag('banners')` |
| `deleteBanner(id)` | `{ id: uuid }` | admin | `{ ok:true, data:null }`; `NOT_FOUND` | `updateTag('banners')`; xóa object Storage `banners/...` sau commit (best-effort) |
| `upsertFeaturedGroup(input)` | `featuredGroupInputSchema` | admin | `{ ok:true, data:{ id } }`; `NOT_FOUND`, `VALIDATION_ERROR` (productId không tồn tại/inactive → fieldErrors `products`) | Gọi RPC `admin_upsert_featured_group` (§5.9); `updateTag('featured')`, `updateTag('products')` |
| `deleteFeaturedGroup(id)` | `{ id: uuid }` | admin | `{ ok:true, data:null }`; `NOT_FOUND` | Cascade; `updateTag('featured')`, `updateTag('products')` |
| `upsertEditorialPost(input)` | `editorialPostInputSchema` | admin | `{ ok:true, data:{ id, slug } }`; `SLUG_TAKEN`, `NOT_FOUND`, `VALIDATION_ERROR` | `draft` → `published` lần đầu: set `published_at = now()` nếu chưa có; `updateTag('editorial')`, `updateTag('editorial:'+slug)` (slug cũ nếu đổi) |
| `deleteEditorialPost(id)` | `{ id: uuid }` | admin | `{ ok:true, data:null }`; `NOT_FOUND` | `updateTag('editorial')`, `updateTag('editorial:'+slug cũ)`; xóa cover Storage best-effort |

#### Admin voucher — `actions/admin-vouchers.ts` (mới, Phase 7 — D-034 chốt)

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `upsertVoucher(input)` | `voucherAdminSchema` | admin | `{ ok:true, data:{ id } }`; `VALIDATION_ERROR`, `NOT_FOUND`, `CODE_TAKEN` | Đếm `voucher_redemptions` trước update; **có redemption → khóa trường tài chính** (`code`, `discountPercent`, `minSubtotal`, `maxDiscount` phải bằng cũ; chỉ cho `isActive`, `startsAt`, `endsAt`, `usageLimit` tăng ≥ `usage_count`) — disable-only, không xóa cứng được |
| `setVoucherActive(id, isActive)` | `{ id: uuid, isActive: boolean }` | admin | `{ ok:true, data:null }`; `NOT_FOUND` | Bật/tắt nhanh; `updateTag('vouchers')` |
| `deleteVoucher(id)` | `{ id: uuid }` | admin | `{ ok:true, data:null }`; `VOUCHER_IN_USE` ("Voucher đã có lượt sử dụng, chỉ có thể tắt.") | Chỉ xóa khi chưa có redemption (FK restrict là chốt); `updateTag('vouchers')` |

#### Admin đơn hàng — `actions/admin-orders.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `updateOrderStatus(input)` | `updateOrderStatusSchema` | admin | `{ ok:true, data:{ orderStatus } }`; `INVALID_TRANSITION`, `NOT_FOUND` | RPC; `cancelled` → `updateTag('products')` (hoàn kho; **không hoàn lượt voucher** — D-034) |
| `updatePaymentStatus(input)` | `updatePaymentStatusSchema` | admin | `{ ok:true, data:{ paymentStatus } }; `NOT_FOUND` | RPC |

#### Admin cài đặt — `actions/admin-settings.ts`

| Action | Input | Quyền | Output / Lỗi | Ghi chú |
|---|---|---|---|---|
| `updateSiteSettings(input)` | `siteSettingsSchema` | admin | `{ ok:true, data:null }`; `fieldErrors` | Upsert 11 key (gồm `promo_nav_text`, `promo_nav_href` Phase 7); `updateTag('site-settings')` |

### 6.3. Queries (`src/server/queries/**`)

**Helper server (`src/server/auth.ts`):**
- `getCurrentUser(): Promise<AuthUser | null>` — `auth.getClaims()` → đọc `profiles`; thiếu profile → null.
- `requireUser(): Promise<AuthUser>` — null → `redirect('/login?next=/account')`.
- `requireAdmin(): Promise<AuthUser>` — null → `redirect('/login?next=/admin')`; role ≠ admin → `notFound()`. Trong action dùng `getCurrentUser()` + check role.

**Helper thuần (`src/server/lib/**`):** `pricing.ts` (client-safe: `effectivePrice`, `computeShippingFee`, `DEFAULT_SITE_SETTINGS` — bổ sung `promoNavText: ''`, `promoNavHref: null`), `order-status.ts`, `order-code.ts`, `order-access.ts` (server-only, cookie HMAC `${orderCode}.${exp}.${sig}`, exp giây, 24h), `mask.ts`, `media-url.ts`, `filter-escape.ts` — chi tiết như trước (D-027).

**Public cached queries — `queries/public.ts`** (anon client, mỗi hàm `"use cache"` + `cacheLife` + `cacheTag`; map sẵn `imageUrl`):

| Hàm | Trả về | Cache |
|---|---|---|
| `getSiteSettings()` | `SiteSettings` (merge fallback, gồm 2 key promo Phase 7) | tag `site-settings`, `cacheLife('hours')` |
| `getCategories()` | `CategoryItem[]` — order `sort_order, name` | tag `categories`, `minutes` |
| `getBrands()` | `BrandItem[]` — chỉ brand có ≥ 1 SP active | tag `brands`, `minutes` |
| `getHomeData()` | `{ featured: ProductCard[] (8), newest: ProductCard[] (8), categories }` | tags `products`, `categories`, `minutes` |
| `getShopProducts(params)` | `{ items, total, page, pageSize: 12, totalPages }` từ `catalog_products` | tag `products`, `minutes` |
| `getProductBySlug(slug)` | `ProductDetail \| null` | tags `products`, `product:<slug>`, `minutes` |
| `getRelatedProducts(categoryId, excludeId, limit=4)` | `ProductCard[]` | tag `products`, `minutes` |
| `getActiveBanners()` (7) | `BannerItem[]` — active + trong window, order `sort_order, id` | tag `banners`, `minutes` |
| `getFeaturedGroups()` (7) | `{ groups: FeaturedGroupCard[], fallback: ProductCard[] }` — group active + SP active order `featured_group_products.sort_order, product_id`; không có group → `groups = []`, `fallback = is_featured top 8` (D-033) | tags `featured`, `products`, `minutes` |
| `getPublishedEditorialPosts(limit = 3)` (7) | `EditorialCard[]` — published + `published_at <= now()`, order `published_at desc, id desc` | tag `editorial`, `minutes` |
| `getEditorialPost(slug)` (7) | `EditorialPost \| null` — chỉ published (RLS ẩn draft) | tags `editorial`, `editorial:<slug>`, `minutes` |

**Order/Account queries:**

| Hàm (file) | Quyền | Trả về |
|---|---|---|
| `getOrderForConfirmation(code)` (`queries/orders.ts`) | có điều kiện (D-023): cookie HMAC hoặc owner qua RLS | `OrderDetail \| null` (gồm voucher snapshot) |
| `getMyOrders(page)` (`queries/account.ts`) | `requireUser()` + RLS own | `{ items: OrderSummary[], total, page, pageSize: 20, totalPages }` |
| `getMyOrderById(id)` (`queries/account.ts`) | `requireUser()` + RLS own | `OrderDetail \| null` |

**Admin queries — `queries/admin.ts`** (`requireAdmin()` pattern; `count: 'exact'` cho phân trang):

| Hàm | Trả về |
|---|---|
| `getDashboardStats()` | `DashboardStats` (RPC) |
| `getRecentOrders(limit=8)` | `OrderSummary[]` |
| `getAdminProducts(filters)` | `{ items: AdminProductRow[], total, page, pageSize: 20, totalPages }` |
| `getAdminProductById(id)` | `ProductAdminForm \| null` |
| `getAdminCategories()` / `getAdminBrands()` | `AdminCategoryItem[]` / `AdminBrandItem[]` |
| `getAdminOrders(filters)` / `getAdminOrderById(id)` | `{ items: AdminOrderRow[], ... }` / `OrderDetail \| null` |
| `getAdminSettings()` | `SiteSettings` |
| `getAdminBanners()` (7) | `BannerItem & { isActive, startsAt, endsAt, imagePath }[]` — tất cả |
| `getAdminFeaturedGroups()` (7) | `{ id, name, description, sortOrder, isActive, products: { productId, name, sortOrder }[] }[]` |
| `getAdminEditorialPosts()` / `getAdminEditorialPostById(id)` (7) | Danh sách/chi tiết gồm cả draft |
| `getAdminVouchers()` (7) | `VoucherAdminRow[]` (kèm `redemptionCount`) |

### 6.4. Route Handlers

- **Không có route handler bắt buộc** cho MVP: auth qua Server Actions (email confirmation tắt — D-022); upload qua Server Action; tra cứu/xác nhận đơn qua Server Component + Server Action.
- Tùy chọn: `GET /api/health` → `{ ok: true }`.
- Nếu sau này bật xác nhận email/OAuth: thêm `src/app/api/auth/callback/route.ts` — ngoài MVP.

## 7. Route map & page map

### 7.1. Quy tắc chung

- Root layout `src/app/layout.tsx` (frontend): fonts, `<html lang="vi">`, metadata mặc định (title template `%s | aimbot`, description, OG, `metadataBase` từ `NEXT_PUBLIC_SITE_URL`).
- Route groups: **`(shop)`**, **`(auth)`**, **`admin`**. Storefront ưu tiên Server Components.
- **Bảo vệ route & Suspense trong layout:** `loading.tsx` cùng segment không bọc `layout.tsx` cùng cấp — layout đọc runtime API **bắt buộc tự bọc `<Suspense>`**:
  - `src/proxy.ts` chỉ refresh session (D-022).
  - `(shop)/layout.tsx`: **không đọc cookie/header** — `SiteHeader` (link tĩnh `/account`, cart count client `useCart`) + `SiteFooter` (đọc `getSiteSettings()` cached) → static shell.
  - `(shop)/account/layout.tsx` và `admin/layout.tsx`: pattern `<Suspense fallback={skeleton}><Guard>{children}</Guard></Suspense>` với guard async gọi `requireUser()`/`requireAdmin()` (chi tiết code như phiên bản trước — AccountGuard/AdminGuard).
  - `(auth)/login`, `/register`: Server page check `getCurrentUser()` → đã đăng nhập → `redirect('/account')` (page được bọc Suspense/loading).
  - `next` sau đăng nhập luôn qua `safeRedirectPath` (chặn open redirect).
  - `/account/orders/[id]`: query lọc `user_id = auth.uid()`, không khớp → `notFound()`.
- **Trạng thái chung:** mỗi nhóm route có `loading.tsx` (skeleton) + `error.tsx` (thông báo tiếng Việt + `reset()`); `not-found.tsx` ở root.
- **`notFound()` khi streaming:** có thể trả HTTP 200 kèm UI 404 (noindex) — E2E/QA assert **UI 404**, không assert HTTP status.

### 7.2. Storefront & Auth & Account

| Route | File (frontend) | Loại / dữ liệu | Trạng thái loading / empty / error | Ghi chú |
|---|---|---|---|---|
| `/` | `(shop)/page.tsx` | Server; `getHomeData()` + các query Phase 7 (§7.5) | Section rỗng → ẩn; lỗi → `(shop)/error.tsx` | Trang chủ mới Phase 7 — xem §7.5 |
| `/shop` | `(shop)/shop/page.tsx` | Server (searchParams trong Suspense); `getShopProducts`, `getCategories`, `getBrands` | loading skeleton; empty + xóa lọc; `error.tsx` | Filter bar client, phân trang 12/trang — **không đổi** Phase 7 |
| `/product/[slug]` | `(shop)/product/[slug]/page.tsx` | Server; `getProductBySlug` + `getRelatedProducts` + `generateMetadata`; null → `notFound()` | loading; 404 slug sai/ẩn | `ProductSelectionProvider` điều phối `ProductSelectionGallery`, `ProductSelectionControls` và `AddToCartForm` theo PRD US-S03, specs mono, related |
| `/cart` | `(shop)/cart/page.tsx` + `components/shop/cart-view.tsx` (client) | Server đọc `getSiteSettings()` (cached) → client tính phí bằng `computeShippingFee`; snapshot `stock`/`isActive` theo D-030 (`isInvalid` vs `needsConfirmation` — quy tắc đầy đủ như phiên bản trước) | Hydration skeleton; empty + CTA | CTA disable khi rỗng/không hợp lệ; `needsConfirmation` không chặn |
| `/checkout` | `(shop)/checkout/page.tsx` + `components/shop/checkout-form.tsx` | Server page: `getSiteSettings()` + `getCurrentUser()` (Suspense) → client form; client đọc giỏ → `previewCheckout(items, voucherCode?)` → `createOrder(...)` | Form loading; empty → CTA `/shop`; lỗi preview → thử lại; lỗi đặt hàng → cạnh trường, giữ giỏ | Success → `clearCart()` + `/order/<code>`; nút disable khi pending; `clientToken` 1 lần/form; **Phase 7:** input voucher (§7.6), dòng discount trong summary |
| `/order/[code]` | `(shop)/order/[code]/page.tsx` | Server; `getOrderForConfirmation(code)` (cookie HMAC/owner) | Sai định dạng → `notFound()`; thiếu bằng chứng → khối xác minh + `/track-order?code=` | `toOrderView` cho `order-summary`; **hiển thị dòng discount/voucher** nếu có; `bank_transfer` → thông tin CK |
| `/track-order` | `(shop)/track-order/page.tsx` + `lookup-order-form.tsx` | Server prefill `searchParams.code` + client form `lookupOrder` | idle → pending → lỗi chung → kết quả (che SĐT/email) | Không cần đăng nhập |
| `/editorial/[slug]` (7, mới) | `(shop)/editorial/[slug]/page.tsx` + `loading.tsx` | Server; `getEditorialPost(slug)`; null → `notFound()`; render Markdown tối giản **không** `dangerouslySetInnerHTML` | loading; UI 404 draft/sai slug | `generateMetadata` từ title/excerpt/cover |
| `/login` | `(auth)/login/page.tsx` + `login-form.tsx` | Server check user (Suspense) → client form `signIn` | Pending; fieldErrors | `next` qua `safeRedirectPath` ở page + action |
| `/register` | `(auth)/register/page.tsx` + `register-form.tsx` | Như trên với `signUp` | Pending; fieldErrors | Thành công → `/account` |
| `/account` | `(shop)/account/layout.tsx`, `page.tsx` | Guard Suspense `requireUser()`; `<ProfileForm>` → `updateProfile` | Pending; thông báo thành công | Email read-only |
| `/account/orders` | `(shop)/account/orders/page.tsx` | `getMyOrders(page)` (20/trang) | loading; empty + CTA; error | Bảng OrderSummary |
| `/account/orders/[id]` | `(shop)/account/orders/[id]/page.tsx` | `getMyOrderById(id)`; null → `notFound()` | loading; error | Gồm voucher snapshot nếu có |

**Đăng xuất:** client gọi `signOut()` → `router.push('/')` + `refresh()`.

### 7.3. Admin (`/admin/**`)

`admin/layout.tsx`: `<Suspense><AdminGuard>` gọi `requireAdmin()` → `<AdminShell>` (sidebar/topbar: Dashboard, Sản phẩm, Danh mục, Thương hiệu, **Banner (7)**, **Featured (7)**, **Bài viết (7)**, **Voucher (7)**, Đơn hàng, Cài đặt, về storefront, đăng xuất). `admin/loading.tsx` bọc `children`; `admin/error.tsx` cho khu admin.

| Route | File (frontend) | Dữ liệu / actions | Trạng thái | Ghi chú UI |
|---|---|---|---|---|
| `/admin` | `admin/page.tsx` | `getDashboardStats()`, `getRecentOrders(8)` | 0 khi trống; error | Thẻ thống kê + đơn gần đây |
| `/admin/products` (+`new`, `[id]`) | `admin/products/**` + `ProductForm`, `ProductOptionsEditor`, `ImageUploader`, `SpecsEditor` | `getAdminProducts/ProductById`, `getAdminCategories/Brands`; `setProductActive`, `deleteProduct`, `uploadMedia`, `upsertProduct` | Pending; fieldErrors | Bộ lọc, bảng 20/trang; form đầy đủ (ảnh ≤ 8, specs) |
| `/admin/categories` | `admin/categories/page.tsx` + `CategoryManager` | `getAdminCategories`; `upsertCategory`, `deleteCategory`, `uploadMedia` | Empty; `CATEGORY_IN_USE` toast | Dialog thêm/sửa |
| `/admin/brands` | `admin/brands/page.tsx` + `BrandManager` | `getAdminBrands`; `upsertBrand`, `deleteBrand`, `uploadMedia` | Empty; `BRAND_IN_USE` | Dialog |
| `/admin/banners` (7) | `admin/banners/page.tsx` + `components/admin/banner-manager.tsx` | `getAdminBanners`; `upsertBanner`, `deleteBanner`, `uploadMedia(kind='banners')` | Empty; pending; fieldErrors | Dialog (title, subtitle, ảnh + preview, href, sort, active, starts/ends) |
| `/admin/featured` (7) | `admin/featured/page.tsx` + `featured-group-manager.tsx` | `getAdminFeaturedGroups`, `getAdminProducts` (chọn SP); `upsertFeaturedGroup`, `deleteFeaturedGroup` | Empty | Dialog nhóm + chọn SP (search, sort_order từng dòng, ≤ 12) |
| `/admin/editorial` (+`new`, `[id]`) (7) | `admin/editorial/**` + `editorial-form.tsx` | `getAdminEditorialPosts/ById`; `upsertEditorialPost`, `deleteEditorialPost`, `uploadMedia(kind='editorial')` | Badge draft/published | Textarea body + hint Markdown; slug gợi ý `slugify`; nút Xuất bản |
| `/admin/vouchers` (7) | `admin/vouchers/page.tsx` + `voucher-manager.tsx` | `getAdminVouchers`; `upsertVoucher`, `setVoucherActive`, `deleteVoucher` | usage_count/limit hiển thị; `VOUCHER_IN_USE` toast | **Có redemption → khóa input trường tài chính** (disable + ghi chú), chỉ bật/tắt + sửa `endsAt`/`usageLimit` |
| `/admin/orders` (+`[id]`) | `admin/orders/**` + `OrderStatusActions`, `PaymentStatusSelect` | `getAdminOrders/ById`; `updateOrderStatus`, `updatePaymentStatus` | Empty; `INVALID_TRANSITION` rõ | Ghi chú hủy đơn không hoàn lượt voucher (tùy chọn hiển thị) |
| `/admin/settings` | `admin/settings/page.tsx` + `SettingsForm` | `getAdminSettings`; `updateSiteSettings` | Pending; fieldErrors | Form 11 trường (+ `promoNavText`, `promoNavHref` Phase 7) |

### 7.4. Root & phụ trợ

| File | Vai trò |
|---|---|
| `src/app/not-found.tsx` | Trang 404 tiếng Việt, CTA `/` và `/shop` |
| `src/app/error.tsx`, `global-error.tsx` | Error boundary gốc |
| `src/app/(shop)/error.tsx`, `admin/error.tsx` | Error boundary theo khu vực |
| `src/app/robots.ts` | Disallow `/admin`, `/account`, `/checkout`, `/cart` |
| `src/app/sitemap.ts` (tùy chọn) | `/`, `/shop`, `/product/[slug]` active, `/editorial/[slug]` published (7) |

### 7.5. Trang chủ mới & storefront shell (Phase 7 — D-033)

> Tinh thần tham khảo ATK: bố cục/tương tác (hero xoay, tab featured, editorial strip), **không** sao chép logo/ảnh/nội dung/bố cục 1:1. Thứ tự và `/shop` hiện tại **không đổi**.

**Bố cục `/` (từ trên xuống):**

1. **Hero banner** — full-bleed nền obsidian, ảnh `home_banners` (16:6 desktop / 4:5 mobile), title serif + subtitle eyebrow. Auto-rotate 6s, **pause on hover/focus**, dots + arrow; mobile: swipe + peek (transform translate). Không banner → hero tĩnh (text + CTA `/shop`, frontend tĩnh).
2. **Featured tabs** — tabs theo `featured_groups` (tối đa 4; name = tab). Chuyển tab: slide **theo chiều** (tab phải → nội dung trượt từ phải; Base UI Tabs + transition theo hướng state). Không group → `fallback` (is_featured) làm 1 tab "Nổi bật". Grid `product-card` 4 cột / 2 mobile.
3. **Editorial strip** — 3 bài mới nhất: cover + title serif + excerpt, link `/editorial/[slug]`. Empty → ẩn.
4. **Trust/static** — cam kết dịch vụ tĩnh trong code (`components/shop/trust-strip.tsx`), không CMS. Giữ các section cũ (danh mục, New) phía dưới.

**Shell (header/footer):**

- `site-header.tsx`: **dropdown "Sản phẩm" theo danh mục** (hover desktop / accordion mobile trong `sheet`) — từ `getCategories()` cached; **promo nav bar** trên cùng: text + href từ `promo_nav_text`/`promo_nav_href` (`site_settings`) — rỗng → ẩn bar.
- `site-footer.tsx`: cột liên kết (Shop, Bài viết, Hỗ trợ — link nội bộ + hotline/email từ settings); giữ thông tin hiện có.

| Route | File (frontend) | Dữ liệu | Ghi chú |
|---|---|---|---|
| `/` (làm mới) | `(shop)/page.tsx`, `components/shop/hero-banner.tsx` (client: rotate/pause/swipe), `featured-tabs.tsx` (client), `editorial-strip.tsx`, `trust-strip.tsx` | `getActiveBanners()`, `getFeaturedGroups()`, `getPublishedEditorialPosts(3)`, giữ `getHomeData()` cho section cũ | Mỗi section bọc `<Suspense>` riêng (cached — fallback skeleton); empty ẩn gọn |
| `/editorial/[slug]` | xem §7.2 | `getEditorialPost(slug)` | Markdown AST an toàn |
| Header/footer | `components/shop/site-header.tsx`, `site-footer.tsx` | `getCategories()`, `getSiteSettings()` (đã cache) | Layout giữ static shell (§7.1) |

### 7.6. Admin content, vouchers & checkout voucher (Phase 7)

Đã liệt kê tại bảng §7.3 (routes `/admin/banners`, `/admin/featured`, `/admin/editorial`, `/admin/vouchers`) và §7.2 (`/checkout`, `/order/[code]`, `/track-order`, `/account/orders/[id]`).

**Checkout voucher UI (`components/shop/voucher-input.tsx`, client mới):**
- Input mã + nút Áp dụng → gọi `previewCheckout(items, code)`; lỗi `VOUCHER_*` hiện cạnh input (tiếng Việt, map từ code); thành công → dòng "Giảm giá (CODE −x%)" + total sau giảm trong summary.
- Đổi giỏ/số lượng → tự preview lại (xóa kết quả cũ); voucher dùng được cho cả guest; **không nhận số tiền/percent từ client**.
- `createOrder` gửi `voucherCode`; lỗi `VOUCHER_*` từ RPC (tranh chấp lượt cuối) hiển thị cạnh input, giữ giỏ.
- `order-summary` hiển thị dòng discount (nếu `discountAmount > 0`) — snapshot luôn có dù voucher đã xóa; nhãn `Giảm giá (MÃ · x%)` khi có `voucherCode`/`voucherDiscountPercent` (T-719).

## 8. Auth & session flow

1. **Đăng ký:** `signUp` → `supabase.auth.signUp({ email, password, options: { data: { full_name } } })`; xác nhận email **tắt** (D-022) → session ngay; trigger `handle_new_user` tạo `profiles(role='customer')`; client → `/account` + `refresh()`.
2. **Đăng nhập:** `signIn` → `signInWithPassword` → `redirectTo = safeRedirectPath(input.next, '/account')`; lỗi → "Email hoặc mật khẩu không đúng."
3. **Mỗi request:** `src/proxy.ts` (matcher loại static/image) gọi `updateSession(request)` — `getClaims()` (KHÔNG `getSession()`), đồng bộ cookie + headers cache.
4. **Server Component/Action:** `createClient()` từ `src/lib/supabase/server.ts`; `getClaims()` xác thực; đọc `profiles` theo `claims.sub` lấy role/full_name/phone.
5. **Phân quyền:** `requireUser()`/`requireAdmin()` trong guard async bọc `<Suspense>` (mục 7.1); mọi admin query/action kiểm tra lại; account query lọc `auth.uid()` + RLS.
6. **Đăng xuất:** `signOut()` → về `/`.
7. **Vận hành:** Supabase Dashboard → Auth → Email: tắt "Confirm email"; bật lại cần `/api/auth/callback` + Redirect URLs (ngoài MVP).

## 9. Design system & kiến trúc UI

### 9.1. Design tokens (`src/app/globals.css`, Tailwind v4)

- Palette (D-006): `--color-obsidian: #0A0A0B`, `--color-ivory: #F4F0E8`, `--color-champagne: #B99A5F`, `--color-forest: #1C3B32` + sắc dẫn xuất trung tính; không màu ngoài palette làm chủ đạo (destructive chỉ cho lỗi/xóa).
- Map biến shadcn (`--background`…`--radius`) trong `:root` + `@theme inline`; nền ivory, chữ obsidian, accent champagne + forest; khối tối (hero, footer, admin sidebar) obsidian + ivory; `--radius` ~0.25–0.5rem; container `max-w-6xl`/`max-w-7xl`.
- Font variables: `--font-display`, `--font-sans`, `--font-mono` trong `@theme inline` → `font-display`, `font-sans`, `font-mono`.
- Typography: display serif cho heading/hero, body sans 15–16px thoáng, mono cho giá/specs/mã đơn; eyebrow uppercase letter-spacing.

### 9.2. Font setup (`src/app/layout.tsx`)

```tsx
import { Cormorant_Garamond, Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";

const display = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["400","500","600","700"], variable: "--font-cormorant", display: "swap" });
const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["300","400","500","600","700"], variable: "--font-be-vietnam-pro", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], weight: ["400","500","600"], variable: "--font-jetbrains-mono", display: "swap" });
// <html lang="vi" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
```

- Bắt buộc kiểm tra dấu tiếng Việt đầy đủ (Đ, ệ, ợ, ữ, ắ, ỹ, ẩ, ộ, ư, ơ…) ở heading, nút, placeholder, bảng mono — không để fallback font nhảy.

### 9.3. shadcn/ui components cần cài (devops, Phase 2)

`button`, `input`, `textarea`, `label`, `select`, `checkbox`, `switch`, `radio-group`, `badge`, `card`, `table`, `dialog`, `alert-dialog`, `dropdown-menu`, `sheet`, `separator`, `skeleton`, `sonner`, `breadcrumb`, **`tabs` (Phase 7 — featured tabs)**.

- Dependency mới đi qua boss → devops. Base UI (`@base-ui/react`) — dùng đúng style `base-nova`, không trộn Radix.

### 9.4. Component tự viết (frontend)

| Thư mục | Components chính |
|---|---|
| `components/shop/` | `site-header` (dropdown danh mục + promo bar Phase 7; cart count client), `site-footer`, `product-card`, `product-grid`, `price`, `product-gallery` (client), `add-to-cart-form` (client, snapshot D-030), `shop-filters`, `pagination`, `product-specs-table`, `related-products`, `cart-provider` + `cart-view` + `cart-line-item` + `cart-summary`, `checkout-form` (client), `payment-method-selector`, `voucher-input` (client, Phase 7), `order-summary` (chỉ nhận `OrderView`), `order-status-badge`, `lookup-order-form`, `empty-state`, `section-heading`, skeleton helpers, **`hero-banner` (client), `featured-tabs` (client), `editorial-strip`, `trust-strip` (Phase 7)** |
| `components/auth/` | `login-form`, `register-form` |
| `components/account/` | `account-shell`, `profile-form`, `orders-list`, `account-skeleton` |
| `components/admin/` | `admin-shell` (+ mục menu Phase 7), `admin-shell-skeleton`, `stats-cards`, `product-form`, `image-uploader`, `specs-editor`, `category-manager`, `brand-manager`, **`banner-manager`, `featured-group-manager`, `editorial-form`, `voucher-manager` (Phase 7)**, `order-status-actions`, `payment-status-select`, `settings-form`, `filter-bar` |
| `hooks/` | `use-cart.ts` (localStorage `aimbot_cart_v1`, `CartLine[]` đúng §6.0 D-030; `addItem(item: CartLine): void` một chữ ký duy nhất; `updateQuantity(productId, quantity, variantId?)`, `removeItem(productId, variantId?)`, `clearCart`, `count`, `subtotal`, `hydrated`; quy tắc "sai kiểu = thiếu", gộp theo cặp sản phẩm và biến thể, giữ snapshot dòng đầu, clamp `min(99, stock)` đầy đủ như D-030), `use-mounted.ts` |

- **Giỏ hàng:** localStorage, không đồng bộ server; giá/tồn kho tham khảo — server xác nhận. Trước `hydrated = true` hiển thị skeleton/0.
- **Ảnh và lựa chọn (Phase 8)** dùng khung sản phẩm 1:1 ở shop và admin, kể cả menu, placeholder và skeleton. Banner và editorial giữ tỉ lệ riêng. Ảnh theo `storagePath` ưu tiên tổ hợp → giá trị theo thứ tự nhóm → ảnh chính. Nút chọn có `aria-pressed`, `disabled` và focus bàn phím rõ.
- **Quản trị** tạo UUID giá trị và tổ hợp bằng `crypto.randomUUID()` khi thêm. `ProductOptionsEditor` giữ UUID, tồn, ảnh và trạng thái của tổ hợp khi đổi tên. `ProductForm` gỡ tham chiếu khi bỏ ảnh. `OrderSummary` và `/admin/orders/[id]` hiển thị `variantLabel` từ đơn, không dựng lại từ dữ liệu sản phẩm hiện tại.
- **Snapshot `stock`/`isActive` (D-030):** quy tắc chuẩn hóa "sai kiểu = undefined"; `addItem` đầy đủ 5 bước như D-030 (bỏ dòng mới khi `isActive=false`/`stock=0` đã có; clamp; ghi đè snapshot; giới hạn 50 dòng); `add-to-cart-form` gửi `{ ..., stock, isActive: true }`. **Ownership:** `src/types/domain.ts` backend; `use-cart.ts`, `add-to-cart-form.tsx`, `cart-view.tsx` frontend — không giao song song khi backend chạm `domain.ts`.
- **Format (`src/lib/format/`):** `money.ts` (`formatVND`), `date.ts` (`Asia/Ho_Chi_Minh`), `labels.ts` (bảng nhãn + badge variant), `order-view.ts` (`OrderView` + `toOrderView` — mở rộng 3 trường voucher/discount Phase 7).
- **SEO:** metadata per page; OG từ ảnh chính/cover; `robots: { index: false }` cho `/admin`, `/account`, `/cart`, `/checkout`; `next/image` + `alt` bắt buộc; above-the-fold `preload` (không `priority`).
- **A11y & responsive:** landmark, heading đúng cấp, label, `aria-invalid`/`aria-describedby`, focus-visible champagne/forest, vùng bấm ≥ 44px mobile, `sheet` focus trap, trạng thái có text + badge. **Phase 7:** hero banner có `aria-pause`/nút pause, tab `role="tab"` đúng a11y Base UI, ảnh hero `preload`.

## 10. Caching & rendering (Next.js 16 Cache Components — D-025)

| Vùng | Cơ chế | Ghi chú |
|---|---|---|
| Home, danh mục/thương hiệu, `/shop`, `/product/[slug]`, footer settings, **banners/featured/editorial (7)** | `"use cache"` + `cacheLife('minutes'/'hours')` + `cacheTag(...)` trong `queries/public.ts`; đọc bằng `createPublicClient()` | `params`/`searchParams` đọc ở page (runtime) rồi truyền giá trị thuần; layout chỉ đọc cached ngoài Suspense |
| Sau mutation admin | `updateTag(...)`: sản phẩm → `'products'` + `'brands'` + `'product:<slug>'` (slug cũ nếu đổi); danh mục → `'categories'` + `'products'`; thương hiệu → `'brands'` + `'products'`; cài đặt → `'site-settings'` (gồm 2 key promo); **banner → `'banners'`; featured group → `'featured'` (+ `'products'`); editorial → `'editorial'` + `'editorial:<slug>'` (slug cũ nếu đổi); voucher → `'vouchers'`** | Read-your-own-writes; `revalidateTag` ngoài action cần tham số 2 |
| Tạo đơn / hủy đơn | `updateTag('products')`; **+ `updateTag('vouchers')` khi đơn có voucher (usage_count đổi — 7)** | Checkout luôn kiểm tra lại trong RPC |
| Giỏ, `/checkout` preview, `/order/[code]`, `/track-order`, `/account/**`, `/admin/**`, auth | Dynamic tại request time | Runtime API: page → `<Suspense>`/`loading.tsx`; layout → tự bọc `<Suspense>`. Không `export const dynamic`/`runtime` |
| Trang không runtime API và không DB | Tự prerender | — |

- Cache key `"use cache"` gồm tham số truyền vào. Không gọi `cookies()`/`headers()`/client cookie-based trong hàm cached — chỉ `createPublicClient()`.
- Lỗi blocking-route → bọc `<Suspense>`, không tắt `cacheComponents`. Admin/account không cần cache.

## 11. Biến môi trường (cuối cùng)

| Biến | Phạm vi | Mô tả |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | Project URL Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Publishable key (`sb_publishable_...`); legacy anon JWT điền vào biến này |
| `SUPABASE_SERVICE_ROLE_KEY` | **server-only** | Secret key server-side (legacy JWT hoặc `sb_secret_...`); chỉ trong `src/lib/supabase/admin.ts`; không log |
| `NEXT_PUBLIC_SITE_URL` | public | URL site — `metadataBase`, canonical, OG |
| `ORDER_ACCESS_SECRET` | **server-only** | Random ≥ 32 ký tự — HMAC cookie `ab_order_access` |
| `E2E_ADMIN_EMAIL/PASSWORD`, `E2E_USER_EMAIL/PASSWORD` | test-only | Playwright |
| `SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY` | test-only | Integration test (mục 12.3); thiếu → skip |
| `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` | local/agent-only | Supabase CLI (D-032); không commit, không lên Vercel |

- `.env.example` chỉ tên biến + mô tả; `.env*` không commit.

## 12. Test plan

### 12.1. Tooling & lệnh

- `vitest` (unit, Node) — `npm run test`; `@playwright/test` — `npm run test:e2e`.
- QA gate: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` (+ `test:e2e` khi Supabase test sẵn sàng).

### 12.2. Unit tests — `tests/unit/**` (Vitest, không DB)

| File | Nội dung |
|---|---|
| `validators/common.test.ts` | `normalizePhone`, `phoneSchema`, `slugSchema`/`slugify`, `orderCodeSchema`, `isSafeInternalPath`/`safeRedirectPath` (`//evil.com`, `/\evil.com`, `https://evil.com`, backslash, ký tự điều khiển → fallback) |
| `validators/checkout.test.ts` | `checkoutSchema` (bắt buộc, email rỗng → null, note ≤ 500, enum), **`voucherCode` optional (rỗng → null; sai format lỗi)**, `cartItemsSchema`, `lookupOrderSchema` |
| `validators/product.test.ts` | `salePrice`, price/stock bounds, specs, ảnh ≤ 8, `adminProductFiltersSchema` |
| `validators/product.test.ts`, `validators/checkout.test.ts`, `server/checkout.test.ts` (8) | UUID, nhóm, trùng tổ hợp, ảnh ngoài gallery, giới hạn tồn, gộp đúng cặp và preview từng lựa chọn |
| `validators/shop.test.ts` | `parseShopParams` sanitize |
| `validators/settings.test.ts` | biên shipping/threshold, email, bankQrUrl, bankAccountNumber; **`promoNavText` ≤ 80, `promoNavHref` nội bộ/https hợp lệ, `javascript:` lỗi (7)** |
| `validators/voucher.test.ts` (7) | `voucherCodeSchema`: trim/uppercase, 3–20, chữ thường → uppercase, ký tự đặc biệt lỗi; biên `voucherAdminSchema` (percent 0/1/100/101, minSubtotal âm, maxDiscount 0, usageLimit 0) |
| `validators/content.test.ts` (7) | `bannerInputSchema` (href nội bộ ok, external https ok, `javascript:` lỗi; endsAt ≤ startsAt lỗi), `featuredGroupInputSchema` (> 12 SP, productId trùng lỗi), `editorialPostInputSchema` (raw HTML `<script>` từ chối; Markdown thường ok; slug sai lỗi) |
| `lib/pricing.test.ts` | `computeShippingFee` các nhánh + fallback |
| `lib/order-status.test.ts` | `canTransition` 25 cặp, `getNextStatuses` |
| `lib/order-code.test.ts` | regex, ngày `Asia/Ho_Chi_Minh`, alphabet |
| `lib/order-access.test.ts` | sign/verify, sai mã, hết hạn, sửa sig, secret thiếu |
| `lib/filter-escape.test.ts` | escape các ký tự wildcard/PostgREST |
| `lib/mask.test.ts` | `maskPhone`, `maskEmail` |

### 12.3. Integration tests — `tests/integration/**` (tùy chọn, skip khi thiếu env)

- `product_variants.rpc.test.ts` (8) kiểm tra RLS, ID sai/thiếu, mua tranh đơn vị cuối, tách tổ hợp, hủy khi đã tắt, giữ lịch sử và bảo vệ đơn thường khi chuyển đổi. Thử lưu form cũ sau mua hoặc hủy đơn và xác nhận tồn không đổi khi bị từ chối. Chạy cùng bộ hồi quy voucher và idempotency.
- `create_order.rpc.test.ts`: happy path, `mock_online` paid, `OUT_OF_STOCK`, `PRODUCT_UNAVAILABLE`, idempotency cùng/khác chủ thể (`TOKEN_CONFLICT`), settings hỏng → fallback, hủy hoàn kho, `INVALID_TRANSITION`, RPC admin bằng user thường → `FORBIDDEN`.
- `create_order.voucher.rpc.test.ts` (7, D-034): happy path % (`discount_amount = floor(subtotal*pct/100)`, total đúng, snapshot voucher đúng, `usage_count` +1, redemption đúng `user_id`); `min_subtotal` chưa đạt → `VOUCHER_MIN_SUBTOTAL`; `max_discount` cắt đúng; `usage_limit` đạt → `VOUCHER_EXHAUSTED`; user dùng lần 2 → `VOUCHER_ALREADY_USED` (guest 2 lần vẫn được nếu còn limit); inactive → `VOUCHER_INACTIVE`; ngoài window → `VOUCHER_EXPIRED`; code sai → `VOUCHER_NOT_FOUND`; retry cùng `client_token` → không tăng `usage_count`; **concurrency lượt cuối** (2 request song song khi còn 1 lượt) → đúng 1 thành công; hủy đơn → `usage_count` **không** giảm; RLS: anon không đọc `vouchers`/`voucher_redemptions`.
- RLS smoke: anon không đọc `orders`; user A không đọc đơn user B; không update `profiles.role`.

### 12.4. E2E smoke — `e2e/**` (Playwright)

| Spec | Kịch bản |
|---|---|
| `product-variants.spec.ts` (8) | Admin lưu sản phẩm, mua hai tổ hợp cùng sản phẩm và lưu lại. Kiểm tra thêm trên desktop và mobile với giỏ cũ, phím Tab, tiếng Việt, ảnh vuông, đổi nhóm, tổ hợp thiếu/hết, nhãn đơn sau đổi tên |
| `checkout-cod.spec.ts` | Home → shop → product → cart → checkout COD → `/order/[code]` → `/track-order` (che SĐT) → admin duyệt đơn + paid |
| `mock-online.spec.ts` | Thất bại → lỗi, giỏ còn; Thành công → `paid` |
| `admin-products.spec.ts` | Tạo danh mục/brand/sản phẩm + ảnh + specs; `sale_price ≥ price` chặn; ẩn → UI 404 |
| `admin-order-cancel.spec.ts` | Hủy đơn hoàn kho; đơn `shipping` không nút hủy |
| `auth-account.spec.ts` | Đăng ký/đăng nhập/đăng xuất; user B không xem đơn A (UI 404); customer vào `/admin` → UI 404 |
| `home-content.spec.ts` (7) | Admin tạo banner + featured group + editorial → trang chủ hiện đúng; tab featured chuyển; draft không hiện; tắt banner → hero fallback |
| `checkout-voucher.spec.ts` (7) | Voucher (limit 1) → mã hợp lệ: dòng giảm + total đúng; mã sai/ngưỡng chưa đạt → lỗi; dùng lần 2 → `VOUCHER_ALREADY_USED`; guest còn lượt → thành công |

- Assert **UI 404** không assert HTTP status (streaming). Helpers `e2e/helpers/`, fixtures ảnh; cleanup service role theo prefix test.

## 13. Phân định file ownership theo nhóm task Phase 2–8

| Nhóm task | `devops` | `backend` | `frontend` |
|---|---|---|---|
| **Phase 2 — Nền tảng** | Dependencies; `next.config.ts`; `.env.example`; config test; bộ shadcn (§9.3) | migrations + seed; `src/lib/supabase/**`, `validators/**`, `types/**`, `proxy.ts`, `server/constants.ts`, `auth.ts`, `lib/**`, `tests/unit/**` | `layout.tsx`, `globals.css`, `(shop)/layout.tsx`, `site-header/footer`, `format/**`, root UI, thay `page.tsx` |
| **Phase 3 — Storefront** | — | queries public/orders/account; actions checkout/orders/auth/profile; `order-access.ts`; tests | `(shop)/**`, `(auth)/**`, `components/shop|auth|account/**`, hooks |
| **Phase 4 — Admin** | — | actions admin-*, queries admin, `media-url.ts`, tests | `admin/**`, `components/admin/**` |
| **Phase 5 — QA/E2E/polish** | Tooling | `e2e/**`, seed demo, integration tests | Polish responsive/a11y/SEO, font tiếng Việt |
| **Phase 6 — Deploy** | `docs/DEPLOYMENT.md`; build production | migration/seed production, xác nhận RLS | Sửa lỗi UI production |
| **Phase 7 — Storefront redesign + voucher** | Cài shadcn `tabs` nếu thiếu | `supabase/migrations/<mới>` (bảng §3.11–3.16 + cột orders §3.6 + RPC §5.8/§5.9); `validators/voucher.ts`, `content.ts`, mở rộng `checkout.ts`/`settings.ts`; `actions/admin-content.ts`, `admin-vouchers.ts`, mở rộng `checkout.ts`/`upload.ts`; `queries/public.ts`/`admin.ts` mở rộng; `types/domain.ts`; tests unit/integration | `(shop)/page.tsx` mới + `hero-banner`, `featured-tabs`, `editorial-strip`, `trust-strip`, `voucher-input`; `site-header/footer`; `(shop)/editorial/[slug]/**`; `admin/banners|featured|editorial|vouchers/**` + 4 manager; `order-summary`/`order-view` mở rộng; `admin-shell` menu; `settings-form` 2 trường; `uploadMedia` kind (UI); tests E2E `home-content`, `checkout-voucher` |
| **Phase 8 — Ảnh vuông và biến thể** | — | T-803–804 migrations, `types`, validators, actions, queries, `tests/**`, `e2e/**` | T-805–806 shop, admin, components và `use-cart.ts` |

- File dùng chung chỉ `devops` sửa; `src/components/ui/**` devops cài lần đầu.
- **Phase 7 — tránh trùng file:** backend làm trước migration + validators + types + actions + queries (T-702, T-705 phần backend); frontend chỉ import (T-703, T-704, T-705 phần frontend). File `src/server/queries/public.ts`, `src/types/domain.ts`, `src/lib/validators/checkout.ts`, `src/server/actions/checkout.ts` chỉ **backend** sửa — frontend không chạm.
- Không agent nào `git push`/deploy khi chưa user đồng ý.

## 14. Rủi ro & trade-off

| Rủi ro / trade-off | Mức | Giảm thiểu / ghi chú |
|---|---|---|
| Quên `<Suspense>` quanh dữ liệu động → blocking-route | Cao | Theo mục 10; layout đọc cookie tự bọc Suspense |
| Tồn kho/banner cached trễ vài phút | TB | `updateTag` sau mutation; checkout/xác nhận trong RPC |
| Server Action body 1 MB → upload fail | TB | `bodySizeLimit: '6mb'` |
| Sai sót `security definer` → leo thang | Cao | `search_path=''`, revoke/grant đúng, `is_admin()` bên trong, test RLS/RPC |
| Service role lộ client | Cao | `admin.ts` + `server-only` |
| Dò mã đơn `/track-order` | Thấp–TB | Cặp mã + SĐT; lỗi chung; cải tiến sau |
| `create_order` không rate-limit (spam, mock paid) | TB | Chấp nhận MVP; cải tiến sau (rate-limit, CAPTCHA) |
| **Voucher guest: 1 SĐT dùng nhiều mã/lượt nếu `usage_limit` null** | TB | D-034 chốt chấp nhận: admin đặt `usage_limit` tổng hợp lý + window; không lưu định danh guest ở MVP; review sau nếu lạm dụng |
| **Tranh chấp lượt voucher cuối: preview thành công nhưng createOrder fail** | TB | RPC khóa `FOR UPDATE` + mã lỗi rõ; UI báo lại giữ giỏ (D-034) |
| **Hủy đơn không hoàn lượt voucher → khách mất lượt** | Thấp | D-034 chốt MVP; admin có thể tăng `usage_limit` bù thủ công |
| `ORDER_ACCESS_SECRET` sai | Thấp | Ghi rõ env + fallback `/track-order` |
| Ảnh/Storage orphan | Thấp | Chấp nhận MVP; dọn thủ công |
| Mất kết nối sau RPC commit | Thấp | Trả `INTERNAL`, không báo success |
| Xóa bị chặn FK khó hiểu | Thấp | Check trước + thông báo tiếng Việt |
| Tắt xác nhận email, không reset password | Thấp | Chấp nhận MVP |
| Tìm kiếm không dấu | Thấp | D-018; `unaccent` sau |
| `bigint` → JSON number | Thấp | Giá trị << MAX_SAFE_INTEGER |
| E2E phụ thuộc Supabase cloud | TB | Test project + skip theo env |
| Next.js 16 API mới | TB | Đã đối chiếu docs; worker đọc docs trước khi code |

## 15. Đối chiếu PRD → kiến trúc (traceability)

| User story | Route chính | Query / Action | Bảng / RPC | Test |
|---|---|---|---|---|
| US-S01 Home | `/` | `getHomeData`, `getSiteSettings`, + `getActiveBanners`, `getFeaturedGroups`, `getPublishedEditorialPosts` (7) | `catalog_products`, `categories`, `site_settings`, `home_banners`, `featured_groups(+_products)`, `editorial_posts` | E2E `home-content` (7), unit shop/pricing |
| US-S02 Shop | `/shop` | `getShopProducts`, `getCategories`, `getBrands` | `catalog_products` | Unit shop; E2E |
| US-S03 Product | `/product/[slug]` | `getProductBySlug`, `getRelatedProducts` | `products`, `product_images` | E2E; unit |
| US-S04 Cart | `/cart` | `getSiteSettings` + `computeShippingFee` + `useCart` | `site_settings` | Unit pricing; E2E |
| US-S05 Checkout | `/checkout` | `getSiteSettings`, `previewCheckout(items, voucherCode?)`, `createOrder` | `create_order` RPC → `orders`, `order_items`, `products.stock`, `product_variants.stock`, `vouchers`, `voucher_redemptions` | Unit pricing/checkout/voucher; integration voucher (7); E2E `checkout-cod`/`mock`/`checkout-voucher` |
| US-S06 Xác nhận đơn | `/order/[code]` | `getOrderForConfirmation` | `orders`, `order_items` | Unit order-access; E2E |
| US-S07 Tra cứu guest | `/track-order` | `lookupOrder` | `orders` (service role) | Unit mask; E2E |
| US-S08 Auth | `/register`, `/login` | `signUp`, `signIn`, `signOut` | `auth.users`, `profiles` | Unit common; E2E |
| US-S09 Account | `/account/**` | `getCurrentUser`, `getMyOrders`, `getMyOrderById`, `updateProfile` | `profiles`, `orders` | E2E |
| US-A01–A06 (dashboard, sản phẩm, danh mục, thương hiệu, đơn, cài đặt) | `/admin/**` | như các phiên bản trước | như trước | như trước |
| US-A07 Banner (7) | `/admin/banners` | `getAdminBanners`, `upsertBanner`, `deleteBanner`, `uploadMedia` | `home_banners`, storage `media` | E2E `home-content` |
| US-A08 Featured groups (7) | `/admin/featured` | `getAdminFeaturedGroups`, `upsertFeaturedGroup` (RPC §5.9), `deleteFeaturedGroup` | `featured_groups`, `featured_group_products` | E2E `home-content`; integration |
| US-A09 Editorial (7) | `/admin/editorial` | `getAdminEditorialPosts/ById`, `upsertEditorialPost`, `deleteEditorialPost` | `editorial_posts` | E2E `home-content` |
| US-A10 Voucher (7) | `/admin/vouchers` | `getAdminVouchers`, `upsertVoucher`, `setVoucherActive`, `deleteVoucher` | `vouchers`, `voucher_redemptions`, cột `orders` voucher | Unit voucher; integration voucher; E2E `checkout-voucher` |

## 16. Câu hỏi mở

**Không còn câu hỏi blocking.** Các quyết định đã chốt: D-020 → D-032 (như các phiên bản trước), **D-033** (Proposed — schema/contract Phase 7 đã chi tiết §3.11–3.14, §6.5–6.7, §7.5–7.6; chờ boss review trước khi giao T-702), **D-034** (Accepted 2026-12-26: guest chỉ global limit; hủy không hoàn lượt; disable-only khi có redemption; khóa trường tài chính — chi tiết §3.15–3.17, §5.8, §6.5–6.6).

Ghi chú: nếu user muốn editorial có trang listing `/editorial` (hiện chỉ có chi tiết + strip trên home) hoặc `featured_groups` có trang riêng (slug), cần bổ sung page map + query trước khi giao frontend — hiện ngoài MVP.

## 17. Câu hỏi mở Phase 7 (chờ chốt trước khi giao T-702)

- **D-033 còn Proposed** — boss/user review thiết kế §3.11–3.14, §6.5–6.7, §7.5–7.6 rồi mới chuyển Accepted và mở T-702.
- **D-034 đã Accepted (2026-12-26)** — 4 rule voucher đã phản ánh nhất quán ở §3.15–3.17, §5.8, §6.5–6.6, §12. Không cần chốt thêm gì.
- Giả định D-033 đã ghi trong thiết kế: `featured_groups` không slug/trang riêng; editorial không trang listing. Đổi ý → sửa page map trước khi code.

## 18. Chiến dịch nổi bật (T-811)

`/featured` là trang riêng cho AIMBOT × TenZ, liên kết từ header và khối hợp tác trên home; các nhóm nổi bật hiện tại giữ vai trò của chúng tại home. `/admin/featured` thêm phần cấu hình và chọn lại một nhóm hiện có. Thao tác thêm, bớt và sắp xếp gear tiếp tục dùng quản lý nhóm sẵn có.

- Cấu hình là một JSON object ở key `featured_campaign` trong `site_settings`. Không có migration hoặc dữ liệu seed. Bảng được đọc công khai và ghi qua RLS admin. Nút lưu công bố ngay nội dung hợp lệ; chỉ lưu nội dung dùng để công bố, không lưu bản nháp riêng, token hoặc secret. Admin action kiểm tra quyền rồi mới upsert và invalidates cache chiến dịch.
- `FeaturedCampaign`: `title: string`, `description: string`, `imageUrl: string | null`, `endsAt: string | null` (ISO UTC; nhập và hiển thị theo Asia/Ho_Chi_Minh), `groupId: string | null`, `backgroundMode: "solid" | "gradient"`, `backgroundColor: string` (màu đơn sắc hoặc màu đầu gradient), `gradientEndColor: string`, `gradientType: "linear" | "radial"`, `accentColor: string` (hex sáu chữ số), `layout: "grid" | "rail"`. Trường nền mới có default để JSON cũ tiếp tục parse; không migration. Mặc định đơn sắc, nền trắng, nhấn cam, dạng lưới. Khi chưa có giờ/ảnh, giữ trạng thái chờ. Khi hết hạn, hiển thị trạng thái kết thúc và giữ các gear còn hiển thị.
- Backend xuất `getFeaturedCampaign(): Promise<FeaturedCampaign>`, `getFeaturedCampaignProducts(groupId: string | null): Promise<FeaturedCampaignProduct[]>` từ `src/server/queries/featured-campaign.ts` và `saveFeaturedCampaign(input: unknown): Promise<ActionResult<null>>` từ `src/server/actions/featured-campaign.ts`. Validator và default/type dùng chung trong `src/lib/validators/featured-campaign.ts`.
- `FeaturedCampaignProduct` là `{ product: ProductCard; category: { slug: string; name: string } | null }`. Chỉ lấy nhóm hoạt động và sản phẩm công khai theo thứ tự nhóm; nhóm tắt/xóa hoặc chưa gắn thì hiện danh sách rỗng. Dùng dữ liệu giá/tồn từ catalog. Cache sản phẩm kết nối tag `featured` và `products` hiện có.

## 19. Hiển thị nhóm và combo (T-812, T-813)

T-812 dùng tùy chọn Boolean `featured_home_<uuid không dấu gạch>` trong `site_settings`. Thiếu tùy chọn thì nhóm gắn với sự kiện mặc định ẩn khỏi album và nhóm khác mặc định hiện. Trang chiến dịch tiếp tục đọc nhóm hoạt động theo cách cũ. Album giữ fallback catalog khi không có nhóm đang bật. Nếu có nhóm đang bật nhưng tất cả đều ẩn trên home, bỏ album.

T-813 cho phép nhóm đang bật cấu hình `combo_discount_percent` từ 1–99 hoặc `null` để tắt. Nhóm combo phải có ít nhất hai sản phẩm khác nhau. Một bộ chứa đúng một đơn vị từ mỗi sản phẩm trong nhóm. Gộp số lượng các biến thể cùng sản phẩm, giảm trên các bộ hoàn chỉnh theo giá đang bán và làm tròn xuống đơn vị đồng. Nếu giỏ đủ nhiều nhóm, dùng một ưu đãi có số tiền giảm lớn nhất; so ID theo thứ tự tăng nếu bằng nhau. SKU lẻ ngoài các bộ không nhận giảm combo.

Hàm chỉ đọc `quote_featured_combo(p_items jsonb)` nhận mảng `{product_id,quantity}`, dùng dữ liệu catalog và trả `{combo_discount_amount, combo_group_name}`. Preview và `create_order` dùng cùng thuật toán. RPC tạo đơn tính lại sau khóa sản phẩm/biến thể trong giao dịch và chốt giảm combo riêng trên đơn. Tính điều kiện tối thiểu và mức giảm voucher sau combo; ngưỡng miễn phí vận chuyển vẫn dùng tạm tính trước giảm. `discount_amount` và số tiền trong voucher redemption chỉ là giảm voucher, tổng đơn trừ cả hai khoản. Không thay đổi quyền truy cập đơn, idempotency, tồn kho hoặc quy tắc hoàn kho. Cần áp dụng migration vào đúng môi trường trước khi triển khai phiên bản ứng dụng combo.
