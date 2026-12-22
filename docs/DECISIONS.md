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
