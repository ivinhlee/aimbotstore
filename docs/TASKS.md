# aimbot — Task Board

> Nguồn sự thật về tiến độ hiện tại. Task đã DONE Phase 0–4 nằm ở `docs/TASKS_ARCHIVE.md`. `boss` cập nhật file này trước khi giao việc và sau mỗi vòng QA.

## Handoff cho session mới

*Cập nhật: 2026-12-24.*

- **Trạng thái tóm tắt:** Phase 0–3 DONE; Phase 4 DONE trừ **T-404 BLOCKED** (chờ env test); Phase 5/6 TODO.
- **Việc kế tiếp (theo thứ tự user chọn):**
  1. **T-504 SEO/polish** (frontend). T-316 `/checkout` đã DONE + commit `cf4f458`.
  3. Phase 5: **T-503** integration test + **T-501/T-502** E2E — cần Supabase test project + env `SUPABASE_TEST_URL`/`SUPABASE_TEST_SERVICE_ROLE_KEY` + `E2E_*`.
  4. **T-505** QA tổng → Phase 6 **T-601/T-602/T-603** (chỉ `git push`/deploy khi user duyệt).
- **Blocker chờ user:**
  - ~~(a) Chạy `supabase/seed.sql` trên Supabase hosted (`zsafhyhuqikbmozsvvhz`)~~ **DONE (2026-12-24):** user đã chạy SQL Editor; backend xác minh read-only qua CLI 3.7.0 (`db query --remote --read-only`): khớp toàn bộ số liệu T-204 (site_settings 9, categories 5, brands 5, products 12, featured 4, sale 1, stock 0 = 1, join đủ 12, shipping_fee 30000, free_shipping_threshold 500000); `migration list --remote` local=remote 3 migration; `db push --dry-run --remote` upToDate. Chưa kiểm idempotent lần 2 (cần user chạy lại SQL Editor nếu muốn xác nhận).
  - (b) Tạo Supabase test project thứ hai + điền `.env.local`: `SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY`, `E2E_*`, **`SUPABASE_ACCESS_TOKEN`**, **`SUPABASE_DB_PASSWORD`** (mật khẩu DB của test project) — D-032. Hiện CLI đã đăng nhập nhưng `projects list` chỉ có 1 project hosted → chưa có project test. Sau `/reload`, backend chạy `npm run supabase -- db push --remote=<ref-test> --include-seed --yes`, rồi T-503 (kèm bằng chứng runtime T-404: ACL/RPC `admin_upsert_product`, rollback, concurrency) để đóng T-404. Không gửi secret vào chat; script `scripts/supabase.mjs` tự nạp `.env.local`.
- **Quy ước session:** không `git push`; không deploy; không đọc `.env*`; commit local theo Conventional Commits; QA gate trước khi đánh dấu `DONE`; report subagent ngắn (≤ 25 dòng); file dùng chung (`package.json`, config) chỉ `devops`; `src/types/**`, `src/server/**` backend; `src/hooks/**`, `src/components/**`, `src/app/**` frontend.
- **Nợ nhỏ đang ghi nhận (không chặn):** T-315 `{count} sản phẩm` gồm cả dòng invalid; T-413 minors (`notFound()` trong Suspense → HTTP 200 + UI 404, map lỗi alt theo chuỗi message Zod, lỗi specs lặp, pending kết thúc ngay sau `router.push()`, nhãn submit khi upload); chưa có unit test cho `use-cart.ts`/`checkCartLine`; ảnh upload không lưu để lại object trong bucket `media` (T-413/T-414/T-415); OG fallback là SVG (T-314).
- **Git gần nhất:** commit cuối `docs(tasks): close T-315 cart QA gate (PASS)`; working tree còn untracked `.opencode/plugins/`, `.opencode/skills/`, `graphify-out/`, `supabase/.temp/`, `AGENTS.md` sửa (Next.js tự thêm block) — không phải phần task.
- **Cách đọc tiết kiệm:** chỉ đọc task đang làm trong file này + `grep` section liên quan trong `docs/ARCHITECTURE.md`/`docs/DECISIONS.md`; lịch sử cũ tra `docs/TASKS_ARCHIVE.md` khi cần.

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

## Phase 3 — Storefront, Auth, Account

> Backend nền trước (T-301 → T-304), frontend chạy song song khi task backend tương ứng xong. Không giao 2 worker cùng sửa 1 file: `(shop)/layout.tsx` chỉ frontend sửa (T-313 được sửa để bọc `CartProvider`).
> Các task còn lại của Phase 3 (T-301..T-304, T-311..T-315, T-313b, T-317..T-319) đã DONE → `docs/TASKS_ARCHIVE.md`.

