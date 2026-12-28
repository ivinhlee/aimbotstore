# aimbot — Decision Log

> Ghi lại các quyết định quan trọng. `boss` cập nhật khi có quyết định mới; `architect` có thể đề xuất và boss chốt.

## D-001 — Mô hình kinh doanh: single-vendor store

- **Ngày:** 2026-12-22
- **Quyết định:** aimbot là website **single-vendor** bán gaming gear (chuột, bàn phím, tai nghe, lót chuột, phụ kiện), không phải sàn multi-vendor.
- **Lý do:** Người dùng chọn single-vendor; phạm vi gọn, phù hợp MVP cá nhân/học tập.
- **Hệ quả:** Một role admin (chủ shop), không có seller dashboard.

## D-002 — Stack kỹ thuật

- **Ngày:** 2026-12-22
- **Quyết định:** Next.js 16 (App Router) + TypeScript strict + Tailwind CSS v4 + shadcn/ui (`base-nova`, Base UI) + Supabase (Postgres, Auth, Storage) + Zod; deploy Vercel; dùng npm.
- **Lý do:** Một codebase, free tier, tích hợp Vercel tốt; người dùng đã có GitHub + Vercel, đồng ý dùng Supabase.
- **Hệ quả:** `@supabase/ssr` + RLS; secrets chỉ server-side.

## D-003 — Thanh toán: COD + chuyển khoản + mock online

- **Ngày:** 2026-12-22
- **Quyết định:** MVP chỉ hỗ trợ COD, chuyển khoản ngân hàng (admin xác nhận) và mock online; chưa tích hợp cổng thanh toán thật.
- **Lý do:** Tránh phụ thuộc đăng ký merchant; phù hợp đồ án/MVP học tập.
- **Hệ quả:** Không xử lý hoàn tiền tự động; trạng thái thanh toán do admin cập nhật (trừ mock).

## D-004 — Đội hình agent & quyền

- **Ngày:** 2026-12-22
- **Quyết định:** `boss` (primary, default) chỉ quản lý/chia việc/review/commit local, không sửa code app; subagent `architect`, `backend`, `frontend`, `qa`, `devops` theo phân quyền trong `.opencode/agents/*.md`.
- **Chi tiết:** `qa` không sửa file nhưng được chạy allowlist lệnh kiểm tra (lint, typecheck, test, test:e2e, build, `npx tsc --noEmit`, git read).
- **Lý do:** Người dùng chọn mô hình boss quản lý — worker code; cần QA kiểm tra type/build thực tế.

## D-005 — Retry cap và chất lượng

- **Ngày:** 2026-12-22
- **Quyết định:** Mỗi task tối đa 2 lần gửi lại worker sửa sau fail QA/build; fail quá 2 lần → dừng, `BLOCKED`, báo user. Không hạ acceptance criteria/xóa test/tắt lint để pass.
- **Lý do:** Tránh đốt quota vô ích và giữ chất lượng.
- **Hệ quả:** `attempts` được ghi trong `docs/TASKS.md`.

## D-006 — Định hướng thẩm mỹ & font tiếng Việt

- **Ngày:** 2026-12-22
- **Quyết định:** Thương hiệu **aimbot**, phong cách editorial cao cấp: ATK (tech, chính xác) × APM Monaco / Van Cleef (sang, tĩnh tại); palette obsidian `#0A0A0B`, ivory `#F4F0E8`, champagne gold `#B99A5F`, deep forest `#1C3B32`.
- **Font:** Cormorant Garamond (display, fallback Playfair Display), Be Vietnam Pro (body, fallback Inter), JetBrains Mono (specs mono); dùng `next/font/google` với `subsets: ["latin", "vietnamese"]`, `display: "swap"`, `<html lang="vi">`.
- **Kiểm chứng:** Google Fonts CSS2 API xác nhận các font trên có subset `vietnamese` (kiểm tra 2026-12-22).
- **Lưu ý:** Không copy logo/ảnh/nội dung/bố cục 1:1 của các thương hiệu tham chiếu; bắt buộc test dấu tiếng Việt ở heading/nút/placeholder/bảng mono.

## D-007 — Ngôn ngữ & tiền tệ

- **Ngày:** 2026-12-22
- **Quyết định:** UI tiếng Việt, giá VND; tên sản phẩm/thương hiệu giữ tiếng Anh. Tiền lưu số nguyên đồng; format bằng `Intl.NumberFormat("vi-VN")`.
- **Lý do:** Thị trường Việt Nam, người dùng là người Việt.

## D-008 — Mở OpenCode đúng thư mục dự án

- **Ngày:** 2026-12-22
- **Quyết định:** Sau Phase 0, mở OpenCode tại `project/` (không phải thư mục gốc workspace) để nạp `.opencode/opencode.jsonc` (`default_agent: "boss"`) và permissions của dự án.
- **Lý do:** Config discovery chỉ đọc `.opencode` từ Location hiện tại trở xuống.
- **Hệ quả:** Trước vòng 1, `cd project` rồi mở OpenCode tại đó và kiểm tra agent mặc định là `boss`.

## D-009 — Scaffold & shadcn/ui

- **Ngày:** 2026-12-22
- **Quyết định:** Dùng `create-next-app@latest` (Next.js 16.5.3, Turbopack, Cache Components, Partial Prefetching) và `shadcn init -d` (style `base-nova`, Base UI `@base-ui/react`, `cn` helper tại `@/lib/utils`).
- **Hệ quả:** `next dev` tự thêm/cập nhật block Next.js trong `AGENTS.md` — giữ nguyên block này khi sửa `AGENTS.md`. `npm run lint` = `eslint .`; `npm run typecheck` = `tsc --noEmit`.

## D-010 — Cho phép guest checkout

- **Ngày:** 2026-12-22
- **Quyết định:** Không bắt buộc đăng nhập khi mua hàng. Guest nhập họ tên, SĐT, địa chỉ (email tùy chọn) và đặt hàng bình thường; khách đã đăng nhập thì đơn được gắn `user_id` để xem trong lịch sử đơn. Tài khoản khách hàng vẫn có (đăng ký/đăng nhập/xem lịch sử đơn).
- **Lý do:** Giảm ma sát mua hàng, phù hợp MVP; đơn guest đã được nhận diện qua mã đơn + SĐT.
- **Hệ quả:** `orders.user_id` nullable; xác thực đơn guest dựa trên thông tin liên hệ, không dựa vào tài khoản.

## D-011 — Phí vận chuyển: cố định + miễn phí theo ngưỡng, cấu hình trong `site_settings`

- **Ngày:** 2026-12-22
- **Quyết định:** Phí vận chuyển cố định toàn quốc (mặc định 30.000₫); miễn phí khi tạm tính (subtotal) ≥ ngưỡng (mặc định 500.000₫). Hai giá trị này nằm trong `site_settings` (`shipping_fee`, `free_shipping_threshold`), không hardcode trong code hiển thị. Phí được server tự tính lại khi tạo đơn; client không gửi phí lên để tin cậy.
- **Lý do:** Đơn giản, minh bạch với khách; admin đổi được không cần deploy lại.
- **Hệ quả:** `orders.shipping_fee` lưu snapshot tại thời điểm đặt; `orders.total = subtotal + shipping_fee`. Không hỗ trợ nhiều vùng/phí theo tỉnh ở MVP.

## D-012 — Trạng thái đơn hàng chính thức & ma trận chuyển trạng thái

- **Ngày:** 2026-12-22
- **Quyết định:** `order_status` gồm 5 giá trị: `pending` (Chờ xác nhận) → `confirmed` (Đã xác nhận) → `shipping` (Đang giao) → `delivered` (Đã giao); nhánh hủy `cancelled` (Đã hủy).
- **Ma trận hợp lệ:**
  - `pending` → `confirmed` | `cancelled`
  - `confirmed` → `shipping` | `cancelled`
  - `shipping` → `delivered`
  - `delivered`, `cancelled` → trạng thái cuối, không chuyển tiếp.
- **Lý do:** Đủ vòng đời đơn COD/chuyển khoản, dễ kiểm thử.
- **Hệ quả:** Chuyển trạng thái không hợp lệ bị chặn ở server action (và có thể thêm CHECK/trigger ở DB nếu cần); hủy đơn khi đang `pending`/`confirmed` sẽ hoàn tồn kho (xem D-017).

## D-013 — Trạng thái thanh toán chính thức & quy tắc cập nhật

