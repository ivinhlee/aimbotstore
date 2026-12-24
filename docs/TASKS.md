# aimbot — Task Board

> Đây là nguồn sự thật về tiến độ. `boss` cập nhật file này trước khi giao việc và sau mỗi vòng QA.

## Quy ước

- **Trạng thái:** `TODO` → `IN_PROGRESS` → `REVIEW` → `DONE` / `BLOCKED`.
- **attempts:** số lần gửi lại worker để sửa sau fail QA/build, tối đa `2/2`.
  - Fail lần 1 → gửi lại worker (`attempts: 1/2`).
  - Fail lần 2 → gửi lại worker lần cuối (`attempts: 2/2`).
  - Lần kiểm tra tiếp theo vẫn FAIL → dừng, `BLOCKED`, báo user.
- **Owner:** `boss` | `architect` | `backend` | `frontend` | `qa` | `devops`.
- Mỗi task phải có acceptance criteria kiểm chứng được + lệnh verify.
- Không tạo task mới cùng nội dung để lách retry cap; không hạ acceptance criteria/xóa test để pass.

### Mẫu task

```md
### T-XXX — Tên task
- **Owner:** backend
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Mục tiêu:** ...
- **Phạm vi/file:** ...
- **Acceptance criteria:**
  - [ ] ...
- **Verify:** `npm run lint`, `npm run typecheck`, ...
- **Ghi chú QA:** ...
```

---

## Phase 0 — Khởi tạo (DONE)

- [x] **T-001 — Scaffold Next.js + shadcn/ui**
  - **Owner:** main build agent (Phase 0 setup)
  - **Trạng thái:** DONE
  - **Kết quả:** Next.js 16.5.3 (App Router, `src/`), React 19.3.1, Tailwind 4.3.3, shadcn/ui `base-nova` (Base UI), lucide-react; scripts `lint`, `typecheck`; baseline `npm run lint`, `npm run typecheck`, `npm run build` PASS.
- [x] **T-002 — Bộ agent OpenCode + luật dự án + docs khung**
  - **Owner:** main build agent (Phase 0 setup)
  - **Trạng thái:** DONE
  - **Kết quả:** `.opencode/opencode.jsonc` (`default_agent: "boss"`), `.opencode/agents/{boss,architect,backend,frontend,qa,devops}.md`, `AGENTS.md`, `docs/{PRD,ARCHITECTURE,TASKS,DECISIONS}.md`, `README.md`; commit đầu tiên.

---

## Phase 1 — Đặc tả & kiến trúc (sẵn sàng cho vòng 1)

### T-101 — Hoàn thiện PRD & user stories
- **Owner:** architect
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (3/3 AC, QA `ses_d638b663fffemkS5ZVf6y55ngJ`). Minor M1–M6 đã xử lý trong `PRD.md`/`DECISIONS.md` (đồng bộ hành vi giỏ hàng khi hết hàng, chuẩn hóa SĐT, payment_status không chặn cứng theo order_status, bỏ "link chính sách" khỏi footer, bỏ cụm "ghi chú trong đơn" ở D-013 — trường `note` của khách vẫn giữ nguyên trong PRD/schema, SĐT không có ở form đăng ký). Các điểm kỹ thuật QA nêu được chuyển sang T-102 (`ARCHITECTURE.md`).
- **Mục tiêu:** Chốt phạm vi MVP, user stories, luồng chính, validation rules, trạng thái đơn/thanh toán; trả lời các câu hỏi mở ở mục 7 của `docs/PRD.md`.
- **Phạm vi:** `docs/PRD.md` (và `docs/DECISIONS.md` nếu cần ghi quyết định).
- **Acceptance criteria:**
  - [ ] Không còn câu hỏi mở chưa chốt (hoặc ghi rõ câu hỏi cần user quyết).
  - [ ] Mỗi tính năng MVP có user story + acceptance criteria kiểm chứng được.
  - [ ] Quy tắc giá/khuyến mãi, tồn kho, phí vận chuyển, trạng thái đơn/thanh toán được mô tả rõ.
- **Verify:** boss review tài liệu.

### T-102 — Chốt kiến trúc, data model, RLS & contract
- **Owner:** architect
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA (PASS lần 2, QA `ses_d6379f3f9ffehPCncigLDOLqIt`):** PASS 4/4 AC sau 1 lần sửa (fail lần 1: 3 major M1 layout/Suspense, M2 open redirect `next`, M3 import client-safe — architect đã sửa trong `ARCHITECTURE.md` + `DECISIONS.md`, thêm D-027). Nit mới n1–n9 boss đã xử lý trước khi chốt: header D-001→D-027, đồng bộ câu chặn trên cài đặt với PRD 5.11, `requireUser/requireAdmin` chỉ dùng page/layout/query còn action dùng `getCurrentUser()` + trả `ActionResult` (cột Quyền: user/admin), signature `getAdminProducts(filters)`/`getAdminOrders(filters)`, bổ sung `account/loading.tsx` vào cây + `account-shell` §9.4, làm rõ không query service role khi thiếu bằng chứng, thêm env test `SUPABASE_TEST_URL`/`SUPABASE_TEST_SERVICE_ROLE_KEY`, `timingSafeEqual` kiểm độ dài `sig`, `isSafeInternalPath` bọc `new URL` trong try/catch. QA cũng xác nhận `lint`/`typecheck`/`build` PASS; unit/E2E chưa chạy (chưa cài tooling — Phase 2).
- **Mục tiêu:** Hoàn thiện `docs/ARCHITECTURE.md`: schema cuối cùng, RLS, contract server actions/queries (input/output/lỗi), page map, cơ chế auth admin, upload ảnh, cách tạo đơn hàng an toàn.
- **Phạm vi:** `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`.
- **Acceptance criteria:**
  - [ ] Data model đầy đủ cột/kiểu/ràng buộc/index; RLS cho từng bảng.
  - [ ] Contract của mọi server action/query dùng trong MVP (kèm Zod schema mô tả).
  - [ ] Route map + thành phần UI chính + trạng thái loading/empty/error.
  - [ ] Phân định file ownership cho từng task code.
- **Verify:** boss review + chốt với user các câu hỏi cần thiết.

### T-103 — Chia task Phase 2–6 & test plan
- **Owner:** boss
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA (PASS lần 2, QA `ses_d635d743bffekv1eiLxC3wd3Xb`):** PASS after 1 lần sửa. Fail lần 1: thiếu task UI `/admin/settings` (US-A06) → boss thêm **T-417** (frontend, phụ thuộc T-411/T-402/T-406) + bổ sung phụ thuộc còn thiếu (T-406 ← T-206/T-207; T-501 ← T-311/T-312/T-314/T-318; T-502 ← T-414/T-415; T-503 ← T-201; T-504 ← T-311..T-417; T-202 ghi rõ "T-102, không cần chờ T-201"; T-207 ghi rõ T-201, T-202 khuyến nghị; T-205 thêm `NEXT_PUBLIC_SITE_URL`). Sau QA lần 2: bổ sung nốt T-501 ← T-318, T-504 ← T-315/T-316/T-412/T-413; chốt trước AC T-201 (`vitest run --passWithNoTests`; `playwright test --list` chấp nhận "no tests found"; `shadcn add` không sửa `globals.css`). QA xác nhận 45/45 task đủ Owner/Phạm vi/AC/Verify/Phụ thuộc, phủ 15/15 US, không xung đột ownership. **Lưu ý:** user chưa xác nhận các quyết định kỹ thuật (tắt Confirm email D-022, `ORDER_ACCESS_SECRET`, tên key Supabase) — không blocking, đã mặc định theo D-022/D-023/D-024; sẽ xác nhận khi T-205.
- **Kết quả:** Chia 45 task theo phase vào các mục Phase 2–6 bên dưới (T-201→T-211; T-301→T-304 + T-311→T-319; T-401→T-406 + T-411→T-417; T-501→T-505; T-601→T-603), mỗi task có owner/file/AC/verify/phụ thuộc/attempts; có checkpoint cuối mỗi phase; T-201 gồm test tooling + `.env.example` + shadcn; T-205 hướng dẫn user tạo Supabase project + cấu hình env; T-602 chờ user duyệt mới push/deploy.
- **Mục tiêu:** Từ PRD + kiến trúc đã chốt, tạo các task vertical slice cho Phase 2 (nền tảng Supabase + design system), Phase 3 (storefront), Phase 4 (admin), Phase 5 (QA/E2E/polish), Phase 6 (deploy Vercel) với acceptance criteria + lệnh verify.
- **Phạm vi:** `docs/TASKS.md`.
- **Acceptance criteria:**
  - [ ] Mỗi task có owner, file ownership, acceptance criteria, verify; đủ nhỏ cho 1 phiên worker.
  - [ ] Có task thiết lập test tooling (Vitest/Playwright) và `.env.example`.
  - [ ] Có task hướng dẫn user tạo Supabase project + cấu hình env.
- **Verify:** boss review; user xác nhận các quyết định cần thiết.

---

## Phase 2 — Nền tảng Supabase, tooling & design system

> Thứ tự: T-201 → (T-202 → T-203 → T-204 → T-205) ∥ (T-206 → T-207 → T-208 → T-209) → T-210 → T-211.
> Backend viết code nền tảng song song được với việc user tạo Supabase project sau T-204 (lint/typecheck/build không cần DB thật).

