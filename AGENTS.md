<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# aimbot — Hướng dẫn cho agent

## 1. Dự án

- **aimbot** — website thương mại điện tử **single-vendor** bán gaming gear (chuột, bàn phím, tai nghe, lót chuột, phụ kiện), thị trường Việt Nam.
- Mục tiêu: **MVP cá nhân / học tập**, chất lượng tốt, sẵn sàng deploy production trên Vercel.
- Ngôn ngữ: UI tiếng Việt, giá VND; tên sản phẩm/thương hiệu giữ tiếng Anh.
- Thẩm mỹ: editorial cao cấp — tinh thần công nghệ chính xác (ATK) × vẻ sang trọng tĩnh tại (APM Monaco / Van Cleef & Arpels). **Không** copy logo, ảnh, nội dung hay bố cục 1:1 của các thương hiệu này.
- Palette: obsidian `#0A0A0B`, ivory `#F4F0E8`, champagne gold `#B99A5F`, deep forest `#1C3B32`.

## 2. Stack

- Next.js **16.5.3** (App Router, `src/`, Turbopack, Cache Components + Partial Prefetching đang bật trong `next.config.ts`) + React 19.3 + TypeScript strict.
- Tailwind CSS v4.3 + shadcn/ui (style `base-nova`, Base UI `@base-ui/react`, helper `cn` tại `@/lib/utils`).
- Supabase (Postgres + Auth + Storage) — cài đặt từ Phase 2.
- Zod cho validation. Package manager: **npm** (không dùng pnpm/yarn). Deploy: **Vercel**.
- **Quan trọng:** Next.js 16 có breaking changes — đọc `node_modules/next/dist/docs/` trước khi viết code Next.js (xem block đầu file).

## 3. Lệnh chuẩn

| Mục đích | Lệnh |
|---|---|
| Dev server | `npm run dev` |
| Lint | `npm run lint` (`eslint .`) |
| Typecheck | `npm run typecheck` (`tsc --noEmit`) |
| Test unit | `npm run test` (Vitest — thêm khi devops cài) |
| Test E2E | `npm run test:e2e` (Playwright — thêm sau) |
| Build | `npm run build` |
| Supabase CLI | `npm run supabase -- <lệnh supabase>` — nạp `.env.local` vào env CLI qua `scripts/supabase.mjs` (không in secret); xem D-032 |
| Cập nhật graph | `npm run graphify:update` (`graphify update .`) — chạy sau khi task DONE/commit; AST-only, không tốn API |

## 4. Đội hình agent

| Agent | Mode | File | Vai trò / phạm vi |
|---|---|---|---|
| `boss` | primary (default) | `.opencode/agents/boss.md` | Orchestrator: chia task, giao việc, nghiệm thu, commit local, báo cáo. **Không sửa code app**; chỉ sửa `docs/**`, `AGENTS.md`, `README.md`; chỉ gọi 5 subagent bên dưới. |
| `architect` | subagent | `.opencode/agents/architect.md` | Thiết kế data model, contract, page map, acceptance criteria. Chỉ ghi `docs/**`; chỉ chạy shell graphify đọc-only (`def/callers/query/...`). |
| `backend` | subagent | `.opencode/agents/backend.md` | Supabase schema/RLS, auth, server actions/queries, validators, types, tests. Sở hữu `src/server/**`, `src/lib/supabase/**`, `src/lib/validators/**`, `src/types/**`, `src/app/api/**`, `src/middleware.ts`/`src/proxy.ts`, `supabase/**`, `tests/**`, `e2e/**`. Được phép chạy `npx supabase*` / `npm run supabase*` khi task yêu cầu; chỉ ghi lên Supabase test project trừ khi user đồng ý rõ (D-032). |
| `frontend` | subagent | `.opencode/agents/frontend.md` | Storefront + admin UI, fonts, styling. Sở hữu `src/app/(shop)/**`, `src/app/(auth)/**`, `src/app/admin/**`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, các file root UI, `src/components/**`, `src/hooks/**`, `src/lib/utils.ts`, `src/lib/format/**`, `public/**`. |
| `qa` | subagent | `.opencode/agents/qa.md` | Review độc lập, **không sửa file**, được chạy các lệnh kiểm tra an toàn (lint, typecheck, test, test:e2e, build, `npx tsc --noEmit`, git đọc). |
| `devops` | subagent | `.opencode/agents/devops.md` | Dependencies, tooling config, `.env.example`, CI, Vercel. Sở hữu `package.json`, lockfile, config files, `scripts/**`, `docs/DEPLOYMENT.md`, `.opencode/**`, `graphify-out/**` (regenerate). |

- Quyền thực thi nằm trong `.opencode/agents/*.md`; đây là guardrail, không phải hộp cát bảo mật tuyệt đối.
- Không agent nào được `git push`, deploy production hoặc đọc `.env*` khi chưa có user đồng ý.
- File dùng chung (`package.json`, lockfile, config) **chỉ `devops` sửa**; dependency/tooling mới → giao `devops`.
- Supabase CLI: `backend` sở hữu mặc định (chỉ test project). `boss` được chạy `npm run supabase*` / `npx supabase*` khi user duyệt rõ (D-036), kể cả push migration hosted nếu user yêu cầu; không `db reset` remote, không in secret/không truyền `--password` trên command line, không push seed hosted nếu chưa duyệt.

