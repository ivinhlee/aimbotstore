# aimbot — Kiến trúc kỹ thuật

| | |
|---|---|
| **Phiên bản** | 0.1 (Draft — Phase 1 sẽ hoàn thiện bởi `architect`) |
| **Ngày** | 2026-12-22 |
| **Trạng thái** | Draft, chưa chốt contract |

> Đây là bản nháp định hướng từ Phase 0. `architect` chịu trách nhiệm hoàn thiện data model, contract, page map và acceptance criteria chi tiết trong Phase 1 trước khi `backend`/`frontend` code.

## 1. Stack & phiên bản

| Thành phần | Lựa chọn |
|---|---|
| Framework | Next.js **16.5.3** (App Router, `src/`, Turbopack; Cache Components + Partial Prefetching đang bật) |
| UI | React 19.3, Tailwind CSS 4.3, shadcn/ui style `base-nova` (Base UI `@base-ui/react`), lucide-react |
| Ngôn ngữ | TypeScript strict |
| Database / Auth / Storage | Supabase (Postgres, Auth, Storage) — dự kiến |
| Validation | Zod |
| Test | Vitest (unit/integration) + Playwright (E2E smoke) — dự kiến |
| Deploy | Vercel |
| Package manager | npm |

**Lưu ý Next.js 16:** đọc tài liệu trong `node_modules/next/dist/docs/` trước khi code (xem `AGENTS.md`). Các API/convention có thể khác kiến thức cũ (ví dụ middleware/proxy, cache components).

## 2. Sơ đồ tổng quan

```
Browser (React Server Components + Client Components)
        │
        ▼
Next.js App Router trên Vercel
  ├── (shop)  — storefront (Server Components)
  ├── (auth)  — đăng nhập / đăng ký
  ├── admin   — quản trị (yêu cầu role admin)
  ├── Server Actions / Route Handlers  ──►  Supabase
  └── proxy/middleware (refresh session)        ├── Postgres + RLS
                                                ├── Auth (email/password)
                                                └── Storage (ảnh sản phẩm)
```

- UI ưu tiên **Server Components**; client component chỉ khi cần state/effect/browser API.
- Ghi dữ liệu qua **Server Actions** (hoặc Route Handlers khi cần); mọi input validate bằng Zod ở server.
- Supabase client: `@supabase/ssr` cho server/client; **service role key chỉ dùng server-side**.

## 3. Cấu trúc thư mục dự kiến

```
project/
├── .opencode/
│   ├── opencode.jsonc
│   └── agents/{boss,architect,backend,frontend,qa,devops}.md
├── AGENTS.md
├── docs/{PRD,ARCHITECTURE,TASKS,DECISIONS,DEPLOYMENT}.md
├── public/
├── supabase/                      # migrations, seed, RLS (backend)
│   ├── migrations/
│   └── seed.sql
├── tests/                         # unit/integration (backend)
├── e2e/                           # Playwright (backend/devops)
└── src/
    ├── app/
    │   ├── layout.tsx             # frontend (fonts, metadata, lang="vi")
    │   ├── globals.css            # frontend (design tokens)
    │   ├── page.tsx               # frontend — home (có thể chuyển vào (shop))
    │   ├── (shop)/                # frontend — storefront
    │   ├── (auth)/                # frontend — login/register
    │   ├── admin/                 # frontend — admin UI
    │   └── api/                   # backend — route handlers, auth callback
    ├── components/
    │   ├── ui/                    # shadcn/ui components
    │   ├── shop/                  # frontend
    │   └── admin/                 # frontend
    ├── hooks/                     # frontend
    ├── server/                    # backend — server actions, queries, services
    ├── lib/
    │   ├── supabase/              # backend — clients (browser/server/admin)
    │   ├── validators/            # backend — Zod schemas
    │   ├── format/                # frontend — format tiền VND, ngày giờ
    │   └── utils.ts               # cn helper (dùng chung)
    ├── types/                     # backend — DB types, shared types
    ├── middleware.ts / proxy.ts   # backend — refresh Supabase session
    └── proxy.ts                   # (nếu Next 16 dùng proxy thay middleware)
```

## 4. Phân quyền file (ownership)