### T-316 — `/checkout`
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (2026-12-24):** PASS. AC1 `page.tsx:18-30,97-99` + `loading.tsx`; prefill/sửa được `checkout-form.tsx:283-289,567-578`; empty CTA `/shop` `:536-561`. AC2 preview `:305-339`, chặn dòng lỗi `:354-366,442-445`, validate `checkoutSchema` `:454-484`, bank info/mock failure không gọi action `:489-492`, `payment-method-selector.tsx:66-184`. AC3 token `:310-315,447-452,507-508`, chống double-submit `:425,869`, thành công `clearCart()` + push `/order/[code]` `:504-509`. Lint/typecheck/build PASS (`/checkout` Partial Prerender). Minor không chặn: mock Thất bại validate form trước; TOKEN_CONFLICT không tự đổi token; chưa kiểm tra trực quan trình duyệt.
- **Phụ thuộc:** T-315, T-303, T-209
- **Phạm vi/file:** `src/app/(shop)/checkout/{page,loading}.tsx`, `src/components/shop/{checkout-form,payment-method-selector}.tsx`.
- **AC:**
  - [ ] Server page lấy `getSiteSettings()` + `getCurrentUser()` (page có `loading.tsx`/Suspense) — đã đăng nhập thì prefill họ tên/SĐT/email, vẫn sửa được; giỏ rỗng → empty + CTA `/shop`.
  - [ ] `checkout-form` (client): đọc giỏ localStorage → `previewCheckout` (hiển thị tổng, phí, cảnh báo dòng không hợp lệ, chặn gửi dòng lỗi); form họ tên/SĐT/email/địa chỉ/ghi chú, validate client bằng `checkoutSchema`, lỗi cạnh trường tiếng Việt, không mất giá trị; `payment-method-selector` COD / Chuyển khoản (hiện thông tin bank từ siteSettings) / Mock online (chọn Thành công/Thất bại — Thất bại chỉ báo lỗi, không gọi action, giữ giỏ).
  - [ ] `clientToken = crypto.randomUUID()` sinh 1 lần/form (đổi sau khi đặt thành công/giỏ đổi lớn); nút disable khi pending (chống double-submit); thành công → `clearCart()` + `router.push('/order/' + orderCode)`; lỗi đặt hàng hiển thị rõ, giữ giỏ.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

---

## Phase 4 — Admin (`/admin/**`)

> Backend trước (T-401 → T-406), frontend theo sau; mọi query/action admin kiểm tra `role === 'admin'` ở server (defense in depth, RLS là lớp phụ).
> Các task khác của Phase 4 (T-401, T-402, T-403, T-405, T-406, T-411..T-417) đã DONE → `docs/TASKS_ARCHIVE.md`.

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
- **Trạng thái:** IN_PROGRESS
- **attempts:** 0/2
- **Phụ thuộc:** T-201, T-203, T-204; env test (`SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY`) — user đã tạo project test `aimbot test` + điền `.env.local` (2026-12-24)
- **Bổ sung (2026-12-24, quyết định user):** khi có env test, chạy thêm bằng chứng runtime cho T-404: ACL/RPC `admin_upsert_product` (non-admin → `FORBIDDEN`, anonymous không execute được), rollback transaction khi lỗi ảnh/slug, concurrency (2 request cùng slug), `SLUG_TAKEN`/`NOT_FOUND`/`IMAGE_PATH_IN_USE`/`BRAND_NOT_FOUND`/`CATEGORY_NOT_FOUND` — ghi kết quả vào `docs/TASKS.md` T-404 rồi mới đóng T-404 (không retry worker).
- **Bổ sung (2026-12-24, D-032):** backend chạy Supabase CLI qua `npm run supabase -- <lệnh>` (nạp `.env.local` vào env CLI, không in secret); đích ghi mặc định là test project (ref từ `SUPABASE_TEST_URL`). `vitest.config.ts` đã nạp `.env.local` + include `tests/integration/**/*.test.ts`. Biến CLI cần: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` (mật khẩu DB test project).
- **Phạm vi/file:** `tests/integration/**`, `supabase/seed.sql`.
- **AC:**
  - [ ] `tests/integration/create_order.rpc.test.ts` + RLS smoke đúng §12.3 (skip khi thiếu `SUPABASE_TEST_URL`/`SUPABASE_TEST_SERVICE_ROLE_KEY`, không chặn QA gate); gồm case `TOKEN_CONFLICT`, `OUT_OF_STOCK`, fallback settings, hoàn kho, `FORBIDDEN`.
  - [ ] Seed demo bổ sung dữ liệu trưng bày đẹp hơn (nếu cần) mà vẫn idempotent; không chứa ảnh/không phụ thuộc file ngoài.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.
- **Ghi chú tiến độ (2026-12-24, backend, vòng 2):** test project ref `qrhtaggjuizaayapiuns` (`aimbot test`, khác hosted) đã được push 3 migration + seed (hậu kiểm khớp T-204); token/URL/DB password đúng. Còn blocker: `SUPABASE_TEST_SERVICE_ROLE_KEY` trong `.env.local` là key của project khác (không khớp secret key của `aimbot test`) → `Invalid API key`, 0/27 integration test chạy. Cần user sửa key test (+ thêm `SUPABASE_TEST_ANON_KEY` = anon/publishable key của `aimbot test`) rồi chạy lại `npm run test`; không cần push lại.
- **Ghi chú tiến độ (2026-12-24, backend):** đã viết `tests/integration/{helpers,create_order.rpc.test,admin_upsert_product.rpc.test,_envcheck.test}.ts` (14 + 13 test, tự skip khi thiếu env; guard chặn ref hosted). `lint`/`typecheck` PASS; `npm run test` 86 passed / 27 skipped (2 file integration skip vì `SUPABASE_TEST_URL` đang **rỗng** trong `.env.local`). `projects list` qua `SUPABASE_ACCESS_TOKEN` hiện chỉ thấy 1 project hosted → cần user: điền `SUPABASE_TEST_URL` của project test `aimbot test` (và key test tương ứng), kiểm `SUPABASE_ACCESS_TOKEN` đúng account có project test; tùy chọn thêm `SUPABASE_TEST_ANON_KEY` (publishable key project test) để chạy 2 test anon. Chưa push migration/seed lên test, T-404 vẫn chờ bằng chứng runtime.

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

> Ghi chú: mục "Quyết định/kỹ thuật boss đã ghi ở T-103" (D-022/D-023/D-024) đã chuyển vào `docs/TASKS_ARCHIVE.md`.
