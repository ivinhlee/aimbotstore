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
- **Trạng thái:** TODO
- **attempts:** 0/2
- **Mục tiêu:** Từ PRD + kiến trúc đã chốt, tạo các task vertical slice cho Phase 2 (nền tảng Supabase + design system), Phase 3 (storefront), Phase 4 (admin), Phase 5 (QA/E2E/polish), Phase 6 (deploy Vercel) với acceptance criteria + lệnh verify.
- **Phạm vi:** `docs/TASKS.md`.
- **Acceptance criteria:**
  - [ ] Mỗi task có owner, file ownership, acceptance criteria, verify; đủ nhỏ cho 1 phiên worker.
  - [ ] Có task thiết lập test tooling (Vitest/Playwright) và `.env.example`.
  - [ ] Có task hướng dẫn user tạo Supabase project + cấu hình env.
- **Verify:** boss review; user xác nhận các quyết định cần thiết.

---

## Phase 2–6 — Backlog (sẽ chi tiết hóa sau T-103)

- **Phase 2:** Supabase project + migrations/RLS/seed; auth; design system + font tiếng Việt; layout; test tooling.
- **Phase 3:** Storefront — home, shop/filter, product detail, cart, checkout, order confirmation/lookup, account.
- **Phase 4:** Admin — dashboard, products CRUD + upload ảnh, categories/brands, orders.
- **Phase 5:** QA/E2E, responsive/a11y/SEO, seed dữ liệu demo.
- **Phase 6:** Deploy Vercel preview → production (user duyệt), `docs/DEPLOYMENT.md`, README hoàn chỉnh.