### T-201 — Dependencies, tooling config, `.env.example`, shadcn base
- **Owner:** devops
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA (PASS lần cuối, QA `ses_d5954348fffeSey9wKwBj9ytuP`):** PASS AC tooling: deps/scripts đủ, `next.config.ts` giữ `cacheComponents` + `partialPrefetching` + remotePatterns + bodySizeLimit 6mb; `playwright.config.ts` chỉ dùng `E2E_BASE_URL` (đã đóng Major lần 1); `.env.example` khớp §11 + `E2E_BASE_URL`, không secret thật; đủ 19 shadcn component; `test` 82/82, `lint`, `typecheck` PASS. `playwright --list` bị shell policy từ chối nhưng `npm run test:e2e` nạp config hợp lệ và báo "No tests found" (đúng vì `e2e/` chưa có spec — Phase 5). Nợ Minor: cảnh báo Vite `configLoader: 'native'` ở `vitest.config.ts` (cân nhắc `.mts` sau); `src/lib/utils.ts` re-export `cn` từ package `cn` (lệch mô tả AGENTS nhỏ).
- **Ghi chú QA (fail lần 1, QA `ses_d634e035effeXjOIYVn8yMpdK0`):** FAIL — Playwright dùng `NEXT_PUBLIC_SITE_URL` (có thể là production) cho cả `baseURL` và `webServer.url`, nên có rủi ro E2E chạy vào production thay vì dev server local. Đã sửa `playwright.config.ts` dùng `E2E_BASE_URL` (test-only, mặc định `http://localhost:3000`) cho `baseURL/webServer.url`; QA lần 2 xác nhận major đã đóng, chỉ chưa chạy `--list` do shell bị từ chối quyền.
- **Phụ thuộc:** T-102
- **Mục tiêu:** Cài toàn bộ dependency + cấu hình test/build + env template + bộ shadcn/ui cho Phase 2–5.
- **Phạm vi/file:** `package.json`, lockfile, `next.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `src/components/ui/**` (cài shadcn), `.gitignore` (nếu cần).
- **Công việc:**
  - Cài deps: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `server-only` (dev: `vitest`, `@playwright/test`).
  - Scripts: `test` (`vitest run --passWithNoTests` — chưa có test vẫn exit 0; hoặc `passWithNoTests: true` trong config), `test:watch` (`vitest`), `test:e2e` (`playwright test`).
  - `next.config.ts`: giữ `cacheComponents` + `partialPrefetching`; thêm `images.remotePatterns` cho Supabase Storage (`https://**.supabase.co/storage/v1/object/public/**`); `experimental.serverActions.bodySizeLimit: '6mb'`.
  - `vitest.config.ts`: alias `@/*` → `src/*`, environment node; `playwright.config.ts` (baseURL `http://localhost:3000`, webServer `npm run dev`, testDir `e2e`).
  - `.env.example`: đủ các biến theo `ARCHITECTURE.md` §11 (5 biến app + `ORDER_ACCESS_SECRET` + 4 biến E2E test + 2 biến integration test) — chỉ tên + mô tả + placeholder, **không** giá trị thật; ghi chú không commit `.env*`.
  - Cài shadcn theo §9.3: `button input textarea label select checkbox switch radio-group badge card table dialog alert-dialog dropdown-menu sheet separator skeleton sonner breadcrumb`.
- **AC:**
  - [ ] `npm run test` PASS (0 test hoặc 1 test mẫu pass — không fail vì thiếu test); `npx playwright test --list` khởi chạy không lỗi cấu hình ("no tests found" chấp nhận được vì `e2e/**` do backend sở hữu ở Phase 5).
  - [ ] `npm run lint`, `npm run typecheck`, `npm run build` PASS; `next.config.ts` không tắt cacheComponents.
  - [ ] `.env.example` khớp §11, không có secret thật; các component shadcn tồn tại trong `src/components/ui/`; không sửa `src/app/globals.css` (nếu `shadcn add` đòi sửa → dừng, báo boss để chuyển cho frontend T-210).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test`.

### T-202 — Migration 1: schema, index, trigger, view `catalog_products`, bucket `media`
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú setup:** `npx supabase migration list --remote` xác nhận migration `202612220001` và `202612220002` đều có local=`remote` (`202612220001`, `202612220002`); `npx supabase db push --dry-run --remote` trả `{"upToDate":true,"dryRun":true,"migrations":[],"message":"Remote database is up to date."}`. Migration đã đồng bộ hosted production.
- **attempts:** 1/2
- **Ghi chú QA:** FAIL lần 1 — static review PASS 7/8 AC; duy nhất runtime migration trên Supabase/SQL Editor + chạy lại idempotence chưa xác minh vì không có project test/env; không phát hiện lỗi SQL/static major.
- **attempts:** 0/2
- **Phụ thuộc:** T-102 (không cần chờ T-201)
- **Mục tiêu:** SQL tạo toàn bộ bảng/cột/CHECK/FK/index/trigger/view/bucket theo `ARCHITECTURE.md` §3, §5.5.
- **Phạm vi/file:** `supabase/migrations/202612220001_schema.sql`.
- **AC:**
  - [ ] Đủ 8 bảng `profiles`, `categories`, `brands`, `products`, `product_images`, `orders`, `order_items`, `site_settings` với đầy đủ cột/kiểu/CHECK/FK/index đúng §3.1–3.8 (tên constraint tường minh).
  - [ ] Trigger `set_updated_at()` (6 bảng) + `handle_new_user()` trên `auth.users` (security definer, `search_path = ''`) đúng §5.5.
  - [ ] View `public.catalog_products` (`security_invoker = true`) đúng cột §3.10; bucket `media` public + `file_size_limit` 5 MB + `allowed_mime_types` (JPEG/PNG/WebP).
  - [ ] SQL chạy được trên Supabase SQL Editor (idempotent/không lỗi cú pháp); ghi chú thứ tự chạy migration.
- **Verify:** QA đọc SQL đối chiếu §3; chạy thử trên Supabase test nếu có (`psql`/SQL Editor); `npm run lint`, `npm run typecheck`, `npm run build` (repo vẫn xanh).

### T-203 — Migration 2: RLS, grants, `is_admin()`, RPC functions
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 2/2
- **Ghi chú QA / xác nhận:** Theo quyết định Cách 1 của user, đóng `BLOCKED` sau migration đã áp dụng hosted: static review RLS/RPC PASS; `lint`/`typecheck`/`test`/`build`/`git diff --check` PASS; Supabase migration list xác nhận `202612220001`/`202612220002` có ở local+remote; dry-run trả `upToDate=true`. Runtime concurrency/RLS còn verify ở T-503 trước deploy production.
- **Ghi chú QA:** FAIL lần 1/2 — race idempotency đã được static fix; lần 3 QA (không còn retry) FAIL do shell/CI không chạy được `lint/typecheck/test/build/diff-check`, nên **BLOCKED theo retry cap**. Static review PASS các luồng RLS/RPC/idempotency. Không tiếp tục worker T-203; cần cấp quyền shell chạy lệnh hoặc thực thi migration/runtime trên Supabase test rồi xem lại.
- **Ghi chú hosted:** migration `202612220002` đã được xác nhận có ở remote; `npx supabase db push --dry-run --remote` trả `{"upToDate":true,"migrations":[],"message":"Remote database is up to date."}`. Ghi chú này xác nhận đồng bộ schema, không hủy BLOCKED QA/runtime.
- **Phụ thuộc:** T-202
- **Mục tiêu:** RLS + grants + storage policies (§4) và 4 DB functions (§5.1–5.4).
- **Phạm vi/file:** `supabase/migrations/202612220002_rls_functions.sql`.
- **AC:**
  - [ ] `is_admin()` + RLS policy từng bảng đúng bảng §4.2 (anon không đọc `orders`/`order_items`; `profiles` update chỉ `full_name, phone, updated_at`; `site_settings` ghi chỉ admin); grants đúng §3.1/§4.2; storage policies 4 policy bucket `media` §4.3.
  - [ ] `create_order` đủ 9 bước §5.1: validate defense-in-depth, idempotency `client_token` + `TOKEN_CONFLICT`, khóa `FOR UPDATE order by id`, kiểm tra active/tồn kho, tính tiền từ `site_settings` an toàn kiểu + fallback 30000/500000, trạng thái payment ban đầu, sinh mã `AB-YYYYMMDD-XXXX` retry ≤ 5, insert items + trừ kho `order by product_id`, trả `jsonb { ok, ... }`.
  - [ ] `admin_update_order_status` (ma trận D-012 + hoàn kho `order by product_id`), `admin_update_payment_status`, `admin_dashboard_stats` đúng §5.2–5.4; mọi function `security definer`, `set search_path = ''`, `revoke execute from public`, grant đúng role.
- **Verify:** QA review SQL; chạy thử trên Supabase test nếu có; `npm run lint`, `npm run typecheck`, `npm run build`.

### T-204 — `supabase/seed.sql`
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS static (QA `ses_d62f7b708ffelIzBxClHKQODcX`) — 9 settings, 5 categories, 5 brands, 12 sản phẩm, featured/sale/out-of-stock, slug/idempotent/no secret; chưa chạy runtime seed trên DB.
- **Ghi chú push hosted (2026-12-24):** User đồng ý push seed lên hosted. Backend đã rà seed đối chiếu schema (không lỗi, không sửa file) nhưng **không push được**: guardrail shell của `backend`/`boss` từ chối `npx supabase ...` (`permission.rejected`), không có `psql`/DB password. Còn lại: **user chạy `supabase/seed.sql` trong Supabase Dashboard → SQL Editor** (theo `docs/DEPLOYMENT.md` §3) hoặc mở quyền `npx supabase*` trong `.opencode/agents/*.md` rồi giao lại backend. Sau khi chạy kiểm tra: `site_settings`=9, `categories`=5, `brands`=5, `products`=12, `is_featured`=4, `sale_price not null`=1, `stock = 0`=1, join category/brand đủ 12, `shipping_fee`=30000, `free_shipping_threshold`=500000; chạy lại lần 2 phải không lỗi và số không đổi (idempotent).
- **attempts:** 0/2
- **Phụ thuộc:** T-202 (chạy được sau T-203)
- **Mục tiêu:** Dữ liệu seed chạy được nhiều lần (idempotent) cho dev/demo.
- **Phạm vi/file:** `supabase/seed.sql`.
- **AC:**
  - [ ] 9 key `site_settings` (giá trị mặc định PRD 5.10: `shipping_fee = 30000`, `free_shipping_threshold = 500000`, bank/hotline/email mẫu).
  - [ ] ≥ 4 danh mục (Mouse, Keyboard, Headset, Mousepad/Accessories), ≥ 4 thương hiệu, ≥ 10 sản phẩm demo (≥ 2 `is_featured`, ≥ 1 `sale_price`, ≥ 1 `stock = 0`, đủ loại specs); ảnh seed để trống (`imageUrl = null` → UI placeholder) hoặc ghi chú upload qua admin.
  - [ ] Idempotent (`on conflict ... do update/do nothing`); có comment ví dụ SQL gán admin theo PRD 5.8.
- **Verify:** QA review SQL; `npm run lint`, `npm run typecheck`, `npm run build`.

### T-205 — Hướng dẫn user tạo Supabase project + cấu hình env
- **Owner:** devops
- **Trạng thái:** DONE
- **Ghi chú QA / setup:** Project Aimbot hosted đã link; migrations 001/002 confirmed remote/up-to-date; `.env.local` đã tạo với placeholder/public values và secret local; `docs/DEPLOYMENT.md` ghi đầy đủ setup, secret không commit.
- **Ghi chú setup:** Supabase CLI đã cài vào project (`supabase@3.7.0`), project hosted đã link thành công: `Aimbot project (zsafhyhuqikbmozsvvhz)`, region Singapore. Chỉ hosted, không chạy Docker/local. Chưa chạy migration/pull/push/config/functions.
- **attempts:** 0/2
- **Phụ thuộc:** T-201, T-202, T-203, T-204
- **Mục tiêu:** Tài liệu từng bước để user tự tạo project Supabase, chạy migration/seed, tắt xác nhận email, tạo admin, điền `.env.local`; xác nhận tên biến key thực tế của Supabase.
- **Phạm vi/file:** `docs/DEPLOYMENT.md` (phần "Thiết lập Supabase (dev)"), `.env.example` (nếu cần điều chỉnh chú thích tên key).
- **AC:**
  - [ ] Hướng dẫn rõ: tạo project → SQL Editor chạy 2 file migration + seed (hoặc `supabase db push`) → Authentication → Providers → Email tắt "Confirm email" → tạo user qua `/register` rồi chạy SQL gán admin → copy URL + publishable key + service role/secret key + `ORDER_ACCESS_SECRET` + `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` khi dev) vào `.env.local` → `npm run dev`.
  - [ ] Ghi rõ key nào điền vào biến nào (publishable `sb_publishable_...`/legacy anon JWT; `SUPABASE_SERVICE_ROLE_KEY` = service_role legacy hoặc `sb_secret_...`), không đưa secret lên client/không commit `.env*`.
  - [ ] Có checklist xác nhận + cách kiểm tra kết nối; ghi rõ bước nào user làm, bước nào dev/agent làm.
- **Verify:** boss + QA đọc tài liệu; user làm theo và báo kết quả (hoặc user xác nhận đã có project + env trước Phase 3 E2E).

### T-206 — Supabase clients, `src/proxy.ts`, `constants.ts`, `auth.ts`
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d62f62634ffePobHSpz7UCYuQK`) — browser/server/public/admin/proxy/constants/auth đạt AC; lint/typecheck/test/build PASS.
- **attempts:** 0/2
- **Phụ thuộc:** T-201
- **Mục tiêu:** Lớp kết nối Supabase (browser/server/public/admin/proxy) + refresh session + helper auth server.
- **Phạm vi/file:** `src/lib/supabase/{client,server,public,admin,proxy}.ts`, `src/proxy.ts`, `src/server/constants.ts`, `src/server/auth.ts`.
- **AC:**
  - [ ] `client.ts` (browser), `server.ts` (`await cookies()`), `public.ts` (anon, không cookie — dùng cho `"use cache"`), `admin.ts` (service role + `import "server-only"`), `proxy.ts` (pattern `updateSession` copy cookies + headers cache) đúng §8 bước 3–4.
  - [ ] `src/proxy.ts` chỉ refresh session bằng `getClaims()` (không `getSession()`), `config.matcher` loại static/image/favicon; không redirect phân quyền.
  - [ ] `constants.ts`: phân trang, limits (§D-026), `DEFAULT_SITE_SETTINGS`, `ORDER_CODE_REGEX`; `auth.ts`: `getCurrentUser`/`requireUser`/`requireAdmin` đúng §6.3 (redirect/notFound).
  - [ ] Không đọc/log secret; `admin.ts` không bị import từ client component.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`.

### T-207 — Types domain + validators Zod + unit tests validators
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d62ebc9e5ffejcEt7n2gLudVvr`) — types/9 validators đầy đủ, redirect guards đúng, 5 test files/43 tests PASS; lint/typecheck/build PASS. Chờ QA gate cuối.
- **attempts:** 0/2
- **Phụ thuộc:** T-201, T-202 (khuyến nghị — để type `database.types.ts` khớp schema)
- **Mục tiêu:** Nguồn type dùng chung client/server + toàn bộ Zod schema §6.1 + test.
- **Phạm vi/file:** `src/types/database.types.ts`, `src/types/domain.ts`, `src/lib/validators/{common,auth,shop,checkout,product,category,brand,order,settings}.ts`, `tests/unit/validators/{common,checkout,product,shop,settings}.test.ts`.
- **AC:**
  - [ ] `domain.ts` đủ mọi type trong bảng §6.0 (`ActionResult`, `ErrorCode`, `OrderStatus`/`PaymentStatus`/`PaymentMethod`, `AuthUser`, `CategoryItem`, `BrandItem`, `SiteSettings`, `ProductCard`, `ProductDetail`, `ShopParams`, `CartLine`, `CheckoutLine`, `CheckoutSummary`, `OrderItemSnapshot`, `OrderSummary`, `OrderDetail`, `PublicOrder`, `AdminProductRow`, `AdminOrderRow`, `ProductAdminForm`, `AdminCategoryItem`, `AdminBrandItem`, `DashboardStats`).
  - [ ] Đủ 9 file validators đúng quy tắc §6.1 (kể cả `isSafeInternalPath`/`safeRedirectPath`, `parseShopParams`, `checkoutSchema` không nhận giá/phí/tổng, `adminProductFiltersSchema`, `siteSettingsSchema` chặn trên).
  - [ ] 5 file test §12.2 pass 100% (bao gồm 7 case open-redirect trong `common.test.ts`).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.

### T-208 — Server lib helpers (client-safe + `order-access`) + unit tests
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d62e44d7fffeqrlXRbzqGA51fC`) — 7 helper modules, 6 test files; lint/typecheck/test 65/65/build/diff-check PASS.
- **attempts:** 0/2
- **Phụ thuộc:** T-207
- **Mục tiêu:** Helper thuần dùng chung client/server + token cookie xác nhận đơn + test.
- **Phạm vi/file:** `src/server/lib/{pricing,order-status,order-code,mask,media-url,filter-escape}.ts`, `src/server/lib/order-access.ts` (`import "server-only"`), `tests/unit/lib/{pricing,order-status,order-code,order-access,filter-escape,mask}.test.ts`.
- **AC:**
  - [ ] Đúng đặc tả §6.3: `computeShippingFee` (ngưỡng 0 = không miễn phí), `ORDER_STATUS_TRANSITIONS`/`canTransition`/`getNextStatuses` khớp ma trận D-012, `buildOrderCode` (giờ VN, alphabet không `0 O 1 I`), `maskPhone`/`maskEmail`, `getMediaUrl`, `escapeIlike`/`escapePostgrestOrValue`/`sanitizeSearchQuery`, token `${orderCode}.${exp}.${sig}` HMAC-SHA256 base64url + verify timing-safe kiểm độ dài (timingSafeEqual không throw).
  - [ ] 6 module client-safe **không** có `server-only`/secret; `order-access.ts` có `server-only`, thiếu `ORDER_ACCESS_SECRET` → throw lỗi rõ.
  - [ ] 6 file test §12.2 pass.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.

### T-209 — Public cached queries (`queries/public.ts`)
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d62df6cd6ffejmDHW5Mla2TIG0`) — 7 public cached query, `createPublicClient`, fallback settings, filter/sort, tags; lint/typecheck/test/build/diff-check PASS.
- **attempts:** 0/2
- **Phụ thuộc:** T-206, T-207, T-208 (DB T-202–204 để chạy thật — có thể mock/không cần cho typecheck)
- **Mục tiêu:** 7 query công khai `"use cache"` + `cacheLife`/`cacheTag`, dùng `createPublicClient`.
- **Phạm vi/file:** `src/server/queries/public.ts`.
- **AC:**
  - [ ] Đủ 7 hàm §6.3: `getSiteSettings` (fallback D-026), `getCategories`, `getBrands` (chỉ brand có sản phẩm active), `getHomeData` (8+8+categories), `getShopProducts` (view `catalog_products`, filter q/category/brand/min/max, 4 sort, 12/trang, escape `q`, `count: 'exact'`), `getProductBySlug` (null nếu ẩn/không có; join ảnh + category + brand), `getRelatedProducts` (≤ 4).
  - [ ] Mỗi hàm có `"use cache"` + `cacheLife` + `cacheTag` đúng §10 (tags `site-settings`, `categories`, `brands`, `products`, `product:<slug>`); **không** dùng cookie/header/service role.
  - [ ] Map đúng type domain (`ProductCard`, `ProductDetail`, `CategoryItem`, `BrandItem`, `SiteSettings`); `params`/`searchParams` không đọc trong hàm cached (nhận tham số thuần).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review code đối chiếu §6.3/§10.

### T-209b — Sửa regex hotline trong public settings query
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (QA `ses_d5f122976ffeYhJvOLARKtM5um`) — regex khớp `siteSettingsSchema`, diff 1 dòng, cho phép "0900 000 000"; lint/typecheck/test 82/82/build PASS.
- **Phụ thuộc:** T-209
- **Mục tiêu:** `getSiteSettings()` phải đọc được hotline có khoảng trắng (seed `"0900 000 000"`).
- **Phạm vi/file:** `src/server/queries/public.ts`.
- **AC:**
  - [ ] Regex hotline trong `public.ts` khớp `siteSettingsSchema` (`/^[0-9+\s().-]{0,30}$/`) thay cho `/^[0-9+\\s().-]{0,30}$/`; không đổi hành vi khác.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review.

### T-210 — Design system: tokens, fonts tiếng Việt, root layout, format helpers
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 2/2
- **Ghi chú QA:** PASS browser recheck (QA `ses_d5d598c3bffey05YRL5KsogBDg`) — 3 font Vietnamese, 404/CTA, 375px no overflow; lint/typecheck/test 82/82/build PASS. `npm run lint`, `npm run typecheck`, `npm run build` đều PASS. Còn chưa xác minh trực quan trong browser (glyph rendering, contrast, responsive); giữ REVIEW đến khi hoàn tất kiểm tra này.
- **Lịch sử:** Ban đầu thiếu `src/app/global-error.tsx`; quyền frontend sau đó được giới hạn chính xác vào file này. Hai lượt sửa theo findings QA: bổ sung file/đúng font/copy, rồi bổ sung ký tự `ư` đứng độc lập.
- **Phụ thuộc:** T-201
- **Mục tiêu:** Nền tảng giao diện editorial: palette/tokens, 3 font Google có Vietnamese, root layout `lang="vi"`, format helpers.
- **Phạm vi/file:** `src/app/globals.css`, `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`, `src/app/global-error.tsx`, `src/lib/format/{money,date,labels,order-view}.ts`.
- **AC:**
  - [ ] Tokens theo §9.1 (obsidian/ivory/champagne/forest map vào biến shadcn, radius, container); nền ivory/chữ obsidian mặc định.
  - [ ] 3 font qua `next/font/google` `subsets: ["latin", "vietnamese"]`, `display: "swap"`, biến `--font-display/sans/mono`; `<html lang="vi">`; metadata mặc định (title template `%s | aimbot`, description, metadataBase từ `NEXT_PUBLIC_SITE_URL`).
  - [ ] `formatVND`, `formatDate`/`formatDateTime` (`Asia/Ho_Chi_Minh`), labels đủ 5 trạng thái đơn/3 thanh toán/3 phương thức, `OrderView` + `toOrderView(OrderDetail | PublicOrder)` đúng §6.0/§9.4.
  - [ ] Trang 404/error/global-error tiếng Việt, CTA về `/` và `/shop`; hiển thị đủ dấu tiếng Việt (Đ, ệ, ợ, ữ, ắ, ỹ, ẩ, ộ, ư, ơ) trên heading/nút — không fallback font.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review; kiểm font bằng mắt (có thể dùng browser tool/screenshot).

### T-211 — Storefront shell: `(shop)/layout`, header, footer, root UI
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA (fail lần 1):** Major — `src/app/page.tsx` scaffold vẫn còn; frontend/boss đều bị quyền shell từ chối nên không thể xóa file. Minor — nested main loading/error. Dừng task theo retry cap/permission, không gửi task trùng.
- **Ghi chú QA (PASS, QA `ses_d5c11b783ffexGLU3EuAkl2hIm`):** `src/app/page.tsx` đã xóa; shell tĩnh không đọc cookie/header, `/` static prerender, header/footer/nav mobile/loading/error đúng AC. Minor không chặn: `<main>` lồng trong `(shop)/loading.tsx` và `(shop)/error.tsx`; chưa xác minh visual 375px/hydration badge giỏ.
- **Phụ thuộc:** T-209, T-210
- **Mục tiêu:** Layout storefront static shell dùng chung + header/footer editorial + loading/error + trang chủ tạm để build xanh.
- **Phạm vi/file:** `src/app/(shop)/layout.tsx`, `src/app/(shop)/loading.tsx`, `src/app/(shop)/error.tsx`, `src/app/(shop)/page.tsx` (placeholder tạm, T-301 thay), `src/components/shop/{site-header,site-footer}.tsx`, xóa `src/app/page.tsx` scaffold.
- **AC:**
  - [ ] `(shop)/layout.tsx` **không đọc cookie/header** (static shell): header link tĩnh `/account`, `/cart` (số lượng lấy từ client `useCart` — có thể chưa nối ở bước này, ghi chú T-313), `/shop`, `/track-order`; footer đọc `getSiteSettings()` (cached) — hiển thị hotline/email/site_name; nav desktop + menu mobile `sheet`.
  - [ ] Không còn `src/app/page.tsx`; `/` render placeholder tạm; `loading.tsx`/`error.tsx` khu vực shop tiếng Việt.
  - [ ] Responsive 375px không tràn ngang; palette editorial; font tiếng Việt đúng.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

**Checkpoint Phase 2:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS; QA từng task PASS; user hoàn tất T-205 (Supabase project + migration/seed + `.env.local`) trước khi QA/E2E Phase 3 cần dữ liệu thật.

---

## Phase 3 — Storefront, Auth, Account

> Backend nền trước (T-301 → T-304), frontend chạy song song khi task backend tương ứng xong. Không giao 2 worker cùng sửa 1 file: `(shop)/layout.tsx` chỉ frontend sửa (T-313 được sửa để bọc `CartProvider`).

### T-301 — Server actions auth & profile
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 2/2
- **Ghi chú auth bug:** Browser xác nhận sai credentials trả đúng; đúng tài khoản/đăng ký hiện ra `INTERNAL`. Cần tách `email_not_confirmed`, xác nhận session của signUp, log server code/name, không lộ secret.
- **Ghi chú QA (lịch sử):** PASS recheck (QA `ses_d62d08797ffez0PIPu4TX9DJsR`) — minor signOut đã sửa (không phụ thuộc profiles); lint/typecheck/test 65/65/build/diff-check PASS.
- **Ghi chú QA (PASS, QA `ses_d5c11b783ffexGLU3EuAkl2hIm`):** `signUp`/`signIn` kiểm tra `data.user`/`data.session`, map `email_not_confirmed` trước `invalid_credentials`, log `{name, code}` không lộ secret; `profile.ts` đúng AC. Runtime browser đã xác nhận đăng ký/đăng nhập/`/account`/`/admin`. Minor: wording `emailConfirmationFailure` dùng chung cho signUp; chưa có unit test cho 2 file action.
- **Phụ thuộc:** T-206, T-207
- **Phạm vi/file:** `src/server/actions/auth.ts`, `src/server/actions/profile.ts`.
- **AC:**
  - [ ] `signUp` (registerSchema, metadata `full_name`, `EMAIL_TAKEN`, trả `redirectTo:'/account'`), `signIn` (loginSchema, `redirectTo = safeRedirectPath(input.next, '/account')`, `INVALID_CREDENTIALS`), `signOut`; `updateProfile` (updateProfileSchema, chỉ update `profiles.full_name/phone` bằng server client, `UNAUTHENTICATED` nếu chưa đăng nhập).
  - [ ] Mọi action validate Zod → trả `ActionResult` (không throw lỗi dự kiến); không log mật khẩu; không lộ lỗi DB.
  - [ ] Không dùng `requireUser()` trong action (dùng `getCurrentUser()` + kiểm tra).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review; test tay đăng ký/đăng nhập khi có Supabase.

### T-302 — Order confirmation query & guest lookup action
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA:** PASS recheck (QA `ses_d5f37dbdeffe6MS4I7C1CoNqSh`) — fallback kiểm tra claims/sub trả `null` cho anon; admin chỉ sau HMAC hợp lệ; lookupOrder che dữ liệu, items deterministic; lint/typecheck/test 65/65/build/diff-check PASS.
- **Phụ thuộc:** T-206, T-208, T-209, T-203
- **Phạm vi/file:** `src/server/queries/orders.ts`, `src/server/actions/orders.ts`.
- **AC:**
  - [ ] `getOrderForConfirmation(code)`: đọc cookie `ab_order_access` → `verifyOrderAccessToken`; hợp lệ → admin client lấy đơn + items theo `order_code`; không hợp lệ → server client (RLS) chỉ trả đơn nếu user là chủ; còn lại `null` — không query service role khi thiếu bằng chứng (D-023); trả `OrderDetail | null`.
  - [ ] `lookupOrder(input)` (lookupOrderSchema): admin client query theo `order_code` + so khớp `phone` đã chuẩn hóa; sai → `NOT_FOUND` chung "Không tìm thấy đơn hàng khớp thông tin."; map `PublicOrder` (che phone/email, **không** `id/userId/note/updatedAt/phone/email` gốc).
  - [ ] Không log dữ liệu khách; không lộ mã tồn tại hay không.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review; `npm run test`.

### T-303 — Checkout actions: `previewCheckout` & `createOrder`
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (QA `ses_d5f2db8f7ffeUh26EF1b0WAC5o`) — preview read-only map đúng CheckoutLine/subtotal; createOrder gọi RPC server client, map lỗi + cookie HMAC + updateTag('products'); lint/typecheck/test 65/65/build/diff-check PASS. Minor không chặn: gate UI cho dòng lỗi (T-316), `inactive` chỉ thấy với admin, thứ tự updateTag/cookie.
- **Phụ thuộc:** T-206, T-207, T-208, T-209, T-203
- **Phạm vi/file:** `src/server/actions/checkout.ts`.
- **AC:**
  - [ ] `previewCheckout(items)` (cartItemsSchema): đọc sản phẩm DB, map `CheckoutLine` (`ok/out_of_stock/insufficient_stock/inactive/not_found` + `available`), `subtotal`/`total` chỉ tính dòng `ok`, `computeShippingFee` + `getSiteSettings()`, trả `CheckoutSummary`; read-only.
  - [ ] `createOrder(input)` (checkoutSchema): gọi RPC `create_order` bằng server client (có JWT nếu đăng nhập); map lỗi RPC → `ActionResult` (`OUT_OF_STOCK` kèm `details`, `PRODUCT_UNAVAILABLE`, `CODE_GEN_FAILED`, `TOKEN_CONFLICT`, `VALIDATION_ERROR`, `INTERNAL`); **không** nhận/không dùng giá/phí/tổng client.
  - [ ] Thành công → set cookie `ab_order_access` qua `signOrderAccessToken` (httpOnly, secure ở production, `sameSite: 'lax'`, path `/`, maxAge 86400; ghi đè mã đơn gần nhất) + `updateTag('products')` + trả `{ orderCode }`; mock online thất bại không gọi action.
  - [ ] Thiếu `ORDER_ACCESS_SECRET` → lỗi cấu hình rõ (không lộ secret).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review; integration test đơn (T-503) / test tay.

### T-304 — Account queries
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (QA `ses_d5f270eddffeaXNAvNnFnMEydx`) — getMyOrders RLS own/20 trang/sort/itemCount; getMyOrderById owner filter/null; lint/typecheck/test 65/65/build/diff-check PASS. Minor không chặn: thứ tự items embedded chưa `.order(...)`, count+list tách query.
- **Phụ thuộc:** T-206, T-207
- **Phạm vi/file:** `src/server/queries/account.ts`.
- **AC:**
  - [ ] `getMyOrders(page)`: `requireUser()` + RLS own, 20/trang, order `created_at desc, id desc`, trả `{ items: OrderSummary[], total, page, pageSize, totalPages }`, `itemCount` = tổng số lượng sản phẩm.
  - [ ] `getMyOrderById(id)`: `requireUser()` + lọc theo `auth.uid()`, không khớp/không có → `null`; trả `OrderDetail | null`.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-311 — Trang chủ `/`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (QA `ses_d5c0468d6ffeWy7Ih1jWtmZDkF`) — hero/CTA, category shortcuts, featured/newest ≤8, about, metadata, `getHomeData()` cached, `/` static prerender; product-card `next/image` lazy + `sizes`/`alt`, giá gốc gạch ngang, badge Hết hàng/Giảm %, empty state; lint/build/typecheck/test 82/82 PASS. Minor không chặn: link "Xem tất cả" trùng accessible name; `MAX_CATEGORY_SHORTCUTS=8`; chưa xem visual với dữ liệu thật (build DB rỗng); link `/shop` chờ T-312.
- **Phụ thuộc:** T-211, T-209
- **Phạm vi/file:** `src/app/(shop)/page.tsx` (thay placeholder), `src/components/shop/{product-card,product-grid,price,section-heading,empty-state}.tsx`.
- **AC:**
  - [ ] Hero editorial + lối tắt danh mục + khối nổi bật (8) + khối mới (8) + giới thiệu + metadata; lấy dữ liệu từ `getHomeData()` (cached).
  - [ ] Thẻ sản phẩm: ảnh `next/image` (`alt`, `sizes`), tên, thương hiệu, giá bán + giá gốc gạch ngang nếu `salePrice`, nhãn "Hết hàng" khi stock 0; ảnh above-the-fold dùng `preload` (không `priority`), còn lại lazy.
  - [ ] Trạng thái rỗng gọn khi chưa có sản phẩm/danh mục; không layout shift rõ rệt; responsive 375px/desktop; tiếng Việt có dấu.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review UI.

### T-312 — `/shop`: lọc, tìm kiếm, sắp xếp, phân trang
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú sửa lần 1:** Frontend đã sửa M1 (`lg:col-span-3`/`sm:col-span-2`), M2 (`stripEmptySearchParams` trước `parseShopParams`), m1/m3/m4/m5/m6/m7; lint/typecheck/build PASS.
- **Ghi chú QA (PASS lần 2, QA `ses_d5bf99277ffezjRzHeEHTb1SiI`):** Toàn bộ finding lần 1 đã xử lý, không regression; `/shop` Partial Prerender; lint/build/typecheck/test 82/82 PASS. Chưa xem visual browser/DB thật; nợ nhỏ: `parseShopParams` nên trim/empty→undefined (T-207), `min/max` có khoảng trắng hiếm.
- **Ghi chú verify:** Frontend tạo `shop/page.tsx`, `shop/loading.tsx`, `shop-filters.tsx`, `pagination.tsx`; lint/typecheck/build PASS; `/shop` Partial Prerender. Chưa kiểm tra visual/browser.
- **Ghi chú QA (fail lần 1, QA `ses_d5bf99277ffezjRzHeEHTb1SiI`):** Major — (M1) 3 ô min/max/sort trong `shop-filters.tsx` thiếu `lg:col-span-3` nên vỡ layout ở desktop `lg`, lệch skeleton; (M2) fallback form GET gửi `min=`/`max=` rỗng làm `parseShopParams` bỏ cả khoảng giá — cần lọc bỏ value rỗng trước khi parse trong `shop/page.tsx`. Minor: hardcode pageSize 12, header "Trang {page}/{totalPages}" chưa clamp khi out-of-range, copy out-of-range, skeleton gap, `role="list"` cho `<ol>` phân trang, reset `priceError`. Build/lint/typecheck/test PASS.
- **Phụ thuộc:** T-311
- **Phạm vi/file:** `src/app/(shop)/shop/page.tsx`, `src/app/(shop)/shop/loading.tsx`, `src/components/shop/{shop-filters,pagination}.tsx`.
- **AC:**
  - [ ] Page Server đọc `searchParams` (bọc `<Suspense>`), gọi `parseShopParams` + `getShopProducts` + `getCategories` + `getBrands`; `loading.tsx` skeleton lưới + filter.
  - [ ] `shop-filters` (client, cập nhật URL giữ query): danh mục, thương hiệu, khoảng giá min/max, tìm kiếm `q`, sort (`newest/price_asc/price_desc/featured`), nút xóa bộ lọc; `pagination` giữ query, 12/trang.
  - [ ] Empty "Không tìm thấy sản phẩm phù hợp" + gợi ý xóa lọc; tham số sai được xử lý an toàn; `metadata` (title/description, noindex không cần).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-313b — `CartLine` thêm snapshot `stock`/`isActive` (backend, theo D-030)
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (PASS, QA `ses_d5933b1d5ffehwpcza2ETdlwis`):** PASS 3/3 AC — `src/types/domain.ts:122-132` chỉ thêm `stock?: number; isActive?: boolean` + comment, không đổi field khác; lint/typecheck/test 82/82/build PASS (23/23 trang); không thay đổi ngoài phạm vi, không `any`/suppression/secret. Nit đã xử lý: bỏ phụ thuộc vòng T-313b ↔ T-313.
- **Phụ thuộc:** T-102 (không phụ thuộc T-313 — type dùng chung)
- **Mục tiêu:** Chuẩn bị type dùng chung cho việc mở lại T-313/T-315 theo D-030 (contract `docs/ARCHITECTURE.md` §6.0 `CartLine`).
- **Phạm vi/file:** `src/types/domain.ts` (chỉ type `CartLine`).
- **AC:**
  - [x] `CartLine` có thêm `stock?: number; isActive?: boolean` (optional, snapshot tham khảo — không đồng bộ server); không đổi field/type khác trong `domain.ts`.
  - [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.

### T-313 — Giỏ hàng: `useCart` + `CartProvider` + nối header
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (PASS phần mở lại, QA `ses_d592e47d5ffe3cUSCo1aGXaXEU`):** PASS toàn bộ AC phần mở lại, không Major — `addItem(item: CartLine): void` một chữ ký, mọi caller cập nhật (chỉ `add-to-cart-form.tsx:173-182`); `sanitizeStock`/`sanitizeIsActive`/`sanitizeCartLine` sai kiểu → thiếu, giỏ cũ đọc được, dedupe giữ snapshot dòng đầu, `commitCart` luôn ghi bản chuẩn hóa, fallback localStorage giữ nguyên; `addItem` clamp `min(99, stock)`, `isActive === false`/`stock === 0` không thêm dòng mới + dòng cũ giữ nguyên `quantity`, dòng cũ bình thường `min(stockLimit, cũ + gửi)`, đủ 50 dòng no-op; `updateQuantity`/`removeItem`/`clearCart`/`count`/`subtotal`/`hydrated`/key `aimbot_cart_v1` không đổi; không `any`/suppression/secret; lint/typecheck/test 82/82/build PASS (23/23 trang), warning `applySnapshot` đã hết (chỉ còn warning `.opencode/plugins/graphify.js` ngoài phạm vi). Minor/nit ghi nhận: form vẫn tự clamp trước `addItem` (nợ đã ghi); chưa có unit test cho `use-cart.ts` (nợ — có thể bổ sung khi tiện, helper đã export); `sanitizeCartLine` chỉ chuẩn hóa snapshot, T-315 tự validate trường bắt buộc; runtime browser (localStorage thật/hydration) chưa xác minh.
- **Ghi chú verify (phần mở lại):** `use-cart.ts` chốt `addItem(item: CartLine): void`; export thêm helper `sanitizeStock`/`sanitizeIsActive`/`sanitizeCartLine` cho T-315 (`sanitize` = chỉ gắn key khi hợp lệ, sai kiểu → bỏ key = thiếu); `normalizeCart` sanitize mọi dòng + dedupe giữ snapshot dòng đầu; `commitCart` luôn ghi bản đã chuẩn hóa, giữ fallback; `addItem`: dòng đã có luôn ghi đè snapshot (kể cả `undefined` → bỏ key), nếu `isActive === false` hoặc `stock === 0` giữ nguyên `quantity`; dòng mới `isUnavailable`/đủ 50 → no-op; còn lại `min(99, stock)` clamp. `add-to-cart-form.tsx` gọi `addItem({ ..., quantity: quantityToAdd, stock, isActive: true })`, `stock` từ prop `product.stock`. lint/typecheck/test 82/82/build PASS (23/23 trang). Chờ QA gate. Lưu ý cho T-315: `items` từ `useCart()` đã sanitize; `isCartLine` yêu cầu `slug`/`name` dài 2–120 (chặt hơn câu "rỗng hoặc quá dài" một chút — giữ hành vi cũ). Nợ không thuộc task: form vẫn tự clamp trước khi gọi `addItem`; giỏ đủ 50 dòng form vẫn báo thành công (nợ M2 T-314).
- **Ghi chú QA (PASS lần đầu, QA `ses_d5e52a6aeffe2MGVu9fKwFeKnK`):** localStorage dedupe/1–99/hydration/provider/header badge; lint/typecheck/test 82/82/build PASS. Browser/runtime chưa xác minh.
- **Ghi chú mở lại (D-030, 2026-12-24):** Contract `CartLine` đổi (thêm snapshot optional `stock`/`isActive`) theo quyết định user để mở lại T-315. Đây là phần việc mới theo contract mới, **không phải retry** — giữ nguyên lịch sử PASS.
- **Mục tiêu (phần mở lại):** Cập nhật `use-cart.ts` + `add-to-cart-form.tsx` theo `docs/ARCHITECTURE.md` §6.0, §9.4 (D-030), sau khi T-313b xong.
- **Phạm vi/file (phần mở lại):** `src/hooks/use-cart.ts`, `src/components/shop/add-to-cart-form.tsx`.
- **AC (phần mở lại — đã PASS QA):**
  - [x] `addItem` có đúng một chữ ký `addItem(item: CartLine): void` (bỏ tham số thứ hai `stock?`).
  - [ ] `parseSnapshot`/`isCartLine` + `commitCart`: giỏ cũ `{productId, slug, name, imageUrl, unitPrice, quantity}` (thiếu 2 trường) vẫn đọc được với `stock`/`isActive = undefined`; `stock` sai kiểu (không phải số nguyên an toàn ≥ 0: số âm, số lẻ, chuỗi, `null`…) → coi là thiếu (`undefined`); `isActive` không phải boolean → `undefined`; **không** loại dòng, không crash; không ghi giá trị sai kiểu vào localStorage; dedupe trùng `productId` giữ snapshot dòng đầu.
  - [ ] `addItem`: `stock` hợp lệ → clamp số lượng ≤ `min(99, stock)`; `stock === 0` hoặc `isActive === false` → không thêm dòng mới; dòng đã có → chỉ cập nhật snapshot (ghi đè kể cả `undefined`), **giữ nguyên `quantity`** (không tăng, không kẹp về 0, không xóa dòng); dòng đã có bình thường → ghi đè snapshot mới nhất + `quantity = min(stockLimit, quantityCũ + quantityGửi)` (stock mới nhỏ hơn số cũ → giảm theo stock); dòng mới: đủ 50 dòng → no-op, ngược lại `quantity = min(stockLimit, quantity)`.
  - [x] `add-to-cart-form` gọi `addItem({ productId, slug, name, imageUrl, unitPrice, quantity, stock: product.stock, isActive: true })`.
  - [x] `updateQuantity(1..99)`, `removeItem`, `clearCart`, `count`, `subtotal`, `hydrated` không đổi hành vi.
  - [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review.
- **Phụ thuộc:** T-211, T-313b
- **Phạm vi/file (bản gốc đã PASS):** `src/hooks/{use-cart,use-mounted}.ts`, `src/components/shop/cart-provider.tsx`, sửa `src/app/(shop)/layout.tsx` (bọc `CartProvider`), sửa `site-header.tsx` (số lượng giỏ từ `useCart`).
- **AC:**
  - [ ] Context + localStorage key `aimbot_cart_v1` đúng §9.4: `addItem` (cộng dồn, clamp 99, không vượt stock đã biết), `updateQuantity(1..99)`, `removeItem`, `clearCart`, `count`, `subtotal`, `hydrated`; trước `hydrated` hiển thị skeleton/0 tránh lệch hydration.
  - [ ] Giỏ còn sau reload/đóng mở tab; không đồng bộ server; không crash khi localStorage hỏng/thiếu (fallback giỏ rỗng).
  - [ ] Header cập nhật số lượng giỏ theo thời gian thực; không đọc cookie.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-314 — `/product/[slug]`: chi tiết sản phẩm
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (PASS, QA `ses_d596bfb9bffeE8PWmt4fIQCVuw`):** PASS 3/3 AC, không Major; lint/build/typecheck/test 82/82 PASS; `/product/[slug]` Partial Prerender; slug invalid/không tồn tại → `notFound()` + metadata noindex; gallery/add-to-cart/specs/related đạt; không `any`/không leak secret. Minor không chặn (chuyển nợ T-504/backlog): M1 OG fallback là SVG (mạng xã hội không render — nên thay PNG/ImageResponse 1200×630 trước launch), M2 giỏ đủ 50 dòng thì `addItem` bỏ qua nhưng form vẫn báo thành công (`use-cart` trả void), M3 `sizes` thumbnail lệch lưới thực tế. Nit: reset số lượng sau khi thêm, `aria-describedby` nối thêm `hintId` khi có lỗi. Chưa xác minh runtime Supabase/browser thật.
- **Ghi chú verify:** Frontend tạo page/loading/not-found + `product-gallery`, `add-to-cart-form`, `product-specs-table`, `related-products`, `public/og-fallback.svg`; lint/typecheck/build PASS; `/product/[slug]` Partial Prerender; dev fetch slug sai trả UI 404 + noindex (HTTP 200 do PPR). Chưa test với sản phẩm thật (catalog hosted trống). Lưu ý OG fallback đang là SVG.
- **Phụ thuộc:** T-311, T-313, T-209
- **Phạm vi/file:** `src/app/(shop)/product/[slug]/{page,loading,not-found}.tsx`, `src/components/shop/{product-gallery,add-to-cart-form,product-specs-table,related-products}.tsx`, `public/og-fallback.svg`.
- **AC:**
  - [ ] `getProductBySlug` (null → `notFound()`, UI 404 ẩn dữ liệu), `getRelatedProducts` (≤ 4) + `generateMetadata` (title/description/canonical/OG ảnh chính).
  - [ ] Gallery (client đổi ảnh chính + thumbnail, alt), tên, thương hiệu, danh mục, giá bán + giá gốc, trạng thái còn/hết, mô tả, bảng specs mono `font-mono`.
  - [ ] `add-to-cart-form`: chọn SL 1..min(99, stock), chặn vượt + thông báo; hết hàng → nhãn "Hết hàng", disable/ẩn nút; thêm giỏ cập nhật icon + phản hồi rõ; tiếng Việt đủ dấu.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-315 — `/cart`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2 (reset khi mở lại; lịch sử BLOCKED 2/2 giữ ở dưới để tham khảo)
- **Ghi chú QA (PASS mở lại, QA `ses_d59223b5cffeyeEeWPLXn7w0r6`):** PASS 7/7 AC, không Major — phân loại dòng đúng thứ tự + `needsConfirmation` = thiếu 1 trong 2 trường (sanitize phòng thủ), cảnh báo trung tính, CTA disable đúng 3 điều kiện + lý do text `role="status"`, page cached + metadata, lint/typecheck/test 82/82/build PASS (23/23 trang, `/cart` static). Minor/nit: `{count} sản phẩm` dùng tổng `count` gồm cả dòng invalid (có thể gây lệch số); nhánh "chưa có sản phẩm hợp lệ" trong `cart-summary.tsx` là code chết vô hại; `aria-describedby` trên button disabled; thiếu unit test `checkCartLine`/`sanitize*`. Chưa xác minh browser/runtime localStorage/a11y thực tế.
- **Ghi chú verify (mở lại):** `cart-view.tsx` bỏ cast, phòng thủ `sanitizeStock`/`sanitizeIsActive`, invalid theo đúng thứ tự rồi mới `needsConfirmation` (= `stock === undefined || isActive === undefined`), tạm tính = tổng dòng không invalid, `computeShippingFee` + ghi chú ngưỡng 0; `cart-line-item.tsx` prop `needsConfirmation` (cảnh báo trung tính champagne/muted, không destructive/badge lỗi), chặn SL > 99 + tôn trọng `stock` hợp lệ; `cart-summary.tsx` `canCheckout`/`blockedReason` + lý do gần CTA (`role="status"` + `aria-describedby`), disable khi rỗng/không còn dòng hợp lệ/còn dòng invalid; page thêm description metadata, `getSiteSettings()` cached; lint/typecheck/test 82/82/build PASS (23/23 trang). Chờ QA gate. Lưu ý: chưa có unit test cho `checkCartLine` (`tests/**` ngoài phạm vi frontend); chưa kiểm browser.
- **Ghi chú BLOCKED (lịch sử, trước D-030):** QA FAIL lần 2/2 (ses_d5e4827ceffe7CEGvAc9wAuINV). Logic xác nhận trung tính chỉ coi thiếu cả hai trường; thiếu một trường hoặc dữ liệu stock không hợp lệ không được cảnh báo nhất quán. Dừng theo retry cap.
- **Ghi chú mở lại (D-030, 2026-12-24 — user quyết):** User chốt thêm snapshot optional `stock`/`isActive` vào `CartLine` + quy tắc "sai kiểu = thiếu" + phân loại dòng đóng kín trong `docs/ARCHITECTURE.md` (§6.0, §7.2 `/cart`, §9.4 snapshot giỏ) và `docs/DECISIONS.md` D-030. Task mở lại với AC mới, phạm vi gồm cả hook/form vì `addItem` đổi chữ ký theo D-030. Boss đã chốt 2 điểm architect nêu: (a) CTA `/checkout` disable khi giỏ rỗng / không còn dòng hợp lệ / còn dòng `isInvalid` (dòng `needsConfirmation` không chặn CTA); (b) `addItem` ghi đè snapshot bằng giá trị đã sanitize kể cả `undefined` (fail-visible). `add-to-cart-form` dùng `isActive: true` literal (trang `/product/[slug]` chỉ render sản phẩm active) — nợ nhỏ, không cần đổi `ProductDetail`.
- **Phụ thuộc:** T-313b, T-313 (mở lại), T-209
- **Phạm vi/file:** `src/app/(shop)/cart/page.tsx`, `src/components/shop/{cart-view,cart-line-item,cart-summary}.tsx`.
- **AC (mới theo D-030 — đã PASS QA):**
  - [x] Server page đọc `getSiteSettings()` (cached) → truyền client; client dùng `useCart`, không gọi DB; phí ship dự kiến bằng `computeShippingFee(subtotalDongHopLe, siteSettings)` (import `@/server/lib/pricing`), ghi chú miễn phí ship theo ngưỡng thực tế.
  - [x] Dòng **invalid** (`isInvalid = true`, không tính tạm tính/phí ship, hiện lý do tiếng Việt đủ dấu, có nút xóa), đúng thứ tự ưu tiên: `productId` không phải UUID; `slug`/`name` rỗng hoặc > 120; `unitPrice` không phải số nguyên dương an toàn; `quantity` không phải số nguyên 1–99; `isActive === false` → "Sản phẩm đã ẩn, vui lòng xóa khỏi giỏ." (**trước** khi xét stock, kể cả khi `stock = 0`); `stock` (hợp lệ) ≤ 0 → "Sản phẩm đã hết hàng."; `stock` (hợp lệ) < `quantity` → "Chỉ còn N sản phẩm."
  - [x] Dòng **needsConfirmation** = `true` khi và chỉ khi `stock === undefined` **hoặc** `isActive === undefined` (sau chuẩn hóa; gồm cả giá trị sai kiểu trong localStorage thô); `isInvalid = false`, **vẫn tính** vào tạm tính/phí ship; hiện cảnh báo trung tính "Tình trạng còn hàng sẽ được xác nhận ở thanh toán." (không tô `destructive`, không badge lỗi); dòng có `isActive === true` + `stock` hợp lệ ≥ `quantity` → không cảnh báo. Bỏ cast `as CartLine & {stock?: unknown; isActive?: unknown}` trong `cart-view.tsx`.
  - [x] Tạm tính = tổng các dòng không `isInvalid`; CTA "Tiến hành thanh toán" → `/checkout`: disable khi giỏ rỗng / không còn dòng hợp lệ / còn dòng `isInvalid`; dòng `needsConfirmation` không chặn CTA.
  - [x] Dòng giỏ: ảnh, tên, đơn giá, số lượng 1–99 (chặn > 99 kèm thông báo), thành tiền, xóa; giỏ rỗng → empty + CTA `/shop`; hydration skeleton; tiếng Việt đủ dấu.
  - [x] Ca kiểm thử (localStorage thô; lưu ý JSON không giữ `NaN`/`Infinity`, sẽ thành `null`): `stock: -1` / `1.5` / `"5"` / `null` → coi là thiếu; `isActive: "false"` → coi là thiếu; `stock: 0` → "hết hàng"; `stock: 2, quantity: 3` → "Chỉ còn 2"; `isActive: false, stock: 0` → "đã ẩn"; `isActive: true, stock: 10` → bình thường; dòng 6 trường cũ (thiếu cả 2) → `needsConfirmation` và vẫn tính tạm tính.
  - [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review (đối chiếu `docs/ARCHITECTURE.md` §7.2 + D-030).

### T-316 — `/checkout`
- **Owner:** frontend
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-315, T-303, T-209
- **Phạm vi/file:** `src/app/(shop)/checkout/{page,loading}.tsx`, `src/components/shop/{checkout-form,payment-method-selector}.tsx`.
- **AC:**
  - [ ] Server page lấy `getSiteSettings()` + `getCurrentUser()` (page có `loading.tsx`/Suspense) — đã đăng nhập thì prefill họ tên/SĐT/email, vẫn sửa được; giỏ rỗng → empty + CTA `/shop`.
  - [ ] `checkout-form` (client): đọc giỏ localStorage → `previewCheckout` (hiển thị tổng, phí, cảnh báo dòng không hợp lệ, chặn gửi dòng lỗi); form họ tên/SĐT/email/địa chỉ/ghi chú, validate client bằng `checkoutSchema`, lỗi cạnh trường tiếng Việt, không mất giá trị; `payment-method-selector` COD / Chuyển khoản (hiện thông tin bank từ siteSettings) / Mock online (chọn Thành công/Thất bại — Thất bại chỉ báo lỗi, không gọi action, giữ giỏ).
  - [ ] `clientToken = crypto.randomUUID()` sinh 1 lần/form (đổi sau khi đặt thành công/giỏ đổi lớn); nút disable khi pending (chống double-submit); thành công → `clearCart()` + `router.push('/order/' + orderCode)`; lỗi đặt hàng hiển thị rõ, giữ giỏ.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-317 — Xác nhận đơn `/order/[code]` & tra cứu `/track-order`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA:** PASS (QA `ses_d5e6077d7ffeTrt9clFJ8Qfe0p`) — trang xác nhận/tra cứu guest, mã transfer luôn hiện, `track-order` Suspense/lookup, badges; lint/typecheck/test 82/82/build/diff PASS. Chưa kiểm tra trực quan browser/runtime Supabase.
- **Ghi chú QA/build fail lần 1:** `site-footer.tsx` dùng `new Date().getFullYear()` làm prerender `/track-order` không ổn định; worker sửa thành năm copyright cố định hoặc component client trước rerun build.
- **attempts:** 0/2
- **Phụ thuộc:** T-302, T-303, T-209
- **Phạm vi/file:** `src/app/(shop)/order/[code]/{page,loading}.tsx`, `src/app/(shop)/track-order/page.tsx`, `src/components/shop/{order-summary,order-status-badge,lookup-order-form}.tsx`.
- **AC:**
  - [ ] `/order/[code]`: `orderCodeSchema` sai → `notFound()`; `getOrderForConfirmation` null → khối "Xác minh đơn hàng" + link `/track-order?code=<code>` (không tiết lộ mã tồn tại); có đơn → `toOrderView` + `order-summary` đầy đủ (mã, trạng thái, payment, items, subtotal, ship, total, thông tin nhận hàng, ghi chú); `bank_transfer` → khối thông tin ngân hàng từ `getSiteSettings` + nội dung CK = mã đơn.
  - [ ] `/track-order`: prefill `code` từ `searchParams` (Suspense); form mã đơn + SĐT → `lookupOrder`; pending/loading; lỗi chung; kết quả `PublicOrder` → `toOrderView` (không có ghi chú, SĐT/email đã che).
  - [ ] `order-status-badge` hiển thị nhãn tiếng Việt + màu theo trạng thái (không chỉ dựa màu — có text).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-318 — Auth pages `/login`, `/register`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA:** PASS recheck (QA `ses_d5e1b9dd7ffeTbDK5H4RWGK7Qi`) — data-scroll-behavior fix, sai credentials browser đúng; lint/typecheck/build/diff PASS. Runtime tài khoản thật/EMAIL_TAKEN chưa mutate. Chờ QA gate.
- **attempts:** 0/2
- **Phụ thuộc:** T-301, T-210
- **Phạm vi/file:** `src/app/(auth)/layout.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/components/auth/{login-form,register-form}.tsx`.
- **AC:**
  - [ ] Layout tối giản editorial; page Server check `getCurrentUser()` (Suspense) → đã đăng nhập `redirect('/account')`.
  - [ ] `/login`: đọc `next` từ `searchParams`, validate bằng `safeRedirectPath` trước khi truyền vào form (input ẩn), `login-form` gọi `signIn` → pending, lỗi chung/fieldErrors, thành công `router.push(redirectTo)` + `router.refresh()`.
  - [ ] `/register`: `register-form` (họ tên, email, mật khẩu ≥ 8, xác nhận mật khẩu — không SĐT), gọi `signUp`, `EMAIL_TAKEN` hiển thị tiếng Việt, thành công → `/account` + refresh.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-319 — Khu vực tài khoản `/account/**`
- **Owner:** frontend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d5e574639ffemnmzVvVY9I1659`) — AccountGuard Suspense, profile form/updateProfile, orders 20/pagination, detail/toOrderView/notFound; lint/typecheck/test 82/82/build PASS. Browser/runtime chưa xác minh.
- **attempts:** 0/2
- **Phụ thuộc:** T-304, T-301, T-317, T-318
- **Phạm vi/file:** `src/app/(shop)/account/{layout,loading,page}.tsx`, `src/app/(shop)/account/orders/page.tsx`, `src/app/(shop)/account/orders/[id]/page.tsx`, `src/components/account/{account-shell,profile-form,orders-list,account-skeleton}.tsx`.
- **AC:**
  - [ ] `account/layout.tsx`: shell tĩnh + `<Suspense fallback={<AccountSkeleton />}><AccountGuard>` async gọi `requireUser()` (theo §7.1) → `AccountShell` (nav Tổng quan/Đơn hàng + nút đăng xuất gọi `signOut` → `/`); `account/loading.tsx` cho page.
  - [ ] `/account`: email read-only, `profile-form` (họ tên, SĐT) gọi `updateProfile`, lỗi cạnh trường/success toast.
  - [ ] `/account/orders`: `getMyOrders(page)` 20/trang + phân trang; empty + CTA `/shop`; hiển thị mã, ngày, tổng, trạng thái đơn/thanh toán.
  - [ ] `/account/orders/[id]`: `getMyOrderById` null → `notFound()` (UI 404); có → `toOrderView` + `order-summary`.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

**Checkpoint Phase 3:** `lint`, `typecheck`, `test`, `build` PASS; QA từng task PASS; chạy tay (dev + Supabase) luồng: home → shop → product → cart → checkout COD → `/order/[code]`; tra cứu `/track-order`; đăng ký/đăng nhập/account.

---

## Phase 4 — Admin (`/admin/**`)

> Backend trước (T-401 → T-406), frontend theo sau; mọi query/action admin kiểm tra `role === 'admin'` ở server (defense in depth, RLS là lớp phụ).

### T-401 — Upload media action + kiểm tra magic bytes
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (QA `ses_d5f201721ffeCz7ihmlK07uADE`) — uploadMedia admin-only, kind enum, 5MB, MIME+đuôi+magic bytes, bucket media path UUID, trả storagePath/url; 17 unit test; lint/typecheck/test 82/82/build/diff-check PASS. Minor không chặn: auth check có thể đặt trước guard FormData, kiểm tra buffer.byteLength sau arrayBuffer; `supabase/.temp/` không commit.
- **Phụ thuộc:** T-206, T-208
- **Phạm vi/file:** `src/server/lib/image-signature.ts` (helper thuần, test được), `src/server/actions/upload.ts`, `tests/unit/lib/image-signature.test.ts`.
- **AC:**
  - [ ] `uploadMedia(formData)`: kiểm tra admin (`getCurrentUser()` + role, không → `FORBIDDEN`); file không rỗng; ≤ 5 MB (`FILE_TOO_LARGE`); MIME + đuôi jpg/jpeg/png/webp **và magic bytes** (JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`, WebP `RIFF....WEBP`) — sai → `UNSUPPORTED_FILE_TYPE`; `kind` ∈ `products|categories|brands`; upload bằng admin client lên bucket `media` path `${kind}/${randomUUID()}.${ext}`; trả `{ storagePath, url }` (URL qua `getMediaUrl`).
  - [ ] Không nhận file từ nguồn khác; không log nội dung file; unit test `detectImageType(buffer)` các case hợp lệ/giả mạo (đuôi .jpg nhưng nội dung PNG/không phải ảnh).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review.

### T-402 — Admin queries (`queries/admin.ts`)
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (QA `ses_d5f186724ffeks75FVXlPAmeKW`) — đủ 9 admin query, guard admin đầu mỗi hàm, RLS server client, map đúng domain, Zod shape, settings fallback; lint/typecheck/test 82/82/build/diff-check PASS. Minor không chặn: ensureAdmin trùng requireAdmin; order_code schema lỏng hơn; getAdminOrders throw nếu filter URL sai (T-416 cần sanitize); schema settings trùng lặp với public.ts.
- **Phụ thuộc:** T-206, T-207, T-208, T-209, T-203
- **Phạm vi/file:** `src/server/queries/admin.ts`.
- **AC:**
  - [ ] Đầu mỗi hàm gọi `getCurrentUser()` + yêu cầu admin (chưa đăng nhập → `redirect('/login?next=/admin')`; không phải admin → `notFound()`); đọc bằng server client (RLS admin), `count: 'exact'`.
  - [ ] Đủ 9 hàm §6.3: `getDashboardStats` (RPC `admin_dashboard_stats`), `getRecentOrders(limit=8)`, `getAdminProducts(filters)` (adminProductFiltersSchema, kể cả inactive, `q` escape `sanitizeSearchQuery`, 20/trang), `getAdminProductById(id)` (`ProductAdminForm | null`), `getAdminCategories`/`getAdminBrands` (kèm `productCount`), `getAdminOrders(filters)` (adminOrderFiltersSchema, `q` escape, `.or(order_code.ilike..., phone.ilike...)`), `getAdminOrderById(id)` (`OrderDetail | null`), `getAdminSettings`.
  - [ ] Map đúng type domain (`AdminProductRow`, `AdminOrderRow`, `AdminCategoryItem`, `AdminBrandItem`, `DashboardStats`, `OrderSummary`).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-403 — Admin catalog actions: danh mục & thương hiệu
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA:** PASS (QA `ses_d5f0e5554ffeRtbmsqnPNXw2uB`) — 4 action admin catalog, guard/validate/slug/in-use/storage cleanup best-effort/tags; lint/typecheck/test 82/82/build PASS. Minor không chặn: delete nhận cả id hoặc {id}; fieldErrors rỗng lỗi root; upsert toàn phần nên T-414/T-415 phải gửi lại imagePath/logoPath khi sửa; chưa kiểm tra prefix path khi ghi DB.
- **Phụ thuộc:** T-206, T-207, T-208, T-401
- **Phạm vi/file:** `src/server/actions/admin-catalog.ts`.
- **AC:**
  - [ ] `upsertCategory` (categoryInputSchema, `SLUG_TAKEN`, `NOT_FOUND` nếu `id` không tồn tại, xóa ảnh cũ Storage khi thay/bỏ ảnh, `updateTag('categories')` + `updateTag('products')`), `deleteCategory` (`CATEGORY_IN_USE`, `NOT_FOUND`, xóa ảnh Storage, tags), `upsertBrand` (brandInputSchema, tương tự với logo), `deleteBrand` (`BRAND_IN_USE`, `NOT_FOUND`, xóa logo Storage, tags).
  - [ ] Mọi action kiểm tra admin ở server (`FORBIDDEN`), validate Zod, trả `ActionResult`; xóa Storage dùng admin client, lỗi xóa Storage không làm fail mutation đã commit (log server, không lộ chi tiết).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-404 — Admin product actions
- **Owner:** backend
- **Trạng thái:** BLOCKED
- **attempts:** 2/2
- **Ghi chú BLOCKED:** Migration `202612230001_admin_upsert_product.sql` đã push hosted và migration list local=remote; RPC đã có trong generated types. QA final thất bại vì runtime ACL/rollback/concurrency chưa được integration test. Không gửi thêm worker theo retry cap; cần approval mutation trên môi trường test riêng trước khi resume.
- **Quyết định user (2026-12-24):** tạo **Supabase test project riêng** (`SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY`, kèm `E2E_*`) — chờ user tạo project + điền `.env.local`; sau đó backend push 3 migration lên project test, chạy integration test ACL/rollback/concurrency (mở rộng T-503) làm bằng chứng rồi mới đóng T-404 (không retry worker, không tính attempts). Không test mutation trên hosted production.
- **Phụ thuộc:** T-206, T-207, T-208, T-401
- **Phạm vi/file:** `src/server/actions/admin-products.ts`.
- **AC:**
  - [ ] `upsertProduct` (productInputSchema; có `id` → kiểm tra tồn tại → `NOT_FOUND`; insert/update; slug trùng 23505 → `SLUG_TAKEN`; đồng bộ `product_images`: xóa ảnh cũ không còn + Storage tương ứng, insert danh sách mới theo `sortOrder`; `updateTag('products')`, `updateTag('brands')`, `updateTag('product:'+slug)` + slug cũ nếu đổi).
  - [ ] `setProductActive(id, isActive)` (`NOT_FOUND`, tags `products` + `brands`), `deleteProduct(id)` (kiểm tra `order_items` → `PRODUCT_IN_USE`; chưa có đơn → xóa Storage ảnh + xóa product; `NOT_FOUND`; tags).
  - [ ] Mọi action kiểm tra admin ở server, validate Zod (`fieldErrors`), trả `ActionResult`.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-405 — Admin order actions
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d5e7dbcc2ffe3C813yv2PdShD1`) — updateOrderStatus/updatePaymentStatus; Zod/admin guard/RPC mapping/updateTag/cookie-free; lint/typecheck/test 82/82/build/diff PASS.
- **attempts:** 0/2
- **Phụ thuộc:** T-206, T-207, T-208, T-203
- **Phạm vi/file:** `src/server/actions/admin-orders.ts`.
- **AC:**
  - [ ] `updateOrderStatus` (updateOrderStatusSchema): kiểm tra admin, gọi RPC `admin_update_order_status`; map lỗi `INVALID_TRANSITION` (message "Không thể chuyển đơn từ <cũ> sang <mới>."), `NOT_FOUND`, `FORBIDDEN`, `INVALID_STATUS`; thành công + `cancelled` → `updateTag('products')`; trả `{ orderStatus }`.
  - [ ] `updatePaymentStatus` (updatePaymentStatusSchema): kiểm tra admin, gọi RPC `admin_update_payment_status`, map lỗi, trả `{ paymentStatus }`.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-406 — Admin settings action
- **Owner:** backend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d5e7ad045ffehrETUK7rZsBnry`) — admin guard, Zod 9 settings, upsert JSONB/onConflict key, updateTag; lint/typecheck/test 82/82/build/diff PASS.
- **attempts:** 0/2
- **Phụ thuộc:** T-206, T-207
- **Phạm vi/file:** `src/server/actions/admin-settings.ts`.
- **AC:**
  - [ ] `updateSiteSettings` (siteSettingsSchema): kiểm tra admin, upsert 9 key vào `site_settings` với `value jsonb` đúng kiểu (chuỗi/số/null — `shippingFee`/`freeShippingThreshold` là number; key rỗng thành `''` hoặc `null` đúng quy ước với `getSiteSettings`), `fieldErrors` cho lỗi; `updateTag('site-settings')`.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-411 — Admin shell & Dashboard `/admin`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA:** PASS browser recheck (QA `ses_d5d59b541ffevoX30v6Qx0P9vo`) — admin shell/guard/dashboard/empty state, 1440/375 no overflow, 200. Minor dev: `Date.now()`/instant UI warning; chưa xác minh production, không chặn.
- **attempts:** 0/2
- **Phụ thuộc:** T-210, T-402
- **Phạm vi/file:** `src/app/admin/{layout,loading,error}.tsx`, `src/app/admin/page.tsx`, `src/components/admin/{admin-shell,admin-shell-skeleton,stats-cards}.tsx`.
- **AC:**
  - [ ] `admin/layout.tsx`: shell tĩnh + `<Suspense fallback={<AdminShellSkeleton />}><AdminGuard>` async gọi `requireAdmin()` → `AdminShell` (sidebar/topbar: Dashboard, Sản phẩm, Danh mục, Thương hiệu, Đơn hàng, Cài đặt, link về storefront, nút đăng xuất); `loading.tsx` chỉ bọc children; `error.tsx`.
  - [ ] `/admin`: thẻ thống kê (tổng đơn, chờ xác nhận, đang giao, đã giao, doanh thu VND, sản phẩm active/tổng) từ `getDashboardStats()` + bảng đơn gần đây `getRecentOrders(8)` link tới `/admin/orders/[id]`; số 0/trạng thái rỗng khi chưa có dữ liệu.
  - [ ] Metadata `robots: { index: false }`; responsive; tiếng Việt.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-412 — `/admin/products` danh sách + lọc
- **Owner:** frontend
- **Trạng thái:** DONE
- **Ghi chú QA:** PASS (QA `ses_d5d538e3affeOVh7haLWtAU4hV`) — filters q/category/status, 20/page, table/mobile, toggle/delete, toast/PRODUCT_IN_USE/noindex; lint/typecheck/test 82/82/build/diff PASS.
- **Ghi chú verify:** Frontend đã tạo admin products page/filter/row-actions; boss chạy lint/test 82/82/build PASS. Typecheck rerun sau build.
- **attempts:** 0/2
- **Phụ thuộc:** T-411, T-402, T-404
- **Phạm vi/file:** `src/app/admin/products/page.tsx`, `src/components/admin/{product-filters,admin-product-row-actions}.tsx` (tên file tùy frontend, tránh trùng; filter-bar admin dùng chung ở `components/admin/filter-bar.tsx`).
- **AC:**
  - [ ] Bộ lọc (q, danh mục, trạng thái) cập nhật URL; bảng 20/trang kể cả sp ẩn: ảnh đại diện, tên, giá, tồn kho, danh mục, trạng thái, nút Sửa / Ẩn-Hiện (gọi `setProductActive`) / Xóa (gọi `deleteProduct`, confirm, hiện lỗi `PRODUCT_IN_USE`), CTA "+ Thêm sản phẩm".
  - [ ] Empty "Chưa có sản phẩm" + CTA; pending khi toggle/xóa; toast kết quả; metadata noindex.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-413 — `/admin/products/new` & `/admin/products/[id]`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (PASS, QA `ses_d59439a39ffejg1Jm0zabGqGT5`):** PASS 2/2 AC, không Major/Critical; lint/typecheck/test 82/82/build PASS (`/admin/products/new` + `[id]` ◐ Partial Prerender); `product-form`/`specs-editor`/`image-uploader` khớp `productInputSchema` + `specsSchema`, lỗi cạnh trường tiếng Việt, pending chống double-submit, `SLUG_TAKEN`/`fieldErrors` map đúng, `[id]` sai/không tồn tại → `notFound()`, ảnh giữ `storagePath` cũ + xóa qua `removed_storage_paths`, admin guard server, noindex, không `any`/suppression/secret; không ảnh hưởng T-411/T-412/T-414/T-415/T-416/T-417. Nợ Minor không chặn: (m1) `notFound()` trong `<Suspense>` trả 200 + UI 404 + noindex (giống T-416); (m2) map lỗi alt dựa chuỗi message Zod v4 (nên theo `issue.code`); (m3) `specs-editor` hiện lỗi inline không nhất quán thời điểm; (m4) lỗi specs bị lặp ở `generalErrors` + inline, `#specs-add` chưa `aria-describedby`; (m5) pending kết thúc ngay sau `router.push()` (cửa sổ ngắn có thể submit lại ở mode create); (m6) nhãn nút submit không đổi khi đang upload. Nit: focus ô alt khi lỗi, gom `_form`.
- **Ghi chú runtime chưa xác minh:** mutation thật qua RPC `admin_upsert_product` (phụ thuộc T-404 integration test), upload thật `uploadMedia` kind `products`, `SLUG_TAKEN`/`NOT_FOUND` thật, object Storage bị xóa thật, responsive 375px/font tiếng Việt visual — sẽ phủ bởi T-503/T-501/T-504; nợ ảnh upload không lưu để lại object trong bucket `media` (giống T-414/T-415).
- **Ghi chú verify:** Frontend tạo `src/app/admin/products/new/page.tsx`, `[id]/page.tsx`, `src/components/admin/{product-form,image-uploader,specs-editor}.tsx`; validate `productInputSchema` + map lỗi tiếng Việt, specs ≤ 30, uploader ≤ 8 ảnh (giữ `storagePath` cũ, `removed_storage_paths` do action xử lý), `SLUG_TAKEN`/fieldErrors, id sai → `notFound()`; lint/typecheck/test 82/82/build PASS. Đã QA gate PASS (xem ghi chú QA ở trên). Nợ giống T-414/T-415: ảnh upload chưa lưu để lại object trong bucket `media`.
- **Ghi chú:** Dependency T-404 đang BLOCKED chỉ vì thiếu integration test runtime ACL/rollback/concurrency; contract `upsertProduct` (RPC `admin_upsert_product`), `getAdminProductById`, `uploadMedia` đã có và đã apply hosted (D-029). Boss quyết định triển khai T-413 trên contract hiện có; khi QA lưu ý dependency này.
- **Phụ thuộc:** T-411, T-401, T-402, T-404
- **Phạm vi/file:** `src/app/admin/products/new/page.tsx`, `src/app/admin/products/[id]/page.tsx`, `src/components/admin/{product-form,image-uploader,specs-editor}.tsx`.
- **AC:**
  - [ ] `product-form` (client): tên, slug gợi ý bằng `slugify` (sửa được), mô tả, danh mục (bắt buộc), thương hiệu (tùy chọn), price, salePrice, stock, isFeatured, isActive, `specs-editor` key-value (≤ 30, key không trùng), `image-uploader` (tối đa 8 ảnh, preview, alt, sắp xếp, xóa khỏi danh sách; upload qua `uploadMedia` kind `products`); validate client bằng `productInputSchema`, lỗi cạnh trường.
  - [ ] Submit gọi `upsertProduct`; pending khi upload/lưu; lỗi `SLUG_TAKEN`/fieldErrors hiển thị tiếng Việt; `[id]` lấy `getAdminProductById` (null → `notFound()`), ảnh hiện có giữ `storagePath` cũ — xóa khỏi danh sách sẽ xóa Storage khi lưu; thành công → về `/admin/products` (hoặc trang sửa) + toast.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-414 — `/admin/categories`
- **Owner:** frontend
- **Trạng thái:** DONE
- **Ghi chú verify:** Frontend đã tạo category page/manager; boss chạy lint/typecheck/test 82/82/build PASS.
- **Ghi chú QA (PASS, QA `ses_d5c11b783ffexGLU3EuAkl2hIm`):** đủ AC danh sách/dialog/validate/upload/xóa `CATEGORY_IN_USE`/empty/pending/toast/noindex. Parse `imagePath` ngược từ URL được đánh giá hợp lệ do bất biến URL/path khớp chặt. Minor không chặn: DialogFooter margin mặc định có thể lệch ở 375px (chưa xem visual), message `sortOrder` còn tiếng Anh trong `src/lib/validators/category.ts`, dùng `window.confirm`; nên thêm `imagePath` vào `AdminCategoryItem` sau.
- **attempts:** 0/2
- **Phụ thuộc:** T-411, T-403, T-401
- **Phạm vi/file:** `src/app/admin/categories/page.tsx`, `src/components/admin/category-manager.tsx`.
- **AC:**
  - [ ] Danh sách danh mục (tên, slug, ảnh, `sortOrder`, số sản phẩm); dialog thêm/sửa (tên, slug, mô tả, ảnh tùy chọn upload kind `categories`, sort_order) validate bằng `categoryInputSchema`; xóa có confirm, lỗi `CATEGORY_IN_USE` hiển thị rõ; empty state; pending; toast.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-415 — `/admin/brands`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (PASS, QA `ses_d59621af6ffePbQdoU3N5vADrT`):** PASS AC static, không Major; lint/build/typecheck/test 82/82 PASS. Nợ Minor không chặn: upload logo rồi hủy để lại object rác trong bucket `media` (cùng T-414), `pending` dùng chung nên nhiều nút xóa cùng hiện spinner, thiếu guard `if (pending) return` ở `handleSubmit`/`handleDelete`, regex `logoPath` client chưa chặn `..` như server. Chưa xác minh runtime DB/browser (upload logo thật, `BRAND_IN_USE` thật, responsive).
- **Ghi chú verify:** Frontend tạo `src/app/admin/brands/page.tsx` + `src/components/admin/brand-manager.tsx` theo pattern T-414 (`getAdminBrands` có `productCount`, `upsertBrand`/`deleteBrand`/`uploadMedia` kind `brands`, `SLUG_TAKEN`/`BRAND_IN_USE`, validate `brandInputSchema`, empty state, pending, toast, noindex); lint/typecheck/test 82/82/build PASS (build lần 1 bị lock do build song song với QA T-314, chạy lại PASS). Chưa xác minh runtime trình duyệt/DB.
- **Phụ thuộc:** T-411, T-403, T-401
- **Phạm vi/file:** `src/app/admin/brands/page.tsx`, `src/components/admin/brand-manager.tsx`.
- **AC:**
  - [ ] Danh sách thương hiệu (tên, slug, logo, số sản phẩm); dialog thêm/sửa (tên, slug, logo tùy chọn upload kind `brands`) validate bằng `brandInputSchema`; xóa có confirm, lỗi `BRAND_IN_USE` hiển thị rõ; empty state; pending; toast.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-416 — `/admin/orders` & `/admin/orders/[id]`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (PASS, QA `ses_d595b8973ffeBSmuPNdqVnJGE5`):** PASS toàn bộ AC, không Major; lint/build/typecheck/test 82/82 PASS; filter URL + GET fallback, bảng 20/trang + card mobile, chi tiết đơn, `getNextStatuses`, confirm hủy hoàn kho, `INVALID_TRANSITION`, select thanh toán 3 giá trị, id sai/không tồn tại → `notFound()`; không `any`/suppression. Nợ Minor không chặn: state `OrderFilters` không sync khi URL đổi (back/forward/xóa lọc — giống `product-filters` T-412); `aria-label` nút xóa lọc lệch visible text (WCAG 2.5.3); select thanh toán thiếu `aria-invalid`/`aria-describedby` trỏ lỗi; `PaymentStatusBadge` trùng lặp giữa 2 page; `getAdminOrders` với `q` chỉ gồm ký tự bị loại khỏi OR filter trả tất cả đơn thay vì rỗng (nợ backend T-402). Chưa xác minh runtime DB/browser.
- **Ghi chú verify:** Frontend tạo `src/app/admin/orders/{page.tsx,[id]/page.tsx}` + `src/components/admin/{order-filters,order-status-actions,payment-status-select}.tsx`; filter URL (GET fallback) + sanitize params qua `adminOrderFiltersSchema`, bảng 20/trang + card mobile, chi tiết đơn/khách/items snapshot/tổng, nút theo `getNextStatuses`, confirm hủy + lỗi `INVALID_TRANSITION`, select đủ 3 trạng thái thanh toán + gợi ý; id không phải UUID/không tồn tại → `notFound()`; lint/typecheck/test 82/82/build PASS. Chưa xác minh runtime DB/browser. Lưu ý: `OrderItemSnapshot` không có ảnh nên UI chưa hiển thị ảnh sản phẩm (đúng contract hiện tại).
- **Phụ thuộc:** T-411, T-402, T-405, T-317
- **Phạm vi/file:** `src/app/admin/orders/page.tsx`, `src/app/admin/orders/[id]/page.tsx`, `src/components/admin/{order-filters,order-status-actions,payment-status-select}.tsx`.
- **AC:**
  - [ ] `/admin/orders`: lọc trạng thái đơn/thanh toán/phương thức + tìm mã đơn/SĐT (URL), bảng 20/trang (mã, ngày, khách, tổng, trạng thái đơn/thanh toán, phương thức), empty state.
  - [ ] `/admin/orders/[id]`: chi tiết khách + items snapshot + subtotal/ship/total + trạng thái + thời gian; `order-status-actions` chỉ hiện nút từ `getNextStatuses(current)` (import `@/server/lib/order-status`), gọi `updateOrderStatus`, confirm khi hủy (ghi chú hoàn kho), lỗi `INVALID_TRANSITION` hiển thị rõ; `payment-status-select` gợi ý quy trình chuẩn (COD → paid khi delivered; bank_transfer → paid/failed) nhưng cho chọn cả 3 giá trị, gọi `updatePaymentStatus`; null → `notFound()`.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-417 — `/admin/settings` (US-A06)
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (PASS, QA `ses_d59621af6ffePbQdoU3N5vADrT`):** PASS AC static, không Major; lint/build/typecheck/test 82/82 PASS. Nợ Minor không chặn: `parseVnd` bỏ mọi dấu chấm nên `1.5` → 15; `maxLength={8}` ở `shippingFee` cắt âm thầm số quá dài thay vì báo lỗi chặn trên; khi 1 trường số parse lỗi thì lỗi các trường text khác chưa hiện cùng submit; `bankQrUrl` gửi `""` thay `null` (server chuẩn hóa); message Zod tiếng Anh cho 2 trường số nếu gọi action trực tiếp (nợ backend `src/lib/validators/settings.ts`). Chưa xác minh runtime DB/browser và chuỗi phản ánh storefront (`/checkout` chưa có — T-316 TODO).
- **Ghi chú verify:** Frontend tạo `src/app/admin/settings/page.tsx` + `src/components/admin/settings-form.tsx` (Suspense, Toaster, noindex); prefill 9 trường từ `getAdminSettings()`, validate `siteSettingsSchema`, map message tiếng Việt cho 2 trường số ở client, ghi chú ngưỡng 0/chặn trên, submit `updateSiteSettings` + `fieldErrors` + toast + `router.refresh()`; lint/typecheck/test 82/82/build PASS. Chưa xác minh runtime browser/DB. Lưu ý: `siteSettingsSchema` server vẫn dùng message Zod mặc định tiếng Anh cho `shippingFee`/`freeShippingThreshold` (nợ backend nhỏ).
- **Phụ thuộc:** T-411, T-402, T-406
- **Phạm vi/file:** `src/app/admin/settings/page.tsx`, `src/components/admin/settings-form.tsx`.
- **AC:**
  - [ ] Page Server lấy `getAdminSettings()` (dữ liệu DB) truyền cho `settings-form` (client); form 9 trường: `siteName`, `hotline`, `contactEmail`, `bankName`, `bankAccountNumber`, `bankAccountHolder`, `bankQrUrl`, `shippingFee`, `freeShippingThreshold` — prefill đúng giá trị.
  - [ ] Validate client bằng `siteSettingsSchema` (dùng chung với server), lỗi cạnh trường tiếng Việt; ghi chú "ngưỡng 0 = tắt miễn phí vận chuyển" và chặn trên; gọi `updateSiteSettings`, pending/disable khi gửi, `fieldErrors` từ server hiển thị đúng trường, toast thành công.
  - [ ] Sau khi lưu, thay đổi phản ánh ở footer, `/checkout`, `/order/[code]` (nhờ `updateTag('site-settings')` ở T-406); metadata noindex; responsive; không hiển thị secret nào.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review UI; chạy tay: sửa `shippingFee`/hotline → thấy đổi trên storefront.

**Checkpoint Phase 4:** `lint`, `typecheck`, `test`, `build` PASS; QA từng task PASS; chạy tay admin: tạo danh mục/thương hiệu/sản phẩm có ảnh → hiện storefront; cập nhật trạng thái đơn + hủy hoàn kho; sửa cài đặt phản ánh footer/checkout.

---

## Phase 5 — QA/E2E, SEO & polish

### T-501 — E2E hạ tầng + spec luồng mua hàng
- **Owner:** backend
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-201, T-311, T-312, T-314, T-316, T-317, T-318, T-411, T-416 (và Supabase test + env E2E từ T-205)
- **Phạm vi/file:** `e2e/helpers/{auth,orders}.ts`, `e2e/fixtures/**`, `e2e/checkout-cod.spec.ts`, `e2e/mock-online.spec.ts`.
- **AC:**
  - [ ] Helpers đăng nhập admin/user bằng env test (`E2E_*`), tạo dọn dữ liệu test bằng service role (chỉ prefix test, không xóa seed); fixture ảnh PNG ≤ 5 MB.
  - [ ] `checkout-cod.spec.ts` đúng §12.4: home → `/shop` lọc/tìm → product → giỏ → checkout COD → `/order/[code]` (cookie) → `/track-order` sai SĐT lỗi chung, đúng SĐT hiện đơn (SĐT/email che) → admin thấy đơn, chuyển `pending→confirmed→shipping→delivered`, đánh dấu `paid`.
  - [ ] `mock-online.spec.ts`: chọn "Thất bại" → lỗi, giỏ còn, không đơn mới; "Thành công" → đơn `payment_status = paid`.
  - [ ] Assert 404 dùng UI 404, không assert HTTP status (ghi chú streaming §12.4); `npm run test:e2e -- --list` liệt kê đủ spec.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test:e2e` (khi môi trường test sẵn sàng), `npm run build`.

### T-502 — E2E spec auth/account/admin
- **Owner:** backend
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-501, T-318, T-319, T-413, T-414, T-415, T-416
- **Phạm vi/file:** `e2e/{auth-account,admin-products,admin-order-cancel}.spec.ts`.
- **AC:**
  - [ ] `admin-products.spec.ts`: admin tạo danh mục/thương hiệu → tạo sản phẩm kèm upload ảnh (fixture PNG) + specs + giá/sale → hiện storefront; `sale_price ≥ price` bị chặn; ẩn sản phẩm → `/product/[slug]` UI 404.
  - [ ] `admin-order-cancel.spec.ts`: đặt đơn giảm tồn kho → admin hủy từ `pending`/`confirmed` → tồn kho hoàn; đơn `shipping` không có nút hủy.
  - [ ] `auth-account.spec.ts`: đăng ký → `/account`; đăng xuất → đăng nhập lại; user B không xem được đơn user A (UI 404); customer vào `/admin` → UI 404.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test:e2e` (khi env sẵn sàng), `npm run build`.

### T-503 — Integration tests (tùy chọn) + seed demo đẹp
- **Owner:** backend
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-201, T-203, T-204; env test (`SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY`) — chờ user tạo Supabase test project (quyết định 2026-12-24)
- **Bổ sung (2026-12-24, quyết định user):** khi có env test, chạy thêm bằng chứng runtime cho T-404: ACL/RPC `admin_upsert_product` (non-admin → `FORBIDDEN`, anonymous không execute được), rollback transaction khi lỗi ảnh/slug, concurrency (2 request cùng slug), `SLUG_TAKEN`/`NOT_FOUND`/`IMAGE_PATH_IN_USE`/`BRAND_NOT_FOUND`/`CATEGORY_NOT_FOUND` — ghi kết quả vào `docs/TASKS.md` T-404 rồi mới đóng T-404 (không retry worker).
- **Phạm vi/file:** `tests/integration/**`, `supabase/seed.sql`.
- **AC:**
  - [ ] `tests/integration/create_order.rpc.test.ts` + RLS smoke đúng §12.3 (skip khi thiếu `SUPABASE_TEST_URL`/`SUPABASE_TEST_SERVICE_ROLE_KEY`, không chặn QA gate); gồm case `TOKEN_CONFLICT`, `OUT_OF_STOCK`, fallback settings, hoàn kho, `FORBIDDEN`.
  - [ ] Seed demo bổ sung dữ liệu trưng bày đẹp hơn (nếu cần) mà vẫn idempotent; không chứa ảnh/không phụ thuộc file ngoài.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.

### T-504 — SEO & polish giao diện
- **Owner:** frontend
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-311, T-312, T-314, T-315, T-316, T-319, T-412, T-413, T-414, T-415, T-416, T-417
- **Phạm vi/file:** `src/app/robots.ts`, `src/app/sitemap.ts`, metadata các page chính, `src/app/globals.css`, `src/components/**`, `src/app/**` (UI — chỉ frontend).
- **AC:**
  - [ ] `robots.ts` disallow `/admin`, `/account`, `/checkout`, `/cart` + trỏ sitemap; `sitemap.ts` gồm `/`, `/shop`, các `/product/[slug]` active; metadata/OG đầy đủ, noindex cho trang riêng tư.
  - [ ] Rà responsive 375px/768px/1280px (không tràn ngang), a11y (landmark, heading, label, aria-invalid/aria-describedby, focus-visible, bàn phím cho menu/dialog), font tiếng Việt đủ dấu trên heading/nút/placeholder/bảng mono.
  - [ ] Sửa các lỗi UI phát sinh từ QA/E2E Phase 3–4.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review UI (có thể dùng browser tool/screenshot); kiểm font tiếng Việt.

### T-505 — QA tổng luồng MVP (success criteria PRD §8)
- **Owner:** qa
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-501, T-502, T-504
- **Mục tiêu:** Kiểm tra độc lập toàn bộ MVP theo tiêu chí thành công PRD §8, không sửa file.
- **AC:**
  - [ ] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS; `npm run test:e2e` PASS khi env sẵn sàng (ghi rõ lý do nếu skip).
  - [ ] Đối chiếu 7 tiêu chí thành công PRD §8 + 15 user story: PASS/FAIL từng mục kèm bằng chứng (file/lệnh/screenshot).
  - [ ] Báo cáo findings (major/minor) + verdict MVP ready/not ready.
- **Verify:** các lệnh trên.

**Checkpoint Phase 5:** QA tổng PASS; không còn lỗi major; E2E smoke PASS (hoặc ghi rõ blocker môi trường test trước khi deploy).

---

## Phase 6 — Deploy Vercel

> **Chưa được `git push`/deploy production nếu user chưa đồng ý.** Không đọc/chạm `.env*`.

### T-601 — `docs/DEPLOYMENT.md` hoàn chỉnh + rà soát bảo mật
- **Owner:** devops
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-505
- **Phạm vi/file:** `docs/DEPLOYMENT.md`, `.gitignore`, `.github/**` (tùy chọn CI), `.env.example`.
- **AC:**
  - [ ] Hướng dẫn production: tạo Supabase project production → chạy migration/seed → tắt confirm email → tạo admin SQL → Vercel env (đủ §11, không đưa biến test/E2E lên production) → deploy preview → kiểm tra → production; rollback; cách chạy E2E với env test; CI Playwright tùy chọn.
  - [ ] Rà soát: không có secret trong repo; `.env*` không tracked; `git status` sạch; `npm run build` production PASS; ghi chú giới hạn đã biết (rủi ro MVP §14 ARCHITECTURE).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review tài liệu.

### T-602 — Deploy Vercel preview → production (chờ user duyệt)
- **Owner:** devops
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-601 + **user đồng ý push/deploy**
- **Phạm vi/file:** cấu hình Vercel, biến môi trường (nhập qua dashboard/CLI, không commit), migration trên Supabase production (backend hỗ trợ), `docs/DEPLOYMENT.md` (cập nhật URL thực tế).
- **AC:**
  - [ ] Preview deploy thành công, kiểm tra smoke: home, `/shop`, `/product/[slug]`, đăng nhập admin, `/admin`; không lộ secret/lỗi stack trace.
  - [ ] Production deploy sau khi user duyệt; smoke test URL production (đặt đơn COD thử hoặc kiểm tra không tạo rác — thống nhất user); bật lại/ghi chú giới hạn.
- **Verify:** smoke test tay trên URL preview/production; user xác nhận.

### T-603 — README & tổng kết MVP
- **Owner:** boss
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Phụ thuộc:** T-602 (hoặc song song khi T-601 xong)
- **Phạm vi/file:** `README.md`, `docs/TASKS.md`, `docs/DECISIONS.md` (nếu còn quyết định mới).
- **AC:**
  - [ ] README hoàn chỉnh: giới thiệu, tính năng, stack, yêu cầu, cài đặt nhanh, biến môi trường, link `docs/DEPLOYMENT.md`, tài khoản/demo, cấu trúc thư mục, lệnh kiểm tra.
  - [ ] `docs/TASKS.md` cập nhật trạng thái cuối; báo cáo tổng kết tiếng Việt cho user.
- **Verify:** boss review; QA không cần (docs).

---

### Quyết định/kỹ thuật boss đã ghi ở T-103 (chờ user xác nhận khi tiện, không blocking)
- D-022: tắt xác nhận email Supabase cho MVP; `src/proxy.ts` refresh session; env `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- D-023/D-024: thêm env server-only `ORDER_ACCESS_SECRET`; dùng service role phía server (chỉ `src/lib/supabase/admin.ts` + `server-only`) cho tra cứu/xác nhận đơn/upload.
- Điều kiện tiên quyết user cần làm **trước khi QA/E2E Phase 3 cần dữ liệu thật** (theo hướng dẫn T-205): tạo Supabase project, chạy migration + seed, tắt Confirm email, điền `.env.local` (URL, publishable key, service role/secret key, `ORDER_ACCESS_SECRET`, `NEXT_PUBLIC_SITE_URL`).
- Có thể tạo Supabase project test riêng cho `SUPABASE_TEST_URL`/`SUPABASE_TEST_SERVICE_ROLE_KEY` + `E2E_*` (tùy chọn nhưng khuyến nghị trước Phase 5).
- Không task nào được `git push`/deploy production khi user chưa đồng ý (T-602).