- **Ngày:** 2026-12-22
- **Quyết định:** `payment_status` gồm 3 giá trị: `unpaid` (Chưa thanh toán), `paid` (Đã thanh toán), `failed` (Thất bại).
- **Quy tắc theo phương thức:**
  - `cod`: tạo đơn với `unpaid`; khi giao hàng thành công (`delivered`) admin cập nhật `paid` (không tự động).
  - `bank_transfer`: tạo đơn với `unpaid`; hiển thị thông tin tài khoản ở trang xác nhận đơn; admin đối soát và cập nhật `paid` (hoặc `failed` nếu không nhận được tiền).
  - `mock_online`: mô phỏng ngay trong bước checkout — chọn thành công → tạo đơn với `paid`; chọn thất bại → **không tạo đơn**, báo lỗi và giữ giỏ hàng để thử lại (không gọi cổng thật, không lưu giao dịch).
- **Admin:** được cập nhật `payment_status` sang bất kỳ giá trị nào trong 3 giá trị trên; hủy đơn đã `paid` không tự động hoàn tiền — xử lý thủ công ngoài hệ thống.
- **Lý do:** Phù hợp D-003, không cần tích hợp ngoài.

## D-014 — Định dạng mã đơn hàng

- **Ngày:** 2026-12-22
- **Quyết định:** Mã đơn dạng `AB-YYYYMMDD-XXXX`, trong đó `YYYYMMDD` là ngày đặt theo `Asia/Ho_Chi_Minh`, `XXXX` là 4 ký tự ngẫu nhiên từ bảng chữ in hoa + số **không gây nhầm lẫn** (bỏ `0`, `O`, `1`, `I` — ví dụ `23456789ABCDEFGHJKLMNPQRSTUVWXYZ`). Sinh ở server khi tạo đơn; cột `order_code` có `UNIQUE` constraint; nếu trùng (hiếm) thì thử lại tối đa vài lần (≤ 5) trước khi trả lỗi.
- **Lý do:** Dễ đọc/đọc qua điện thoại, tra cứu được, đủ unique cho quy mô MVP (32⁴ = 1.048.576 ≈ 1 triệu mã/ngày).
- **Hệ quả:** Mã đơn không chứa thông tin cá nhân; không dùng tuần tự để tránh đoán mã đơn người khác.

## D-015 — Tra cứu đơn guest: mã đơn + số điện thoại, trả thông tin tối thiểu

- **Ngày:** 2026-12-22
- **Quyết định:** Trang tra cứu đơn (`/track-order` hoặc `/order/[code]`) yêu cầu nhập **mã đơn + số điện thoại** đặt hàng (so khớp sau khi chuẩn hóa khoảng trắng/khoảng cách). Chỉ khi cả hai khớp mới trả dữ liệu.
- **Thông tin trả về:** mã đơn, trạng thái đơn, trạng thái + phương thức thanh toán, danh sách sản phẩm (tên, đơn giá, số lượng, thành tiền), tạm tính, phí vận chuyển, tổng tiền, ngày đặt, họ tên người nhận, địa chỉ giao hàng, SĐT/email **được che một phần** (ví dụ `090***123`, `a***@gmail.com`).
- **Không trả về:** `user_id`, ghi chú nội bộ, lịch sử cập nhật, thông tin tài khoản khác.
- **Lý do:** Cân bằng giữa tiện dụng (không cần đăng nhập) và tránh dò mã đơn để lộ dữ liệu khách khác.
- **Hệ quả:** Tra cứu thực hiện ở server (server action/route handler) dùng service role sau khi xác minh ở server; không mở RLS đọc ẩn danh cho bảng `orders`. Sai mã hoặc SĐT trả cùng một thông báo chung ("Không tìm thấy đơn hàng khớp thông tin").

## D-016 — Tạo tài khoản admin đầu tiên

- **Ngày:** 2026-12-22
- **Quyết định:** Không có UI đăng ký admin. Admin đầu tiên: đăng ký tài khoản thường qua `/register` (hoặc tạo user trong Supabase Auth), sau đó chạy SQL trong Supabase SQL Editor: `update public.profiles set role = 'admin' where id = '<auth-user-id>';`. `supabase/seed.sql` có sẵn câu lệnh mẫu dạng comment + dữ liệu demo; tài liệu `docs/DEPLOYMENT.md` hướng dẫn từng bước. Các admin sau thêm bằng cách tương tự.
- **Lý do:** Đơn giản, an toàn (không có đường tự nâng quyền từ client), phù hợp single-vendor.
- **Hệ quả:** Trigger tạo `profiles` khi user đăng ký luôn gán `role = 'customer'`; client không thể sửa `role` (RLS/column-level).

## D-017 — Tồn kho: trừ ngay khi đặt hàng, hoàn khi hủy; hết hàng thì không cho mua

- **Ngày:** 2026-12-22
- **Quyết định:**
  - **Trừ kho:** ngay lúc tạo đơn thành công, trong cùng transaction với việc tạo `orders`/`order_items` (DB function `create_order` hoặc tương đương), kiểm tra `stock >= quantity` cho từng sản phẩm; thiếu hàng → rollback, trả lỗi rõ ("Sản phẩm X không đủ hàng"), không tạo đơn.
  - **Hoàn kho:** khi đơn bị hủy (`cancelled`) từ `pending` hoặc `confirmed` → cộng lại `stock` đúng số lượng đã trừ (trong cùng thao tác cập nhật trạng thái). Đơn `delivered`/đã hủy trước đó không hoàn nữa.
  - **Hết hàng:** `stock = 0` → sản phẩm vẫn hiển thị (nếu `is_active`) với nhãn "Hết hàng", **ẩn/vô hiệu hóa nút thêm vào giỏ**; không hỗ trợ đặt trước/backorder. Server vẫn kiểm tra lại khi thêm giỏ/checkout.
  - **Giá:** snapshot `product_name`, `product_price` (giá bán thực tế tại thời điểm đặt = `sale_price` nếu có, ngược lại `price`) vào `order_items`; server đọc giá từ DB, không tin client.
- **Lý do:** Tránh bán quá tồn kho; không cần hệ thống giữ hàng phức tạp.
- **Hệ quả:** `products.stock` là nguồn sự thật duy nhất; admin có thể sửa `stock` trực tiếp trong form sản phẩm (không có lịch sử nhập/xuất kho ở MVP).

## D-018 — Tìm kiếm: ILIKE theo tên sản phẩm, không hỗ trợ không dấu tiếng Việt ở MVP

- **Ngày:** 2026-12-22
- **Quyết định:** Ô tìm kiếm ở `/shop` lọc `products.name ILIKE '%q%'` (escape ký tự wildcard) trên sản phẩm đang active; không cài `unaccent`/full-text search ở MVP. Giới hạn đã biết: gõ "chuot" sẽ không khớp "Chuột"; tên sản phẩm/thương hiệu chủ yếu giữ tiếng Anh nên tác động thấp.
- **Lý do:** Đơn giản nhất, không cần extension/RPC; có thể nâng cấp sau bằng generated column + unaccent mà không đổi UI.
- **Hệ quả:** Ghi rõ giới hạn trong PRD; filter danh mục/thương hiệu vẫn hoạt động bình thường (không phụ thuộc tìm kiếm).

## D-019 — `site_settings` lưu trong DB; env chỉ chứa cấu hình hạ tầng/secret

- **Ngày:** 2026-12-22
- **Quyết định:** Bảng `site_settings` (key-value, `value jsonb`) lưu các cấu hình vận hành: thông tin ngân hàng (`bank_name`, `bank_account_number`, `bank_account_holder`, `bank_qr_url` nếu có), `shipping_fee`, `free_shipping_threshold`, `hotline`, `contact_email`, `site_name`. Seed mặc định trong `supabase/seed.sql`; admin sửa qua trang `/admin/settings` (form đơn giản, validate Zod, chỉ admin). RLS: public đọc các key cần hiển thị (hoặc đọc qua server query); ghi chỉ admin.
- **Biến môi trường:** chỉ chứa cấu hình hạ tầng/secret (Supabase URL/keys, site URL…) — không chứa phí vận chuyển/thông tin ngân hàng.
- **Lý do:** Admin đổi thông tin ngân hàng/phí ship không cần deploy; một nguồn dữ liệu thống nhất cho storefront + admin.
- **Hệ quả:** Có cache/đọc `site_settings` trong server query (nếu không có key → fallback giá trị mặc định an toàn trong code); `/admin/settings` là phần bắt buộc của MVP (thay cho mục "nếu kịp" trong bản nháp).