| Vùng | Owner | Ghi chú |
|---|---|---|
| `src/server/**`, `src/lib/supabase/**`, `src/lib/validators/**`, `src/types/**`, `src/app/api/**`, `src/middleware.ts`, `src/proxy.ts`, `supabase/**`, `tests/**`, `e2e/**` | `backend` | Không sửa UI |
| `src/app/(shop)/**`, `src/app/(auth)/**`, `src/app/admin/**`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, file root UI, `src/components/**`, `src/hooks/**`, `src/lib/utils.ts`, `src/lib/format/**`, `public/**` | `frontend` | Không sửa backend/config |
| `package.json`, lockfile, config, `.env.example`, `.github/**`, `docs/DEPLOYMENT.md` | `devops` | Dependency/tooling mới đi qua boss → devops |
| `docs/**`, `AGENTS.md`, `README.md` | `boss` (docs thiết kế: `architect` ghi `docs/**`) | Contract chốt trong docs trước khi code |
| `qa` | Không sửa file | Chạy lint/typecheck/test/build + review |

## 5. Route map dự kiến

### Storefront

| Route | Mô tả |
|---|---|
| `/` | Trang chủ |
| `/shop` | Danh sách sản phẩm + filter (`category`, `brand`, `min`, `max`, `q`, `sort`) |
| `/product/[slug]` | Chi tiết sản phẩm |
| `/cart` | Giỏ hàng |
| `/checkout` | Form đặt hàng + chọn thanh toán |
| `/order/[code]` (hoặc `/track-order`) | Xác nhận / tra cứu đơn |
| `/login`, `/register` | Đăng nhập / đăng ký |
| `/account`, `/account/orders` | Tài khoản khách hàng |

### Admin (yêu cầu role `admin`)

| Route | Mô tả |
|---|---|
| `/admin` | Dashboard |
| `/admin/products`, `/admin/products/new`, `/admin/products/[id]` | Quản lý sản phẩm |
| `/admin/categories` | Danh mục |
| `/admin/brands` | Thương hiệu |
| `/admin/orders`, `/admin/orders/[id]` | Đơn hàng |

### API / Server Actions

- Auth callback: `/api/auth/callback` (Supabase PKCE code exchange).
- Ghi dữ liệu chính qua **Server Actions** trong `src/server/actions/**` (contract ghi trong mục 7).
- Health check (tùy chọn): `/api/health`.

## 6. Data model (draft — architect chốt Phase 1)

> Tiền VND lưu dạng `bigint` (đồng). ID dùng `uuid` (`gen_random_uuid()`). Timestamps `timestamptz` UTC.

### `profiles`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | = `auth.users.id` |
| `full_name` | text | |
| `phone` | text | |
| `role` | text | `customer` (default) \| `admin` |
| `created_at`, `updated_at` | timestamptz | |

### `categories`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | |
| `name` | text | ví dụ "Chuột" |
| `slug` | text unique | |
| `description` | text | |
| `image_url` | text | |
| `sort_order` | int default 0 | |

### `brands`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | |
| `name` | text | |
| `slug` | text unique | |
| `logo_url` | text | |
| `created_at` | timestamptz | |

### `products`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | |
| `name` | text | |
| `slug` | text unique | |
| `description` | text | |
| `category_id` | uuid FK → `categories.id` | |
| `brand_id` | uuid FK → `brands.id` (nullable) | |
| `price` | bigint | VND, > 0 |
| `sale_price` | bigint nullable | 0 < sale_price < price |
| `stock` | int default 0 | >= 0 |
| `specs` | jsonb default `'{}'` | key-value thông số kỹ thuật |
| `is_featured` | boolean default false | |
| `is_active` | boolean default true | soft-delete/ẩn |
| `created_at`, `updated_at` | timestamptz | |

### `product_images`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | |
| `product_id` | uuid FK → `products.id` ON DELETE CASCADE | |
| `url` | text | Supabase Storage public URL/path |
| `alt` | text | |
| `sort_order` | int default 0 | |

### `orders`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | |
| `order_code` | text unique | ví dụ `AB-YYYYMMDD-XXXX` |
| `user_id` | uuid nullable FK → `profiles.id` | null nếu guest |
| `customer_name` | text | |
| `phone` | text | |
| `email` | text nullable | |
| `shipping_address` | text | |
| `note` | text nullable | |
| `payment_method` | text | `cod` \| `bank_transfer` \| `mock_online` |
| `payment_status` | text | `unpaid` \| `paid` \| `failed` |
| `order_status` | text | `pending` \| `confirmed` \| `shipping` \| `delivered` \| `cancelled` |
| `subtotal` | bigint | tổng tiền hàng |
| `shipping_fee` | bigint default 0 | |
| `total` | bigint | subtotal + shipping_fee |
| `created_at`, `updated_at` | timestamptz | |

### `order_items`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid PK | |
| `order_id` | uuid FK → `orders.id` ON DELETE CASCADE | |
| `product_id` | uuid FK → `products.id` (nullable/restrict) | |
| `product_name` | text | snapshot tại thời điểm mua |
| `product_price` | bigint | snapshot giá tại thời điểm mua |
| `quantity` | int | > 0 |
| `line_total` | bigint | product_price * quantity |

