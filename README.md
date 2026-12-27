# aimbot

Website thương mại điện tử **single-vendor** bán gaming gear cho thị trường Việt Nam. UI tiếng Việt, giá VND; phong cách editorial cao cấp, responsive. Đây là MVP cá nhân/học tập, chưa tích hợp cổng thanh toán thật.

> **Trạng thái:** MVP hoàn tất Phase 0–7, QA Phase 7 PASS (T-706 — 7/7 US-P7; T-718/719/720 PASS), đã deploy Vercel production tại https://aimbotstore.vercel.app (commit `e7af7b8`; T-602/T-604 đang REVIEW — chờ user xác nhận smoke đăng nhập admin/đơn thật).

## Tính năng

- Storefront: trang chủ (banner hero nhiều slide theo lịch, nhóm sản phẩm nổi bật, bài editorial), header/footer dùng chung, tìm kiếm/lọc sản phẩm, trang chi tiết, giỏ hàng local, checkout guest hoặc user.
- Voucher giảm theo phần trăm tại checkout (preview server-side, giới hạn lượt/thời hạn/ngưỡng đơn, snapshot vào đơn).
- Đặt hàng COD, chuyển khoản ngân hàng, thanh toán online giả lập; server xác nhận giá/tồn kho.
- Theo dõi đơn bằng mã + số điện thoại; tài khoản khách hàng và lịch sử đơn.
- Admin: dashboard, sản phẩm/ảnh/specs, danh mục, thương hiệu, đơn hàng, cài đặt; quản lý banner, nhóm nổi bật, bài editorial, voucher.
- Auth Supabase, Postgres/RLS/RPC, Storage; SEO metadata, robots và sitemap.

## Stack

- Next.js 16.5.3 App Router, React 19, TypeScript strict
- Tailwind CSS v4, shadcn/ui (`base-nova`, Base UI)
- Supabase (Postgres, Auth, Storage), Zod
- Vitest (unit/integration) và Playwright (E2E)
- npm; triển khai mục tiêu Vercel

## Yêu cầu

- Node.js phiên bản LTS tương thích Next.js 16 và npm
- Supabase project riêng cho môi trường local/test; không dùng production để chạy test
- Các biến ứng dụng xem trong [`.env.example`](./.env.example)

## Cài đặt nhanh

```bash
npm install
```

Sao chép `.env.example` thành `.env.local` rồi điền thông tin Supabase phù hợp. Không commit hoặc chia sẻ `.env.local`; không đưa biến test/E2E lên production. Cấu hình migration, seed, tạo admin và Vercel xem [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

```bash
npm run dev
```

Mở `http://localhost:3000`. Đăng nhập admin chỉ khi tài khoản và project đã được cấu hình riêng. Repository không cung cấp thông tin đăng nhập/demo mặc định; tạo user và cấp role admin theo hướng dẫn deploy.

## Kiểm tra

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

- Integration tests tự skip nếu thiếu biến test cần thiết.
- Playwright E2E cần Supabase test project đã chuẩn bị, thông tin tài khoản `E2E_*` và port 3000 trống; tuyệt đối không trỏ test vào production.
- `npm run supabase -- <lệnh>` là wrapper Supabase CLI cho tác vụ phù hợp; xem quy tắc an toàn trong `docs/DEPLOYMENT.md` và D-032.

## Cấu trúc chính

```text
src/app/             Next.js routes (storefront, auth, admin)
src/components/      UI components
src/server/          server actions, queries, auth và helper
src/lib/             Supabase clients, validators, formatters
src/hooks/           client hooks, gồm giỏ hàng
supabase/            migrations và seed SQL
tests/                unit + integration tests
e2e/                 Playwright specs và helpers
docs/                PRD, kiến trúc, task board, decisions, deploy guide
```

## Tài liệu

- [PRD](./docs/PRD.md) — yêu cầu sản phẩm và user stories
- [Architecture](./docs/ARCHITECTURE.md) — kiến trúc, data model, contracts và ownership
- [Task board](./docs/TASKS.md) — tiến độ/acceptance/QA
- [Decision log](./docs/DECISIONS.md) — quyết định kỹ thuật/nghiệp vụ
- [Deployment](./docs/DEPLOYMENT.md) — Supabase, env, Preview, production, rollback
- [Agent instructions](./AGENTS.md) — workflow và ranh giới quyền

## Lưu ý Next.js 16

Next.js 16 có breaking changes. Trước khi sửa code Next.js, đọc hướng dẫn phù hợp trong `node_modules/next/dist/docs/` theo `AGENTS.md`.