## D-020 — Quy ước schema DB, trigger & helper phân quyền

- **Ngày:** 2026-12-22
- **Quyết định:**
  - ID `uuid` (`gen_random_uuid()`), tiền VND lưu `bigint` (số nguyên đồng; API trả về number vì giá trị << `Number.MAX_SAFE_INTEGER`), số lượng/tồn kho/sort_order dùng `integer`; timestamps `timestamptz` UTC.
  - Trạng thái/phương thức/role lưu `text` + `CHECK` constraint (không dùng Postgres ENUM để đổi giá trị đơn giản).
  - Trigger `set_updated_at()` cho mọi bảng có `updated_at`; trigger `handle_new_user()` trên `auth.users` (security definer) tự tạo `profiles` với `role = 'customer'`.
  - `profiles` không cho client ghi `role`: revoke quyền bảng với `anon`/`authenticated`, chỉ `grant select` + `grant update (full_name, phone, updated_at)` cho `authenticated` (column-level privilege) kết hợp RLS.
  - Helper `public.is_admin()` (security definer, `search_path = ''`, dùng `auth.uid()`), `revoke execute ... from public` rồi grant cho `anon, authenticated`; dùng trong RLS và DB functions.
- **Lý do:** Đơn giản, dễ migrate, an toàn mặc định; tránh client tự nâng quyền.
- **Hệ quả:** Mọi bảng bật RLS; `anon` không có quyền ghi; service role chỉ dùng phía server.

## D-021 — DB functions (security definer) cho luồng đơn hàng & dashboard

- **Ngày:** 2026-12-22
- **Quyết định:** Tạo đơn, đổi trạng thái đơn, đổi trạng thái thanh toán, thống kê dashboard qua DB function (RPC) `security definer`, `set search_path = ''`:
  - `create_order(...)`: idempotency bằng `orders.client_token uuid UNIQUE` (client sinh 1 lần/phiên checkout; gửi lại cùng token **cùng chủ thể `user_id is not distinct from auth.uid()`** → trả lại đơn cũ; token thuộc chủ thể khác → `TOKEN_CONFLICT`), khóa sản phẩm `FOR UPDATE` theo thứ tự `product_id`, kiểm tra active + tồn kho, snapshot giá/tên, tính phí ship + tổng tiền từ `site_settings` (đọc jsonb an toàn theo D-026, fallback 30.000/500.000), sinh `order_code` dạng `AB-YYYYMMDD-XXXX` (retry ≤ 5 khi trùng), trừ kho theo thứ tự `product_id`, tạo `orders` + `order_items` trong 1 transaction; lỗi nghiệp vụ trả `jsonb { ok:false, code, message, ... }` (`INVALID_INPUT`, `PRODUCT_UNAVAILABLE`, `OUT_OF_STOCK`, `CODE_GEN_FAILED`, `TOKEN_CONFLICT`).
  - `admin_update_order_status(order_id, new_status)`: kiểm tra `is_admin()`, khóa đơn, ép ma trận trạng thái (D-012), hoàn kho khi hủy từ `pending`/`confirmed` (duyệt `order_items` theo `order by product_id` để khớp thứ tự khóa, tránh deadlock).
  - `admin_update_payment_status(order_id, status)`: kiểm tra `is_admin()`, cập nhật `payment_status` (D-013).
  - `admin_dashboard_stats()`: kiểm tra `is_admin()`, trả counts + doanh thu (không tính `cancelled`) + counts sản phẩm.
  - `orders`/`order_items` **không có** policy insert/update/delete cho client — mọi thay đổi qua RPC trên.
  - Tra cứu đơn guest (`lookupOrder`) không làm RPC: server action dùng service-role client sau khi validate + so khớp mã đơn + SĐT và che dữ liệu (D-015).
- **Lý do:** Đảm bảo atomic (tồn kho + đơn), chống double-submit, một nguồn logic cho trạng thái.
- **Hệ quả:** Contract RPC được mô tả trong `docs/ARCHITECTURE.md` mục 5; server action ánh xạ `code` → thông báo tiếng Việt.

## D-022 — Auth MVP: tắt xác nhận email, `proxy.ts` refresh session, không có `/api/auth/callback`

- **Ngày:** 2026-12-22
- **Quyết định:**
  - **Tắt xác nhận email** trong Supabase Dashboard (Auth → Providers → Email → Confirm email OFF) cho MVP: `signUp` trả session ngay, không cần email template/redirect, không cần route `/api/auth/callback`. Ghi chú: bật lại sau này cần thêm callback route `exchangeCodeForSession` + cấu hình Redirect URL.
  - Dùng `@supabase/ssr`: `src/lib/supabase/client.ts` (browser), `src/lib/supabase/server.ts` (server, đọc/ghi cookie qua `cookies()`), `src/lib/supabase/public.ts` (anon, không cookie — dùng trong `"use cache"`), `src/lib/supabase/admin.ts` (service role, `import "server-only"`).
  - File **`src/proxy.ts`** (Next.js 16 đổi tên từ `middleware.ts`) gọi `updateSession(request)` (`src/lib/supabase/proxy.ts`): chỉ refresh session bằng `supabase.auth.getClaims()` + đồng bộ cookie/headers; **không** phân quyền trong proxy.
  - Phân quyền thật ở server: `account/layout.tsx` gọi `requireUser()`, `admin/layout.tsx` gọi `requireAdmin()` (không phải admin → `notFound()`), và **mọi** admin server action/query gọi lại `requireAdmin()`; danh tính lấy từ `auth.getClaims()` + bảng `profiles`.
  - Biến môi trường dùng tên theo tài liệu Supabase hiện hành: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (không dùng tên cũ `..._ANON_KEY`; project cũ chỉ có legacy anon JWT thì điền vào biến này), `SUPABASE_SERVICE_ROLE_KEY` (server-only; **có thể là legacy `service_role` JWT `eyJ...` hoặc secret key mới `sb_secret_...`** — `devops` xác nhận loại key + tên biến cuối cùng khi tạo project Phase 2, cập nhật đồng bộ `src/lib/supabase/admin.ts` + `.env.example` nếu Supabase đổi tên), `NEXT_PUBLIC_SITE_URL`, `ORDER_ACCESS_SECRET` (server-only, HMAC cho cookie xác nhận đơn).
- **Lý do:** Đơn giản hóa luồng đăng ký/đăng nhập cho MVP và E2E; theo đúng docs Supabase SSR + Next.js 16.
- **Hệ quả:** `proxy.ts` nằm ở `src/proxy.ts` (cùng cấp `src/app`); matcher loại trừ `_next/static`, `_next/image`, ảnh tĩnh.

## D-023 — Truy cập trang xác nhận đơn & route chi tiết đơn

- **Ngày:** 2026-12-22
- **Quyết định:**
  - Trang xác nhận đơn: **`/order/[code]`**. Sau khi `createOrder` thành công, server action set cookie HttpOnly `ab_order_access` (SameSite=Lax, Secure ở production, `maxAge` 24h, path `/`) chứa **`${orderCode}.${exp}.${sig}`** — `exp` = Unix epoch **giây** (hết hạn sau 24h), `sig` = `base64url(HMAC-SHA256(ORDER_ACCESS_SECRET, "${orderCode}.${exp}"))` không padding; verify tách đúng 3 phần, khớp `orderCode`, `exp > now`, so sánh `sig` timing-safe; chỉ mở khóa đúng `orderCode` và còn hạn. **Cookie chỉ giữ 1 mã đơn gần nhất** (đơn mới ghi đè cookie cũ) — chấp nhận được ở MVP: khách xem lại đơn cũ qua `/track-order` (mã đơn + SĐT) hoặc lịch sử đơn nếu có tài khoản.
  - `/order/[code]` cho phép xem khi: (a) cookie hợp lệ khớp mã đơn, hoặc (b) user đang đăng nhập là chủ đơn (`orders.user_id = auth.uid()`). Không thỏa → không lộ dữ liệu, hiển thị hướng dẫn xác minh bằng mã đơn + SĐT (link `/track-order?code=<code>`).
  - Tra cứu guest ở **`/track-order`** (form mã đơn + SĐT) — dùng action `lookupOrder`; kết quả hiển thị cùng component `OrderSummary` (không che họ tên/địa chỉ, che SĐT/email; đúng D-015).
  - Lịch sử đơn ở tài khoản: `/account/orders` và chi tiết **`/account/orders/[id]`** (UUID đơn; query tự lọc theo `user_id = auth.uid()` + RLS; không thuộc về user → `notFound()`).