### `site_settings` (tùy chọn)

Key-value (`key text PK`, `value jsonb`, `updated_at`) cho thông tin ngân hàng, phí vận chuyển, hotline/email.

### RLS (draft)

- `products`, `categories`, `brands`, `product_images`: public **SELECT** chỉ với sản phẩm `is_active = true` (hoặc admin đọc tất cả); ghi chỉ admin.
- `orders`, `order_items`: khách hàng chỉ đọc đơn của mình (`user_id = auth.uid()`); guest tra cứu qua server action dùng service role sau khi xác minh mã đơn + số điện thoại; ghi đơn qua server-side; admin đọc/cập nhật tất cả.
- `profiles`: mỗi user đọc/sửa thông tin của mình (không tự đổi `role`); admin đọc tất cả.
- Kiểm tra admin: `exists (select 1 from profiles where id = auth.uid() and role = 'admin')` trong policy/helper function; đồng thời server action kiểm tra role trước khi thao tác.

## 7. Contract dự kiến (architect chốt)

- `src/lib/validators/**`: Zod schema dùng chung cho form và server (ví dụ `productInputSchema`, `checkoutSchema`, `orderStatusSchema`).
- `src/server/actions/**`: server actions như:
  - `createOrder(input)` → tạo order + order_items trong transaction/DB function, kiểm tra tồn kho/giá từ DB (không tin giá client), trả `{ ok, orderCode }` hoặc lỗi.
  - `lookupOrder(orderCode, phone)` → xác minh và trả thông tin đơn (guest).
  - Admin: `upsertProduct`, `toggleProductActive`, `upsertCategory`, `upsertBrand`, `updateOrderStatus`, `updatePaymentStatus`.
- `src/server/queries/**`: hàm đọc dữ liệu cho Server Components (danh sách sản phẩm + filter, chi tiết sản phẩm, dashboard stats…).
- Quy ước kết quả: `{ ok: true, data } | { ok: false, error: string, fieldErrors?: Record<string, string[]> }` (architect có thể điều chỉnh, ghi rõ trong docs).

## 8. Auth & phân quyền

- Supabase Auth email/password; khách hàng tự đăng ký; admin do seed/SQL gán `profiles.role = 'admin'`.
- Session refresh bằng `@supabase/ssr` (middleware/proxy — kiểm tra tài liệu Next 16 + Supabase hiện hành trước khi code).
- Route `/admin/**` và mọi server action admin phải kiểm tra role ở server; không dựa vào việc ẩn UI.
- Không lộ `SUPABASE_SERVICE_ROLE_KEY` ra client; chỉ dùng trong server-only module.

## 9. Biến môi trường dự kiến

Chỉ ghi tên biến (giá trị thật nằm trong `.env.local`, không commit):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (đối chiếu tài liệu Supabase hiện hành — có thể là publishable key)
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `NEXT_PUBLIC_SITE_URL`

> `devops` sẽ tạo `.env.example` và xác nhận tên biến theo tài liệu Supabase/Next.js mới nhất ở Phase 2.

## 10. Testing & QA

- Unit/integration: Vitest cho validators, tính tiền, chuyển trạng thái đơn, logic server quan trọng.
- E2E: Playwright smoke test luồng xem sản phẩm → giỏ → checkout COD → xác nhận đơn; đăng nhập admin → tạo sản phẩm/đơn.
- QA gate: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e`, `npm run build` (các lệnh test chỉ chạy khi script đã được cài).
- Font tiếng Việt được kiểm tra thủ công/visual ở các task UI.

## 11. Triển khai

- Vercel (Next.js), GitHub repo; preview deployment cho mỗi nhánh/PR (khi dùng), production deploy cần user duyệt.
- Supabase project (cloud) cho DB/Auth/Storage; migrations đặt trong `supabase/migrations/`.
- Quy trình & biến môi trường chi tiết: `docs/DEPLOYMENT.md` (devops tạo ở Phase deploy).

## 12. Câu hỏi mở cho Phase 1

- Chốt Data model + RLS policy + transaction tạo đơn (DB function hay nhiều bước?).
- Chốt route chi tiết và cơ chế tra cứu đơn guest.
- Chốt cách upload ảnh sản phẩm (server action + Storage, giới hạn kích thước/loại file).
- Chốt script test tooling (Vitest/Playwright) và cấu hình.
- Xác nhận tên biến môi trường theo tài liệu Supabase/Next.js hiện hành.