## 5. Quy trình làm việc (bắt buộc)

1. **Bắt đầu phiên:** đọc `AGENTS.md`, `docs/TASKS.md`; đọc thêm `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` khi liên quan.
2. **Boss chốt task trong `docs/TASKS.md` trước khi giao việc:** ID, mục tiêu, phạm vi, file được sửa, acceptance criteria kiểm chứng được, lệnh verify, trạng thái (`TODO` / `IN_PROGRESS` / `REVIEW` / `BLOCKED` / `DONE`), `attempts`.
3. **Thiết kế trước khi code:** schema/contract/quyền truy cập chưa rõ → giao `architect` cập nhật `docs/ARCHITECTURE.md`.
4. **Giao việc qua `subagent` tool.** Subagent chạy context riêng, nên prompt phải đủ: task ID, file/docs cần đọc, hành vi mong muốn, file được sửa/không được sửa, acceptance criteria, lệnh verify, mẫu báo cáo (đã làm gì, file đổi, lệnh đã chạy + kết quả, blockers).
5. **Song song có kiểm soát:** chỉ giao `backend` và `frontend` cùng lúc khi tập file không giao nhau. Không bao giờ để hai agent cùng sửa một file.
6. **QA gate:** khi worker xong → cập nhật TASKS.md → giao `qa` kiểm tra. Chỉ đánh dấu `DONE` khi `qa` báo **PASS** và boss đã review diff.
7. **Boss commit local** (Conventional Commits, ví dụ `feat(shop): ...`, `fix(admin): ...`), mỗi commit gọn cho một task/nhóm logic.
8. **Báo cáo user bằng tiếng Việt**, ngắn gọn: đã xong gì, cách kiểm tra, bước tiếp theo, blockers.

### Retry cap (cứng)

- Mỗi task tối đa **2 lần gửi lại worker để sửa** sau fail QA/build (ghi `attempts` trong `docs/TASKS.md`, tối đa `2/2`).
- Nếu lần kiểm tra tiếp theo vẫn FAIL (tức fail quá 2 lần trên cùng task): **dừng ngay**, đánh dấu `BLOCKED`, báo user rõ: task ID, lỗi, đã thử gì, nguyên nhân nghi ngờ, phương án đề xuất.
- Không lách bằng task mới cùng nội dung, không hạ acceptance criteria, không xóa/skip test, không tắt lint/typecheck để pass.
- Không lặp lại y hệt một cách sửa khi chưa có giả thuyết mới.

### Definition of Done

- Đúng acceptance criteria trong `docs/TASKS.md`.
- `npm run lint`, `npm run typecheck`, `npm run build` PASS; test liên quan PASS (nếu đã có); QA verdict PASS.
- Không còn lỗi đã biết; không có secret trong code; tài liệu cập nhật nếu thay đổi contract/schema.

## 6. Quy tắc chất lượng & bảo mật

- Validate mọi input bằng Zod ở server; không tin dữ liệu client.
- Mọi chức năng admin kiểm tra quyền (role admin) ở server; RLS là lớp bảo vệ bổ sung.
- Secret/service role key chỉ dùng server-side; không log; không commit `.env*`; `.env.example` chỉ chứa tên biến + mô tả.
- Tiền tệ VND: lưu số nguyên (đồng); format hiển thị bằng `Intl.NumberFormat("vi-VN")`.
- Ngày giờ: lưu UTC, hiển thị theo `Asia/Ho_Chi_Minh`.
- Không dùng `any` khi có thể tránh; không tắt cảnh báo lint/TS để pass.
- Trước khi viết code Next.js 16: đọc tài liệu trong `node_modules/next/dist/docs/`.

## 7. Thiết kế & font tiếng Việt

- Font: **Cormorant Garamond** (display serif, fallback Playfair Display) + **Be Vietnam Pro** (body sans, fallback Inter) + **JetBrains Mono** (specs mono).
- Dùng `next/font/google` với `subsets: ["latin", "vietnamese"]`, `display: "swap"`, gán biến CSS vào `<html lang="vi">`.
- Các font trên đã được xác minh có subset `vietnamese` trên Google Fonts.
- Bắt buộc kiểm tra dấu tiếng Việt đầy đủ (Đ, ệ, ợ, ữ, ắ, ỹ, ẩ, ộ, ư, ơ…) ở heading, nút, placeholder và bảng thông số mono; không để fallback font nhảy giữa chữ có dấu và không dấu.
- Không tự ý dùng font khác nếu chưa kiểm tra hỗ trợ tiếng Việt.
- Design tokens (màu, chữ, spacing, radius) đặt trong `src/app/globals.css`.

## 8. Tài liệu