- **Lý do:** Trang xác nhận an toàn không cần đăng nhập nhưng không đoán được; thống nhất route map với PRD/D-015.
- **Hệ quả:** Cần `ORDER_ACCESS_SECRET` trong `.env.example`; helper sign/verify + test unit.

## D-024 — Upload/ảnh sản phẩm: bucket `media`, Server Action, giới hạn & Next 16 image

- **Ngày:** 2026-12-22
- **Quyết định:**
  - Một bucket Storage **public** tên `media` (file ≤ 5 MB; MIME `image/jpeg`, `image/png`, `image/webp`), path theo prefix: `products/{uuid}.{ext}`, `categories/{uuid}.{ext}`, `brands/{uuid}.{ext}`. DB lưu `storage_path` (không lưu URL đầy đủ); URL public dựng bằng helper `getMediaUrl(path)` từ `NEXT_PUBLIC_SUPABASE_URL` + `/storage/v1/object/public/media/`.
  - Upload qua **Server Action** `uploadMedia(formData)` với `file` + `kind: 'products' | 'categories' | 'brands'`: `requireAdmin()`, validate loại file theo MIME + phần mở rộng + **magic bytes** (JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`, WebP `RIFF` tại offset 0 + `WEBP` tại offset 8) + dung lượng ≤ 5 MB, upload bằng admin client (service role) tới bucket `media`, trả `{ storagePath, url }`. Cấu hình `experimental.serverActions.bodySizeLimit: '6mb'` trong `next.config.ts` (mặc định 1 MB không đủ).
  - Lưu sản phẩm (`upsertProduct`): danh sách ảnh (tối đa 8) gồm `{ storagePath, alt, sortOrder }`; ảnh chính = `sort_order` nhỏ nhất. Server so sánh với ảnh cũ: ảnh bị bỏ → xóa DB row + xóa object Storage; thêm mới → insert. File upload dở dang không lưu sản phẩm → chấp nhận orphan ở MVP (ghi rủi ro).
  - Xóa sản phẩm chưa có đơn → xóa ảnh Storage + DB; sản phẩm đã có `order_items` → chặn (`PRODUCT_IN_USE`, chỉ ẩn).
  - Storage policies: select public cho bucket `media` (`anon`, `authenticated`); insert/update/delete chỉ `authenticated` + `public.is_admin()`.
  - `next.config.ts`: `images.remotePatterns` cho `https://**.supabase.co/storage/v1/object/public/**` (không dùng `images.domains` — deprecated); `next/image` không dùng `priority` (deprecated Next 16) → dùng `preload` cho ảnh hero/above-the-fold hoặc `loading="eager"`.
- **Lý do:** Upload server-side kiểm soát được quyền + loại file; không cần signed URL/2 bước phức tạp; phù hợp giới hạn 5 MB.
- **Hệ quả:** `devops` thêm `bodySizeLimit` + `remotePatterns`; migration tạo bucket + policies; backend viết storage helper.

## D-025 — Chiến lược caching với Cache Components (Next.js 16)

- **Ngày:** 2026-12-22
- **Quyết định:** `next.config.ts` đang bật `cacheComponents: true` + `partialPrefetching: true`:
  - **Dữ liệu công khai** (danh mục, thương hiệu, sản phẩm, `site_settings`): server query dùng `"use cache"` + `cacheLife('minutes')` (catalog) / `cacheLife('hours')` (`site_settings`) + `cacheTag(...)` (`categories`, `brands`, `products`, `product:<slug>`, `site-settings`), đọc Supabase bằng **anon client không cookie** (`src/lib/supabase/public.ts`) — không gọi `cookies()`/`headers()` trong vùng cached.
  - Sau mutation admin (sản phẩm/danh mục/thương hiệu/cài đặt) hoặc khi tạo/hủy đơn (tồn kho đổi): server action gọi **`updateTag('<tag>')`** (Next 16, chỉ trong Server Actions) để người dùng thấy thay đổi ngay; không dùng `revalidateTag(tag)` một tham số (deprecated).
  - **Dữ liệu riêng người dùng** (giỏ, checkout summary, account, order, admin, auth): không cache — đọc tại request time; `cookies()`, `headers()`, `params`, `searchParams` là runtime API → ở **page**: bọc `<Suspense>` hoặc dùng `loading.tsx` cùng segment; ở **layout**: **bắt buộc tự bọc `<Suspense>`** (`loading.tsx` cùng segment không bọc layout — xem D-027); **không** dùng `export const dynamic = 'force-dynamic'` hay `export const runtime` (không hỗ trợ khi bật Cache Components).
  - Tham số `searchParams`/`params` truyền dạng giá trị thuần vào hàm cached để làm cache key.
- **Lý do:** Theo mô hình Next 16 hiện hành (docs `node_modules/next/dist/docs/app/getting-started/caching.md`), tránh blocking-route error, catalog nhanh + dữ liệu đơn hàng luôn tươi.
- **Hệ quả:** Backend tổ chức `src/server/queries/public.ts` (cached) tách khỏi `src/server/queries/account.ts` / `admin.ts` (dynamic); frontend đặt Suspense/loading đúng chỗ.

## D-026 — Quy ước contract, hằng số phân trang, xử lý tham số & fallback

- **Ngày:** 2026-12-22
- **Quyết định:**
  - **Envelope** cho mọi server action: `{ ok: true, data } | { ok: false, error: string, code?: string, fieldErrors?: Record<string, string[]>, details?: { productId?, productName?, available?, requested? } }`; lỗi không mong đợi → `code: 'INTERNAL'`, thông báo chung, log server (không lộ chi tiết DB).
  - **Phân trang:** `/shop` 12 sản phẩm/trang; `/admin/products`, `/admin/orders`, `/account/orders` 20 dòng/trang.
  - **Khối dữ liệu:** home: sản phẩm nổi bật 8 + sản phẩm mới 8 + tất cả danh mục (theo `sort_order, name`); sản phẩm liên quan tối đa 4; dashboard đơn gần đây 8.
  - **Sort & tie-breaker:** `newest` (mặc định) `created_at desc, id desc`; `featured` `is_featured desc, created_at desc, id desc`; `price_asc`/`price_desc` theo `COALESCE(sale_price, price)` rồi `created_at desc, id desc`.
  - **Chuẩn hóa tham số `/shop`:** `q` trim + cắt tối đa 100 ký tự (escape `%_\`); `sort` lạ → `newest`; `min`/`max` không phải số nguyên ≥ 0 hoặc `min > max` → bỏ cả hai; `page` < 1 → 1, `page > totalPages` → clamp trang cuối (khi `totalPages = 0` → trang 1, danh sách rỗng); slug `category`/`brand` không khớp → kết quả rỗng.
  - **Fallback `site_settings`:** `site_name: "aimbot"`, `hotline: ""`, `contact_email: ""`, `bank_name: ""`, `bank_account_number: ""`, `bank_account_holder: ""`, `bank_qr_url: null`, `shipping_fee: 30000`, `free_shipping_threshold: 500000`.
  - **Chặn trên có chủ đích của cài đặt:** `shippingFee` ∈ 0..10.000.000 VND và `freeShippingThreshold` ∈ 0..1.000.000.000 VND (đã đồng bộ với PRD 5.11). Đây là giới hạn kỹ thuật hợp lý (chống nhập nhầm/giá trị bất thường, an toàn hiển thị và tính toán JS number; 0 ở ngưỡng = tắt miễn phí ship).
  - **Đọc `site_settings` an toàn trong DB function:** chỉ nhận `jsonb_typeof(value) = 'number'` (ép numeric → bigint, clamp ≥ 0), bọc `begin ... exception when others then null end`, thiếu/sai kiểu → fallback mặc định — không để dữ liệu cấu hình hỏng biến thành lỗi `INTERNAL` của `create_order`.
- **Lý do:** Chốt hết hằng số còn để mở, backend/frontend không cần hỏi lại; hành vi lỗi tham số an toàn, không 500.
- **Hệ quả:** Hằng số đặt trong `src/server/constants.ts` (hoặc `src/lib/validators/constants.ts` dùng chung); test unit cho sanitize tham số + tính phí.

## D-027 — Chia sẻ helper thuần client-safe, `safeRedirectPath`, Suspense trong layout & hoàn thiện contract

- **Ngày:** 2026-12-22
- **Quyết định:**
  - **Module client-safe trong `src/server/lib/**`:** frontend được import chỉ đọc `pricing.ts`, `order-status.ts`, `order-code.ts`, `mask.ts`, `media-url.ts`, `filter-escape.ts` (module thuần, không `server-only`, không cookie/secret, chỉ dùng `NEXT_PUBLIC_*`). `order-access.ts` đánh dấu `import "server-only"` (dùng `ORDER_ACCESS_SECRET`). Không đổi nơi đặt file (giữ `src/server/lib/**` do backend sở hữu) để tránh churn ownership.
  - **Chống open redirect:** helper `isSafeInternalPath(path)` + `safeRedirectPath(next, fallback = '/account')` đặt tại `src/lib/validators/common.ts` (dùng chung server); chỉ chấp nhận đường dẫn nội bộ: bắt đầu `/`, không `//`, không `/\`, không `\`, không ký tự điều khiển, và kiểm tra `new URL(path, 'https://internal.invalid').origin === 'https://internal.invalid'`. `loginSchema` có `next?`; `/login` đọc `next` từ `searchParams` (truyền vào form → input ẩn) và `signIn` **luôn** validate lại bằng `safeRedirectPath` trước khi trả `redirectTo`.
  - **Suspense trong layout (Cache Components):** theo Next 16 docs (`loading.md`/`layout.md`), `loading.tsx` cùng segment **không** bọc `layout.tsx` cùng cấp — layout đọc dữ liệu uncached/runtime (`cookies()`/`headers()` qua `getCurrentUser()`) phải **tự bọc `<Suspense>`**. `admin/layout.tsx` và `(shop)/account/layout.tsx` dùng pattern `<Suspense fallback={skeleton}><AdminGuard|AccountGuard>{children}</AdminGuard></Suspense>` (component async gọi `requireAdmin()`/`requireUser()`); `(shop)/layout.tsx` giữ static shell — `SiteHeader` dùng link tĩnh `/account` + số lượng giỏ từ client `useCart`, `SiteFooter` đọc `site_settings` đã cache (không runtime API).
  - **`/cart` lấy phí ship dự kiến:** `(shop)/cart/page.tsx` là Server Component đọc `getSiteSettings()` (cached) rồi truyền `siteSettings` cho client `CartView`; client tính phí dự kiến bằng `computeShippingFee(subtotalDongHopLe, siteSettings)` (import client-safe `@/server/lib/pricing`). Phí cuối cùng luôn do `previewCheckout`/`createOrder` xác nhận từ DB.
  - **Hoàn thiện contract (QA gate):** `adminProductFiltersSchema`; helper `filter-escape.ts` (`escapeIlike`, `escapePostgrestOrValue`, `sanitizeSearchQuery`) cho `q` ở shop/admin; `upsertProduct`/`setProductActive`/`deleteProduct` gọi thêm `updateTag('brands')` (bộ lọc thương hiệu phụ thuộc sản phẩm active) và trả `NOT_FOUND` khi `id` không tồn tại; `upsertCategory`/`upsertBrand`/`deleteCategory`/`deleteBrand` xóa ảnh/logo cũ khỏi Storage khi thay/bỏ/xóa; `uploadMedia` kiểm tra magic bytes; `create_order` trả `TOKEN_CONFLICT` khi `client_token` thuộc chủ thể khác; hoàn kho theo `order by product_id`; type domain đầy đủ ở `src/types/domain.ts` + `OrderView` (`src/lib/format/order-view.ts`) cho component `order-summary`.
  - **E2E & `notFound()` dưới streaming:** `notFound()` request-time có thể trả HTTP 200 kèm UI 404 (`noindex`) → E2E assert UI 404, không assert status 404.
  - **Rủi ro chấp nhận ở MVP:** `create_order` công khai không rate-limit (spam đơn giữ kho, `mock_online` `paid` không thanh toán thật) — ghi nhận cải tiến sau.
- **Lý do:** Tránh lỗi blocking-route của Cache Components ở layout, đóng lỗ hổng open redirect, frontend dùng được helper thuần mà không phá ownership, đồng bộ contract sau QA.
- **Hệ quả:** Cập nhật `docs/ARCHITECTURE.md` mục 1, 2, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15; `D-021`, `D-022`, `D-023`, `D-024`, `D-026` được chỉnh tương ứng (cookie format, magic bytes, chặn trên cài đặt, biến env service role, `TOKEN_CONFLICT`).

## D-028 — `PublicOrder.items` dùng đủ `OrderItemSnapshot` (gồm `id`, `productId`)

- **Ngày:** 2026-12-23
- **Quyết định:** `lookupOrder` trả `PublicOrder.items` đúng type `OrderItemSnapshot[]` (gồm `id`, `productId`, `productName`, `productPrice`, `quantity`, `lineTotal`) bằng cách select thêm `order_items.id, order_items.product_id`. Các trường bị loại khỏi `PublicOrder` vẫn là `id` đơn, `userId`, `note`, `updatedAt`, `phone`, `email` gốc; `id`/`productId` của dòng hàng chỉ là UUID kỹ thuật, không phải dữ liệu cá nhân và không mở quyền truy cập nào khác.
- **Lý do:** `src/types/domain.ts` định nghĩa `PublicOrder` là `Omit<OrderDetail, ...>` nên `items` kế thừa `OrderItemSnapshot[]`; mapping `items[{productName,...}]` trong bảng §6.2 của `ARCHITECTURE.md` mâu thuẫn với type này và gây lỗi typecheck T-302. Giữ type đã QA ở T-207 và map đầy đủ là thay đổi nhỏ nhất, không phá `OrderView`/`toOrderView`.
- **Hệ quả:** Ghi chú trong `ARCHITECTURE.md` §6.2 hiểu danh sách `items[...]` là các trường hiển thị chính; contract type `PublicOrder` vẫn là nguồn sự thật. Không thêm dữ liệu nhạy cảm.

## D-029 — Upsert sản phẩm và ảnh trong một DB transaction

- **Ngày:** 2026-12-23
- **Trạng thái:** Accepted (migration T-404 đã push hosted và local=remote; runtime ACL/rollback/concurrency còn cần integration test).
- **Quyết định:** `upsertProduct` gọi `public.admin_upsert_product(p_product jsonb)` qua Supabase server client có JWT. RPC `security definer`, `search_path = ''`, chỉ grant `EXECUTE` cho `authenticated`, kiểm tra `public.is_admin()` bên trong, và ghi `products` cùng đồng bộ `product_images` trong một transaction. Action tiếp tục validate `productInputSchema` bằng Zod; response lỗi RPC/SQL được map về `ActionResult` an toàn (`SLUG_TAKEN`, `NOT_FOUND`, field validation, hoặc `INTERNAL`). Chỉ sau commit mới dọn object Storage bị bỏ (best-effort) và gọi `updateTag` cho products/brands/slug mới + slug cũ khi đổi.
- **Lý do:** QA T-404 phát hiện cách ghi trực tiếp hiện tại có thể commit hàng sản phẩm rồi lỗi khi đồng bộ ảnh; action trả fail và không invalidate cache nhưng dữ liệu đã đổi. PostgreSQL transaction là nơi duy nhất có thể nguyên tử hóa ghi nhiều bảng DB; Storage là dịch vụ ngoài transaction nên phải xử lý hậu commit.
- **Phương án cân nhắc:** (1) RPC atomic cho hai bảng DB, chọn vì rollback toàn bộ khi DB ghi ảnh lỗi và logic vẫn ở cùng Supabase/Postgres/RLS; (2) action tự bù trừ/rollback thủ công, không chọn vì có thêm trạng thái lỗi/race và không thể đảm bảo rollback an toàn khi request mất kết nối; (3) cố gắng gộp Storage vào transaction, không khả thi vì object Storage không tham gia transaction Postgres.
- **Ranh giới MVP:** Không thêm bảng outbox/job/retry cho Storage. Nếu Storage remove lỗi, DB commit vẫn thành công, action log lỗi server và chấp nhận object mồ côi; nếu upload mới rồi form không save thì cũng có thể orphan như D-024. `setProductActive`/`deleteProduct` giữ mutation trực tiếp được admin server check + RLS/FK bảo vệ; chỉ product upsert cần transaction multi-table này.
- **Hệ quả:** Backend tạo migration mới nối tiếp migration đã áp dụng (không rewrite migration cũ), thêm integration test RPC/RLS/rollback, và đổi `upsertProduct` sang RPC. Contract đầy đủ, shape JSON, lỗi, cache và acceptance nằm tại `docs/ARCHITECTURE.md` §5.7/§6.2. Lỗi mạng có kết quả commit không xác định vẫn có thể trả `INTERNAL`; không báo thành công, cache có thể chờ TTL nếu action không nhận được response để invalidate.

## D-030 — Giỏ hàng lưu snapshot `stock`/`isActive` (optional) trong `CartLine`; phân loại dòng `/cart` thành `isInvalid` vs `needsConfirmation`

- **Ngày:** 2026-12-24
- **Trạng thái:** Accepted — quyết định của user (chốt sau khi T-315 BLOCKED 2/2); boss mở lại T-313/T-315 với AC mới theo contract này.
- **Bối cảnh:** T-315 (`/cart`) FAIL QA lần 2/2 vì `needsConfirmation` trong `cart-view.tsx` chỉ coi dòng cần xác nhận khi **thiếu cả** `stock` và `isActive`; thiếu một trường, hoặc `stock` không hợp lệ (NaN/số âm/không nguyên/không phải số) không được cảnh báo nhất quán. Nguyên nhân gốc: type `CartLine` trong `ARCHITECTURE.md` không có `stock`/`isActive`, nên mỗi phần code tự đoán shape.
- **Quyết định:**
  1. **`CartLine`** (mục §6.0) bổ sung 2 trường **optional**: `stock?: number; isActive?: boolean`. Đây là **snapshot tham khảo** tại lần xem/thêm sản phẩm gần nhất (`add-to-cart-form` truyền `product.stock` và `isActive: true`), **không** đồng bộ server; giỏ cũ trong localStorage không có 2 trường vẫn hợp lệ khi đọc. `stock` = số nguyên an toàn ≥ 0; `isActive` = boolean.
  2. **Quy tắc chuẩn hóa (chốt):** "dữ liệu snapshot không hợp lệ" = **thiếu (`undefined`)**. `stock` hợp lệ ⇔ `typeof stock === "number" && Number.isSafeInteger(stock) && stock >= 0`; `isActive` hợp lệ ⇔ `typeof isActive === "boolean"`; sai kiểu → `undefined`. Áp dụng cả khi ghi localStorage (`use-cart.ts`), khi đọc (`parseSnapshot`), và phòng thủ ở `cart-view.tsx`.
  3. **`addItem`** có **một** chữ ký: `addItem(item: CartLine): void` (bỏ tham số thứ hai `stock?`); snapshot nằm trong `item.stock`/`item.isActive`. `stock` hợp lệ → clamp số lượng ≤ `min(99, stock)`; `stock === 0` hoặc `isActive === false` → không thêm dòng mới, dòng đã có chỉ cập nhật snapshot và giữ nguyên `quantity` (không tăng/không xóa — `/cart` cảnh báo); dòng đã có bình thường → ghi đè snapshot mới nhất và clamp `min(stockLimit, quantityHiệnCó + quantityGửi)`.
  4. **`/cart`:** `isInvalid` (không tính tạm tính/phí ship, hiện lý do, có nút xóa): `productId` không UUID; `slug`/`name` rỗng hoặc > 120; `unitPrice` không phải số nguyên dương an toàn; `quantity` không phải số nguyên 1–99; `isActive === false` (ưu tiên trước stock) → "đã ẩn"; `stock` (hợp lệ) ≤ 0 → "hết hàng"; `stock` (hợp lệ) < `quantity` → "chỉ còn N". `needsConfirmation` (`isInvalid = false`, **vẫn tính** vào tạm tính): `stock === undefined` **hoặc** `isActive === undefined` (chỉ cần thiếu **một** trong hai); hiển thị cảnh báo trung tính "Tình trạng còn hàng sẽ được xác nhận ở thanh toán." (không tô lỗi). CTA `/checkout` disable khi giỏ rỗng / không còn dòng hợp lệ / còn dòng `isInvalid`; dòng `needsConfirmation` không chặn CTA.
  5. **Dữ liệu cuối** luôn do `previewCheckout`/`createOrder` (server) xác nhận từ DB; snapshot chỉ để cảnh báo sớm ở `/cart`.
- **Lý do:** Đóng nguyên nhân gốc (contract thiếu trường → mỗi file tự đoán), quy tắc "sai kiểu = thiếu" an toàn/fail-visible, giỏ cũ không bị mất, không thêm dịch vụ/query server nào, không đổi schema DB.
- **Phương án cân nhắc:** (1) snapshot `stock`/`isActive` optional trong localStorage — chọn; (2) gọi `previewCheckout` ngay ở `/cart` để có dữ liệu thật — không chọn vì thêm round-trip server + phụ thuộc mạng ở trang giỏ, ngoài phạm vi MVP; (3) lưu timestamp snapshot rồi coi là thiếu khi cũ — không chọn vì thêm phức tạp, chưa cần.
- **Hệ quả / file cần sửa:**
  - **backend** (làm trước, 1 file): `src/types/domain.ts` — thêm `stock?: number; isActive?: boolean` vào `CartLine`.
  - **frontend** (sau khi backend xong): `src/hooks/use-cart.ts` (chữ ký `addItem(item: CartLine)`, chuẩn hóa snapshot khi đọc/ghi, dedupe giữ snapshot dòng đầu), `src/components/shop/add-to-cart-form.tsx` (truyền `stock` + `isActive: true` khi gọi `addItem`), `src/components/shop/cart-view.tsx` (phân loại dòng đúng mục 4, bỏ `as CartLine & {stock?: unknown; isActive?: unknown}`), `src/components/shop/cart-line-item.tsx`/`cart-summary.tsx` chỉ sửa nếu cần.
  - **Không** đổi `src/server/**`, schema DB, hay `ProductDetail`. Không cần field `isActive` trên `ProductDetail` vì `/product/[slug]` chỉ render sản phẩm đang active.
  - T-315 được **mở lại với AC mới** (contract/AC thay đổi có chủ đích theo quyết định user, không phải retry mù cùng nội dung); chi tiết mục §6.0, §7.2 (`/cart`), §9.4 (`hooks/`, snapshot giỏ hàng) trong `docs/ARCHITECTURE.md`.

## D-031 — Môi trường test riêng cho integration/E2E; push seed hosted

- **Ngày:** 2026-12-24
- **Trạng thái:** Accepted — quyết định của user sau khi T-404 và T-315 BLOCKED.
- **Quyết định:**
  1. **Supabase test project riêng:** tạo project Supabase thứ hai (không phải project hosted production) cho integration test/E2E; biến `SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY` (và `E2E_*`) điền trong `.env.local`, không commit. Backend push 3 migration (`202612220001`, `202612220002`, `202612230001`) lên project test khi có env, rồi chạy integration test (mở rộng **T-503**) làm bằng chứng runtime cho T-404 (ACL/RPC `admin_upsert_product`, rollback transaction, concurrency, `SLUG_TAKEN`/`NOT_FOUND`/`IMAGE_PATH_IN_USE`/`CATEGORY_NOT_FOUND`/`BRAND_NOT_FOUND`) và cho T-203 (`create_order`/RLS). Chỉ đóng T-404 sau khi có bằng chứng; **không** gửi lại worker theo retry cap, **không** test mutation trên hosted production.
  2. **Push `supabase/seed.sql` lên hosted** (project Aimbot hiện tại) được user đồng ý ngày 2026-12-24 — chỉ upsert idempotent, không reset. Agent `backend`/`boss` không chạy được `npx supabase` do guardrail permission shell → user chạy file seed trong Supabase Dashboard → SQL Editor (đúng `docs/DEPLOYMENT.md` §3); số liệu kỳ vọng ghi ở `docs/TASKS.md` T-204.
  3. **Thứ tự ưu tiên** user chọn: mở lại T-315 → T-316 (`/checkout`) → T-504 (SEO/polish) → Phase 5 (T-503/T-501/T-502) → Phase 6 (chỉ deploy khi user duyệt).
- **Hệ quả:** `docs/TASKS.md` cập nhật T-204 (ghi chú push), T-313/T-313b/T-315 (mở lại theo D-030), T-404 (quyết định test project), T-503 (bổ sung bằng chứng runtime T-404). Không đổi code/schema.

## D-032 — Cấp quyền Supabase CLI cho backend + nạp env từ `.env.local`

- **Ngày:** 2026-12-24
- **Trạng thái:** Accepted — yêu cầu user ("sửa backend.md cho phép npx supabase + cung cấp access token / DB password qua biến môi trường, không gửi vào chat").
- **Quyết định:**
  1. `.opencode/agents/backend.md`: cho phép shell `npx supabase*` và `npm run supabase*` (thay cho việc user phải chạy SQL thủ công qua Dashboard). Guardrail: chỉ ghi lên **Supabase test project** (ref suy ra từ `SUPABASE_TEST_URL`); không chạy lệnh ghi lên hosted `zsafhyhuqikbmozsvvhz` nếu task/user không đồng ý rõ; không `db reset` remote; không echo/in secret; không truyền `--password` trên command line.
  2. **`scripts/supabase.mjs`** + script npm `supabase`: wrapper `npm run supabase -- <lệnh supabase>` — nạp `.env.local` vào `process.env` của tiến trình con CLI rồi chạy local `node_modules/supabase` CLI. Script không in giá trị env; secret nằm trong `.env.local` (gitignored), không gửi qua chat.
  3. **Biến môi trường mới (chỉ local/agent, không đưa lên Vercel):** `SUPABASE_ACCESS_TOKEN` (access token / scoped token của Supabase CLI), `SUPABASE_DB_PASSWORD` (mật khẩu DB của project đích — với T-404/T-503 là test project), tùy chọn `SUPABASE_YES=true`. Đã ghi tên + mô tả vào `.env.example`.
  4. **`vitest.config.ts`** nạp `.env.local` vào `process.env` và include `tests/integration/**/*.test.ts` để T-503 chạy/skip theo env test; **`playwright.config.ts`** nạp `.env.local` để `E2E_*` hoạt động ở T-501/T-502. `.gitignore` thêm `supabase/.temp/`. `devops` được quyền sửa `scripts/**`.
- **Hệ quả:** User chỉ cần điền các biến vào `.env.local` (không gửi chat) và `/reload`; backend tự push migrations/seed lên test project rồi chạy integration test làm bằng chứng T-404. Không đổi code ứng dụng/schema.

## D-033 — Storefront khối nội dung Phase 7: banner, featured groups, editorial, shell dùng chung

- **Ngày:** 2026-12-25
- **Trạng thái:** Proposed — `architect` đề xuất trong T-701; chờ `boss`/user review trước khi giao task triển khai (Phase 7).
- **Bối cảnh:** Yêu cầu user 2026-12-25 làm mới trang chủ + header/footer dùng chung theo tinh thần ảnh tham khảo ATK (chỉ bố cục/tương tác, không sao chép nhận diện), quản lý nội dung trong `/admin`; giữ single-vendor, MVP, không thêm dịch vụ ngoài.
- **Quyết định đề xuất:**
  1. **Tận dụng bảng hiện có:** danh mục tiếp tục `categories`; `products.is_featured` + `products_active_featured_idx` giữ nguyên cho sort `featured` ở `/shop` và cho fallback khi chưa cấu hình curated groups. Không đổi schema bảng hiện có ngoài phần `orders` cho voucher (D-034).
  2. **Bảng mới (additive migration nối tiếp `202612240001`):** `home_banners`, `featured_groups`, `featured_group_products`, `editorial_posts` (chi tiết §3.11–§3.14 của `docs/ARCHITECTURE.md`, gồm CHECK, FK, index, RLS). Timestamps UTC; tiền VND lưu `bigint`; trạng thái `text` + CHECK (D-020).
  3. **Thứ tự & curated:** featured group sắp theo `featured_groups.sort_order, id`; sản phẩm trong nhóm sắp theo `featured_group_products.sort_order, product_id`; một sản phẩm chỉ xuất hiện một lần trong cùng nhóm (PK `(group_id, product_id)`); giới hạn mềm 12 sản phẩm/nhóm áp ở validator.
  4. **Nội dung tĩnh:** cam kết dịch vụ/trust là nội dung tĩnh trong code (frontend), không bảng CMS; liên kết footer lấy `site_settings` hiện có + link nội bộ cố định; header promo (text + href) đọc từ 2 key mới `promo_nav_text`, `promo_nav_href` trong `site_settings`.
  5. **Ảnh:** dùng bucket `media` hiện tại; prefix mới `banners/`, `editorial/`; `uploadMedia` mở rộng `kind` với 2 giá trị này; `getMediaUrl` giữ nguyên; nén/OG không thêm.
  6. **Editorial body:** plain text + Markdown tối giản (đoạn, heading 2/3, in đậm/nghiêng, danh sách, link nội bộ, quote), render an toàn không dùng `dangerouslySetInnerHTML` từ input không kiểm soát; không hỗ trợ raw HTML; draft không lộ ra storefront (kể cả có slug đoán được).
  7. **Cache/invalidation:** query public mới dùng `"use cache"` + `cacheLife('minutes')`; tag chi tiết theo §10 bổ sung; admin CRUD gọi `updateTag` sau khi ghi thành công.
- **Phương án cân nhắc:** (a) bảng curated riêng cho featured — chọn vì hỗ trợ nhóm + thứ tự tường minh; (b) chỉ dùng `products.is_featured` + thêm cột `featured_sort` vào `products` — không chọn vì không nhóm được và phình bảng sản phẩm; (c) CMS ngoài (Sanity/Contentful) — không chọn vì thêm dịch vụ ngoài, trái ràng buộc MVP.
- **Hệ quả:** Backend tạo migration + RLS + validator/action/query/types theo §3.11–§3.14, §6.5–§6.7, §10, §12; frontend tạo page map theo §7.5–§7.6. Không sửa migration đã áp dụng. Không tự ý đổi thứ tự hiển thị `/shop` hiện tại.

## D-034 — Voucher giảm theo phần trăm tại checkout (đề xuất MVP)

- **Ngày:** 2026-12-25
- **Trạng thái:** Accepted — boss/user chốt 4 rule voucher ngày 2026-12-26 (chi tiết tại "Quyết định được chốt" cuối mục).
- **Bối cảnh:** T-701 yêu cầu voucher giảm %, dùng tại checkout; rule cụ thể chưa được user chốt. Cần proposal đơn giản, an toàn, dễ kiểm thử.
- **Quyết định đề xuất:**
  1. **Giá trị giảm:** `discount_percent` là số nguyên `1..100`. `discount_amount = min(subtotal * discount_percent / 100 floored về đồng, max_discount nếu có)`; `discount_amount <= subtotal` (không âm, không vượt quá tiền hàng). Tiền tính bằng `numeric`/`bigint` trong DB, không dùng float JS để tính cuối cùng.
  2. **Base tính giảm & phí ship:** áp dụng trên **subtotal** (tổng `COALESCE(sale_price, price) * quantity` của các dòng hợp lệ theo giá hiện tại trong DB), **trước** phí ship; không giảm phí ship. Công thức mới: `total = subtotal - discount_amount + shipping_fee`.
  3. **Điều kiện áp dụng:** `min_subtotal >= 0` (mặc định 0); voucher phải `is_active = true` và `starts_at <= now() < ends_at`; `usage_limit` tổng là tùy chọn (`null` = không giới hạn), kiểm tra `usage_count < usage_limit`; `usage_count` tăng 1 trong cùng transaction tạo đơn; snapshot `voucher_id`, `voucher_code`, `voucher_discount_percent`, `discount_amount` vào `orders` (giữ được kể cả khi voucher bị xóa/disable sau này; FK `ON DELETE SET NULL`).
  4. **Giới hạn theo khách:** tài khoản đã đăng nhập dùng tối đa 1 lần/voucher (bảng `voucher_redemptions` + partial unique `(voucher_id, user_id)`); **guest** chỉ chịu giới hạn tổng `usage_limit` — chưa có định danh ổn định, không lưu SĐT/hash ở MVP (đây là **điểm cần chốt** vì dễ lạm dụng). Một đơn chỉ nhận 1 voucher, không stacking.
  5. **Nguyên tắc tin cậy:** `previewCheckout(items, voucherCode?)` và `createOrder` nhận **code** (không nhận số tiền/percent/total). Cả hai tính lại từ DB; `createOrder` gọi RPC `create_order` (mở rộng) transaction: khóa sản phẩm theo `product_id` → tính subtotal hiện tại → khóa voucher `FOR UPDATE` → kiểm tra active/window/min_subtotal/limit/tài khoản → tính discount → ghi order + items + `voucher_redemptions` + tăng `usage_count` + trừ kho. Bất kỳ lỗi nào rollback toàn bộ. Hủy đơn **không** hoàn lượt voucher trong MVP (điểm cần chốt).
  6. **Preview cũng là tham khảo:** preview có thể thành công nhưng `createOrder` thất bại do tranh chấp lượt cuối; RPC trả mã lỗi rõ để UI báo lại. Idempotency `client_token` giữ nguyên: retry cùng token trả lại đơn cũ, không tăng lượt lần 2 (từng lỗi được rollback nên không tăng usage_count).
  7. **Voucher admin CRUD:** bật/tắt `is_active`; xóa chỉ khi chưa có redemption, hoặc chuyển sang disable thay vì xóa cứng (điểm cần chốt; đề xuất disable-only nếu đã có đơn).
  8. **UI hiển thị:** checkout nhập mã → áp dụng → hiển thị dòng giảm giá; thay đổi giỏ/bước checkout làm preview cũ hết hiệu lực và tự tính lại; `CheckoutSummary` bổ sung `discountAmount`, `voucher` (nullable) và `total` sau giảm; `OrderDetail` bổ sung voucher snapshot.
- **Quyết định được chốt (boss/user, 2026-12-26):**
  1. **Guest:** chỉ chịu global `usage_limit`; **không** giới hạn theo SĐT/email (không lưu định danh guest).
  2. **Hủy đơn:** **không** hoàn lượt voucher trong MVP (`usage_count` không giảm, `voucher_redemptions` không xóa khi `cancelled`).
  3. **Voucher đã có redemption:** **disable-only** — không cho xóa cứng (action `deleteVoucher` trả `VOUCHER_IN_USE`).
  4. **Sửa voucher sau khi có redemption:** khóa các trường tài chính (`code`, `discount_percent`, `min_subtotal`, `max_discount`); chỉ cho bật/tắt `is_active`, sửa `starts_at`/`ends_at`, và tăng `usage_limit` (≥ `usage_count` hiện tại).
- **Hệ quả:** Backend: migration mới (bảng `vouchers`, `voucher_redemptions`, cột `orders` mới + đổi CHECK `total`), thay RPC `create_order`, validators `voucherSchema`, action `previewCheckout`/`createOrder` mở rộng, admin actions; frontend: checkout UI. Chi tiết §3.15–§3.17, §5.8, §6.5–§6.7, §12 của `docs/ARCHITECTURE.md`.

## D-035 — Giảm token agent: graphify CLI bắt buộc + Ponytail tinh chỉnh cho aimbot

- **Ngày:** 2026-12-26
- **Trạng thái:** Accepted — user yêu cầu: "cho ai agent dùng graphify, làm rule cho các agent... giảm nhiều input token nhất mà vẫn hoàn thành công việc với chất lượng hiện tại; tải Ponytail và tinh chỉnh cho phù hợp project để tránh xung đột".
- **Quyết định:**
  1. **Graphify qua CLI, không thêm MCP:** giữ graph đã có tại `graphify-out/`; không thêm graphify MCP server để tránh schema/tool description chiếm context mọi session (chỉ giữ `chrome-devtools` MCP hiện có). Thêm script `npm run graphify:update` (`graphify update .`).
  2. **Rule + permission theo vai trò:** `AGENTS.md` mục 10 + mỗi `.opencode/agents/*.md` có quy tắc graphify-first (lệnh terse `def/callers/callees/chain/importers/tests/outline` hoặc `query`), chỉ đọc dòng được trỏ tới, không đọc toàn bộ `graph.json`/`GRAPH_REPORT.md`, fallback `rg`/Read khi graph thiếu/cũ/lỗi. `boss/backend/frontend/devops` được `graphify *` + `npm run graphify*`; `qa/architect` chỉ lệnh đọc-only. Boss bắt buộc chèn dòng nhắc graphify + tiết kiệm code vào mọi prompt subagent.
  3. **Cập nhật graph sau task:** worker không tự chạy update; `boss` chạy `npm run graphify:update` sau khi task DONE/commit; `devops` được cập nhật khi cần regenerate/report. `graphify-out/graph.json`, `manifest.json`, `GRAPH_REPORT.md`, `cost.json` được commit; cache/backup/file tạm + `graph.html` được ignore để tránh churn repo.
  4. **Plugin graphify:** sửa warning `import/no-anonymous-default-export`; reminder nhắc lệnh terse + không đọc whole graph (không backtick/`$()` để tránh lỗi shell).
  5. **Ponytail bản địa hoá:** lấy từ `DietrichGebert/ponytail` (MIT, commit `c018488` 2026-12-14), rút gọn/tinh chỉnh tại `.opencode/skills/ponytail/SKILL.md` + tóm tắt trong `AGENTS.md` mục 11. Giữ thang giải pháp 6 bậc (bỏ code không cần, tái dùng code sẵn có, stdlib, dependency đã cài, 1 dòng, tối thiểu), nhưng **không** cài plugin/hook toàn cục, **không** dùng lệnh `/ponytail`, **không** bỏ QA gate/retry cap/định dạng báo cáo tiếng Việt. Bổ sung 1 dòng cuối báo cáo worker: "Đã bỏ qua/không kiểm tra: ..." + rủi ro.
  6. **Không cắt chất lượng:** validation Zod trust boundary, quyền admin/RLS, xử lý lỗi/mất dữ liệu, security, accessibility, font/dấu tiếng Việt, design/AC, test/verification (`lint`, `typecheck`, `test`, `build`, `test:e2e` khi task yêu cầu) giữ nguyên.
- **Hệ quả:** Agent khảo sát code dùng graphify trước khi grep/Read; worker chọn giải pháp nhỏ nhất đủ AC; `.opencode/**` + `graphify-out/**` thuộc phạm vi devops (sửa config/skill/plugin/graph); không thay đổi schema/hành vi ứng dụng.

## D-036 — Boss được chạy Supabase CLI / push migration hosted khi user duyệt rõ

- **Ngày:** 2026-12-26
- **Trạng thái:** Accepted — user yêu cầu rõ: "cho phép boss làm điều ấy cho t" (push migration Phase 7 lên Supabase hosted `zsafhyhuqikbmozsvvhz`).
- **Quyết định:**
  1. `.opencode/agents/boss.md`: thêm shell allow `npm run supabase*` và `npx supabase*` (trước đó chỉ `backend` có).
  2. `boss` được chạy Supabase CLI (kể cả `db push` migration lên hosted) **khi user đồng ý rõ ràng** cho từng đợt; vẫn cấm `db reset` remote, cấm in/echo secret hoặc truyền `--password` trên command line; dùng `npm run supabase -- <lệnh>` để nạp `.env.local` qua `scripts/supabase.mjs`; không đẩy seed hosted nếu user chưa duyệt riêng.
  3. Trước khi push: bắt buộc `migration list --remote` xác nhận đúng danh sách migration pending; nếu có migration ngoài dự kiến thì dừng, báo user. Sau push: kiểm tra lại `migration list --remote` Local=Remote và ghi bằng chứng (không gồm secret) vào `docs/TASKS.md`.
- **Hệ quả:** Quyền Supabase CLI không còn chỉ ở `backend`; guardrail "user duyệt rõ trước khi ghi hosted" giữ nguyên (D-032).


## D-037 — Chuyển workflow agent sang Codex, giữ OpenCode tạm thời

- **Ngày:** 2026-12-28
- **Quyết định:** Codex là môi trường làm việc chính. Giữ `AGENTS.md`, `docs/TASKS.md` và các docs hiện tại làm nguồn sự thật; cấu hình Codex ở `.codex/`, skills ở `.agents/skills/`. Giữ `.opencode/` làm fallback cho đến khi user xác nhận Codex smoke test PASS.
- **Model:** main thread/boss `gpt-6-luna` (`medium` theo yêu cầu mới của user), architect `gpt-6.3-astra` (`high`, có thể chọn `gpt-6.2-astra` nếu cần), backend và QA `gpt-6.2-sol` (`medium`), frontend và devops `gpt-6-luna` (`medium`). Frontend có thể dùng `gpt-6.1-terra` cho task screenshot/layout. QA chỉ review, backend và frontend viết test.
- **Lý do:** Giữ task board và QA/retry gate đang vận hành, đồng thời phân model theo quota và loại việc.
- **Hệ quả:** Codex agent prompts là chỉ dẫn ownership, không phải sandbox permission per-agent. Model provider và credentials là user-level config, không commit; xác minh model/runtime bằng Codex smoke trước khi xóa OpenCode config.
