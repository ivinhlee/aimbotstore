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
