# aimbot

Website thương mại điện tử **single-vendor** bán gaming gear (chuột, bàn phím, tai nghe, lót chuột, phụ kiện), giao diện tiếng Việt, giá VND. Định hướng thiết kế editorial cao cấp: tinh thần công nghệ chính xác kiểu ATK kết hợp vẻ sang trọng, tĩnh tại của APM Monaco / Van Cleef & Arpels.

> **Trạng thái:** Phase 0 hoàn tất (scaffold + bộ agent + docs). Đang chuyển sang Phase 1 — hoàn thiện PRD, kiến trúc và task list.

## Stack

- [Next.js 16](https://nextjs.org/docs) (App Router) + React 19 + TypeScript strict
- Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com) (style `base-nova`, Base UI)
- Supabase (Postgres + Auth + Storage) — cài đặt từ Phase 2
- Zod · Vitest/Playwright (dự kiến) · Deploy Vercel

## Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

```bash
npm run lint       # eslint .
npm run typecheck  # tsc --noEmit
npm run build      # next build
```

## Làm việc với đội agent (OpenCode)

Đội hình nằm trong `.opencode/agents/`:

| Agent | Vai trò |
|---|---|
| `boss` (primary, default) | Nhận yêu cầu, chia task, giao việc cho subagent, kiểm tra, commit local, báo cáo. Không sửa code app. |
| `architect` | Thiết kế data model, contract, page map, acceptance criteria (ghi `docs/`). |
| `backend` | Supabase schema/RLS, auth, server actions/queries, validators, tests. |
| `frontend` | Storefront + admin UI, fonts, styling. |
| `qa` | Review độc lập, chạy lint/typecheck/test/build; không sửa file. |
| `devops` | Dependencies, tooling config, `.env.example`, CI, Vercel. |

**Quan trọng:** mở OpenCode tại thư mục `project/` (không phải thư mục cha) để nạp đúng `.opencode/opencode.jsonc` với `default_agent: "boss"` và permissions của dự án:

```bash
cd project
opencode
```

Quy trình, ownership file, retry cap và quy tắc chất lượng: xem [`AGENTS.md`](./AGENTS.md).

## Tài liệu

- [`docs/PRD.md`](./docs/PRD.md) — yêu cầu sản phẩm
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — kiến trúc, data model, contract
- [`docs/TASKS.md`](./docs/TASKS.md) — task board
- [`docs/DECISIONS.md`](./docs/DECISIONS.md) — nhật ký quyết định

## Lưu ý Next.js 16

Phiên bản Next.js này có breaking changes. Trước khi viết code, đọc tài liệu trong `node_modules/next/dist/docs/` (xem hướng dẫn đầu file `AGENTS.md`).