- `docs/PRD.md` — yêu cầu sản phẩm.
- `docs/ARCHITECTURE.md` — kiến trúc, data model, contract, phân quyền file.
- `docs/TASKS.md` — task board (nguồn sự thật về tiến độ).
- `docs/DECISIONS.md` — nhật ký quyết định.
- `docs/DEPLOYMENT.md` — hướng dẫn deploy (devops tạo khi tới Phase deploy).

## 9. Trạng thái hiện tại

- **Phase 0 hoàn tất:** scaffold Next.js 16.5.3 + shadcn/ui (`base-nova`) + bộ agent + docs; baseline `lint` / `typecheck` / `build` PASS; commit đầu tiên.
- **Bước tiếp theo:** mở OpenCode tại thư mục `project/` (default agent `boss`), chạy vòng 1 — **Phase 1:** hoàn thiện PRD + kiến trúc + task list.

## 10. graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost). Trong dự án này: worker (backend/frontend/architect/qa) **không tự chạy update**; `boss` chạy `npm run graphify:update` sau khi task DONE/commit (devops được chạy khi cần regenerate/report). Agent báo boss nếu graph thiếu symbol mới.
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
- **Quyền & phạm vi (aimbot):** `boss`, `backend`, `frontend`, `devops` được chạy `graphify *` / `npm run graphify*`; `qa`, `architect` chỉ chạy lệnh graphify đọc-only (`query`, `def`, `callers`, `callees`, `chain`, `importers`, `tests`, `outline`, `path`, `explain`).
- **Không đọc toàn bộ `graphify-out/graph.json`** (1.2 MB) hay paste `GRAPH_REPORT.md` vào context; luôn dùng lệnh terse/`query` để lấy vài dòng `file:line`, rồi chỉ đọc đúng dòng đó. Nếu graph thiếu/cũ hoặc lệnh lỗi → fallback `rg`/Read ngay, ghi chú ngắn, không thử lại mù.
- **Bắt buộc với boss:** mỗi prompt giao subagent khảo sát code phải có dòng: "Dùng graphify trước khi grep/Read code (AGENTS.md mục graphify); fallback rg/Read nếu graph thiếu. Tuân thủ mục tiết kiệm code/Ponytail trong AGENTS.md."

## 11. Tiết kiệm token & code tối giản (Ponytail đã tinh chỉnh cho aimbot)

> Nguồn: `DietrichGebert/ponytail` (MIT, commit `c018488` 2026-12-14), đã lược/tinh chỉnh tại `.opencode/skills/ponytail/SKILL.md` để không xung đột quy trình aimbot. Chỉ áp dụng cho **code/thay đổi**, không áp dụng cho yêu cầu chất lượng.

- **Đọc trước khi sửa:** đọc task + code liên quan (caller, test, config, fixture); sửa gốc một lần ở chỗ dùng chung. Đây không phải phần để "lười".
- **Thang giải pháp — chọn bậc đầu tiên đủ chạy:**
  1. Có thật cần tồn tại? Bỏ feature/option/flexibility không ai yêu cầu, nêu tên một dòng.
  2. Đã có trong repo (helper, component `src/components/ui`, service, pattern)? Tái dùng đúng như code xung quanh.
  3. Stdlib hoặc tính năng nền tảng (browser input, server action sẵn có…)? Dùng nó, trừ khi repo đã có component riêng tốt hơn.
  4. Dependency đã cài? Dùng nó. Không thêm dependency nếu chưa qua `devops`.
  5. Một dòng mà người đọc hiểu ngay? Một dòng.
  6. Còn lại: code tối thiểu đủ chạy.
- Không abstraction/wrapper/type conversion/option/config/boilerplate/"để sau" không được yêu cầu; giữ cấu trúc, layer, convention sẵn có; xóa tốt hơn thêm. Diff ngắn nhất chỉ tính sau khi biết hết nơi thay đổi chạm tới; một dòng khó đọc không phải là ngắn.
- Comment một dòng chỉ cho "vì sao" code không tự nói. Fix bug: tìm hết caller rồi sửa root cause. Move/merge code phải giữ error handling/validation.
- Logic mới không tầm thường (nhánh, vòng lặp, parser, tiền, security) phải có test nhỏ hoặc self-check; thay đổi tầm thường thì không cần.
- **Không bao giờ cắt:** validation ở trust boundary (Zod server), kiểm tra quyền admin, RLS, xử lý lỗi/mất dữ liệu, security, accessibility, font/dấu tiếng Việt, design/AC user đã yêu cầu, test/verification (`lint`, `typecheck`, `test`, `build`) theo task. Ponytail là "lười ở giải pháp", không phải bớt chất lượng.
- **Quy trình aimbot giữ nguyên:** QA gate, retry cap, báo cáo tiếng Việt đủ mục (đã làm gì, file đổi, lệnh đã chạy + kết quả, blockers) + thêm 1 dòng cuối **"Đã bỏ qua/không kiểm tra: ..."** kèm rủi ro nếu có. Không cài plugin/hook Ponytail toàn cục, không dùng lệnh `/ponytail`; skill chỉ nạp khi cần.
