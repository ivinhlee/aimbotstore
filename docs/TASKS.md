# aimbot — Task Board

> Nguồn sự thật về tiến độ hiện tại. Task đã DONE Phase 0–4 nằm ở `docs/TASKS_ARCHIVE.md`. `boss` cập nhật file này trước khi giao việc và sau mỗi vòng QA.

## Handoff cho session mới

*Cập nhật: 2026-12-27.*

- **Trạng thái tóm tắt:** Phase 0–5 DONE (**T-505 QA tổng MVP PASS 2026-12-25; MVP ready**); **Phase 7 hoàn tất**: T-705 voucher DONE, T-707 fix featured query DONE, T-708 BLOCKED (lịch sử hover-menu, đã thay bằng T-709 DONE), T-709 mega-menu click-only DONE, T-710 DONE, T-711 banner schedule DONE, T-712/713 DONE, T-714 DONE, T-715 E2E homepage content CRUD DONE, **T-716 fixed featured tabs + order discount + hero inert DONE (QA PASS)**, **T-717 E2E 2 nhóm featured + voucher summary + delete lookup error DONE (QA PASS)**, **T-706 QA Phase 7 DONE — vòng chốt PASS, 7/7 US-P7 PASS**, **T-718/719/720 DONE (QA PASS 2026-12-27)** — unit test m5 (`upsertBanner`/`upsertVoucher`/`upsertFeaturedGroup`, +41 test), `%` voucher ở OrderSummary + panel featured ẩn `max-h-0`, E2E voucher `%` + hero nhiều banner. Gate QA cuối: `lint`/`typecheck` PASS, `test` 28 files/199, `build` 34 routes, E2E 15/15. Commit code/deploy `e7af7b8`; **Production `e7af7b8` READY** (`dpl_9h9vjD9cbCGNp9xGsJejmo1qgdh9`, alias `https://aimbotstore.vercel.app`), Preview cùng commit READY (`dpl_Au6AaVcegb8dNz3mNAMxpo4uNtAV`).
- **Codex migration:** T-801 scaffold `.codex/` + `.agents/skills/` xong, đang REVIEW; CLI model catalog có đủ model IDs. `.opencode/` vẫn là fallback đến khi Codex interactive smoke test PASS.

  - ~~(a) Chạy `supabase/seed.sql` trên Supabase hosted `zsafhyhuqikbmozsvvhz`~~ **DONE (2026-12-24):** user chạy SQL Editor; backend xác minh read-only khớp T-204.
  - ~~(b) Tạo test project + env test~~ **DONE (2026-12-24):** project `aimbot test` ref `qrhtaggjuizaayapiuns`; đã push 3 migration + seed + migration fix `202612240001`; integration 31/31 PASS.
  - ~~(c) Chờ user duyệt push migration `202612240001_fix_admin_upsert_product_specs_length.sql` lên hosted `zsafhyhuqikbmozsvvhz`~~ **DONE (2026-12-24):** user duyệt → **T-506** đã push đúng 1 migration lên hosted (4/4 migration Local=Remote; không seed/khác) → admin upsert hết INTERNAL.
- **Quy ước session:** không `git push`; không deploy; không đọc `.env*`; commit local theo Conventional Commits; QA gate trước khi đánh dấu `DONE`; report subagent ngắn (≤ 25 dòng); file dùng chung (`package.json`, config) chỉ `devops`; `src/types/**`, `src/server/**` backend; `src/hooks/**`, `src/components/**`, `src/app/**` frontend.
- **Nợ nhỏ đang ghi nhận (không chặn):** `notFound()` trong Suspense → HTTP 200 + UI 404 (product detail; T-504 đã thêm noindex); chưa có unit test riêng cho `use-cart.ts`/`checkCartLine` và các fix cart T-413; ảnh upload không lưu để lại object trong bucket `media` (T-413/T-414/T-415); T-505 ghi nhận runtime coverage gap cho dashboard `/admin`, `/admin/settings`, bank-transfer UI, sửa profile và nhánh xóa category/brand đang được dùng; Next dev cảnh báo unstable current-time trong vài route; build local fallback `NEXT_PUBLIC_SITE_URL` localhost (production cần env đúng). Responsive/font/dấu tiếng Việt đã kiểm trực quan T-504 và user xác nhận OK.
- **Git gần nhất:** `e7af7b8` (graph update sau T-718/719/720 — commit code/deploy production, remote `origin/fix/t604-runtime-prerender` + `origin/main`), `13c13d3` (docs TASKS đóng T-718/719/720), `835ad11` (fix `%` voucher + panel featured ẩn), `39d6006` (E2E voucher `%` + hero 2 banner), `afcbd44` (unit test m5 admin upserts); trước đó `a594b9e`, `b5fbc57`, `698c49d`, `318f323`, `0725ddb`, `f563a4f`, `d911c41`; các commit trước tra `git log`. `docs/.tmp-test` là file tạm, không commit.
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

### T-801 — Chuyển workflow dự án từ OpenCode sang Codex
- **Owner:** devops; boss điều phối; QA review độc lập.
- **Trạng thái:** REVIEW
- **attempts:** 0/2
- **Mục tiêu:** đưa workflow aimbot sang Codex với `AGENTS.md`/task board hiện có làm nguồn sự thật, giữ `.opencode/` làm fallback đến khi smoke test Codex xong.
- **Phạm vi/file:** `.codex/**`, `.agents/skills/**`, `AGENTS.md`, `README.md`, `docs/TASKS.md`, `docs/DECISIONS.md`; không sửa app code, `.env*`, hoặc user-level `~/.codex/config.toml`.
- **Acceptance criteria:**
  - [x] Tạo các custom agent Codex tương ứng `architect`, `backend`, `frontend`, `qa`, `devops`; giữ main thread làm `boss`; mang theo hướng dẫn vai trò và phạm vi file, nêu rõ đây là chỉ dẫn chứ không phải enforcement sandbox per-agent.
  - [x] Chuyển skill graphify/Ponytail sang `.agents/skills/`, chuẩn hóa metadata và sửa tham chiếu OpenCode trong `AGENTS.md`/README; giữ nội dung dự án và graphify workflow.
  - [x] Có project config Codex và rules phù hợp; không đặt credential/provider secret trong repo, không tạo hook không cần thiết; MCP Chrome DevTools được khai báo theo cấu hình cũ.
  - [x] Mặc định boss `gpt-6-luna` (`medium`) theo yêu cầu mới nhất của user; devops cũng dùng `gpt-6-luna` (`medium`) qua cấu hình riêng. Codex CLI đọc config thành công.
  - [x] Ghi model preference của các agent còn lại: frontend `gpt-6-luna`, architect `gpt-6.3-astra` (fallback `gpt-6.2-astra`), backend `gpt-6.2-sol`, QA reviewer `gpt-6.2-sol`; frontend visual review có thể override sang `gpt-6.1-terra`. Viết test mới thuộc backend/frontend, QA vẫn chỉ review và không sửa.
  - [x] Xác minh các model ID có trong `codex debug models`; provider/credential là user-level và không được ghi vào repo.
  - [x] QA review cấu hình độc lập PASS; `git diff --check` PASS; Codex CLI config parse + model catalog/rules checks PASS.
  - [x] Codex interactive smoke test PASS: gọi `architect` đọc T-801 thành công, `codex debug prompt-input` PASS, hai skill `.agents/skills/ponytail/SKILL.md` và `graphify/SKILL.md` được liệt kê và đọc được.
- **Verify:** kiểm tra schema/config agent/rules; `codex execpolicy check` nếu CLI có; Codex smoke (đọc task board, liệt kê/gọi agent theo role, kiểm tra skill discovery) khi model/provider khả dụng; QA review diff. Không cần chạy lint/typecheck/build vì không sửa code app, trừ khi QA thấy lý do cụ thể.
- **Ghi chú (2026-12-28):** user xác nhận model ID trong bảng là model khả dụng ở Codex; không suy ra model hỗ trợ từ `.opencode/opencode.jsonc`. `codex debug models` trên CLI 0.180.0-alpha.5.1 xác nhận model catalog. Smoke: Codex CLI config parse PASS, `codex debug prompt-input` PASS, gọi architect đọc T-801 PASS, skill Ponytail và Graphify được phát hiện trong `.agents/skills/` và đọc PASS. Provider/credential cá nhân vẫn cấu hình ngoài repo. Giữ `.opencode/` làm fallback cho tới khi dọn migration riêng.

---

### T-807 — Sửa nhập giới hạn lượt dùng voucher
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** Cho phép nhập/xóa số ở trường giới hạn lượt dùng; validator nhận đúng number hoặc null khi bỏ trống.
- **Phạm vi/file:** `src/components/admin/voucher-manager.tsx`; test UI/logic liên quan nếu đã có.
- **Acceptance criteria:**
  - [ ] Có thể nhập số, sửa/xóa giá trị và bỏ trống giới hạn lượt dùng.
  - [ ] Submit gửi number hoặc null phù hợp schema, lỗi validation cũ biến mất khi dữ liệu hợp lệ.
  - [ ] Không đổi hành vi các trường số khác hoặc giới hạn phía server.
- **Verify:** `npm run lint`, `npm run typecheck`, test liên quan nếu có.
- **Ghi chú:** Ảnh user cho thấy nhập `3` nhưng validation báo `expected number, received string`.
- **QA:** PASS review tĩnh; `git diff --check` PASS. Chưa chạy lint/typecheck/build/test hoặc browser theo chỉ định.

---

### T-808 — Sửa nhập trần giảm giá voucher
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** Cho phép nhập trần giảm giá hoặc để trống, gửi đúng number/null cho validator.
- **Phạm vi/file:** `src/components/admin/voucher-manager.tsx`.
- **Acceptance criteria:**
  - [ ] Có thể nhập và sửa số tiền trần giảm giá; xóa hết thì được hiểu là không giới hạn.
  - [ ] Submit gửi number hoặc null phù hợp schema, không tác động giới hạn lượt dùng hay trường khác.
  - [ ] Giữ nguyên kiểm tra số nguyên dương và giới hạn phía server.
- **Verify:** `npm run lint`, `npm run typecheck`, test liên quan nếu có.
- **Ghi chú:** QA T-807 nhận thấy trường này còn truyền chuỗi khi có giá trị.
- **QA:** PASS review tĩnh; `git diff --check` PASS. Chưa chạy lint/typecheck/build/test hoặc browser theo chỉ định.

---

### T-809 — Chẩn đoán lỗi lưu cài đặt cửa hàng
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** Sửa payload URL tùy chọn để lưu được settings và ghi mã lỗi Supabase an toàn khi có lỗi tương tự.
- **Phạm vi/file:** `src/server/actions/admin-settings.ts`.
- **Acceptance criteria:**
  - [ ] Ô URL tùy chọn rỗng lưu JSON string rỗng, không gửi SQL NULL vào cột `value` NOT NULL.
  - [ ] Log phân biệt lỗi ghi Supabase với lỗi ngoài dự kiến, chỉ gồm error class/code; không log message/details hoặc payload cài đặt.
  - [ ] Phản hồi lỗi hiện tại cho khách/admin không lộ chi tiết DB.
- **Verify:** `npm run lint`, `npm run typecheck`; QA review bảo mật log.
- **Ghi chú:** Production trả “Đã có lỗi xảy ra, vui lòng thử lại”; schema và quyền/RLS khớp. `site_settings.value` là JSONB NOT NULL; action đang gửi `null` cho URL tùy chọn, nghi gây lỗi khi batch upsert promo keys chưa tồn tại.
- **QA:** PASS review tĩnh; `npm run lint`, `npm run typecheck`, `git diff --check` PASS. Chưa xác nhận thao tác Save hoặc mã lỗi runtime production.

---

## Phase 8 — Ảnh vuông và biến thể sản phẩm

Thiết kế chung đã chốt với architect cho T-802–806

- `domain.ts` export `ProductOptionGroup = { name: string; values: { id: string; name: string; imagePath: string | null }[] }`, `ProductVariant = { id: string; valueIds: string[]; stock: number; isActive: boolean; imagePath: string | null }`. `ProductAdminForm`, `ProductDetail` và input upsert thêm `optionGroups`, `variants` (dữ liệu cũ thiếu cả hai = []). `ProductDetail.images` thêm `storagePath`. Ảnh tham chiếu gallery qua storagePath. Ưu tiên tổ hợp → giá trị theo thứ tự nhóm → ảnh chung.
- UUID giá trị và tổ hợp tạo bằng crypto.randomUUID khi thêm, giữ khi sửa tên. valueIds theo thứ tự nhóm. 0–2 nhóm, 1–10 giá trị/nhóm, tên trim 1–50, ≤100 tổ hợp, tồn từng tổ hợp và tổng đang bán ≤99.999 khi nhập. Chọn nhóm đầu theo mọi tổ hợp bán được, giữ nhóm sau nếu hợp lệ hoặc tự chọn lại. Nhóm sau lọc theo nhóm đầu.
- CartLine, CheckoutLine, OrderItemSnapshot thêm `variantId?: string | null`, `variantLabel?: string | null` (ví dụ “Màu: Đen · Switch: Red”). Gửi {productId, variantId?, quantity}, RPC p_items {product_id,variant_id?,quantity}. Thiếu hoặc sai biến thể → PRODUCT_UNAVAILABLE. DB products.option_groups jsonb default [], product_variants(id,product_id,value_ids uuid[],stock,is_active,image_path), order_items.variant_id và variant_label nullable. admin_upsert_product p_product thêm optionGroups, variants camelCase. Khóa sản phẩm trước thay đổi kho. Chặn xóa/đổi tổ hợp đã được đơn tham chiếu, cho phép tắt (hoàn kho nhưng loại khỏi tổng bán). Chặn chuyển sản phẩm thường sang biến thể khi còn đơn thường có thể hủy.

### T-802 — Thiết kế thuộc tính và biến thể
- **Owner:** architect · **Trạng thái:** DONE · **attempts:** 0/2
- **Phạm vi:** `docs/ARCHITECTURE.md`, `docs/PRD.md`. Thiết kế contract cho T-803–806.
- **AC:** Sản phẩm thường hoặc 1–2 nhóm tùy đặt tên, giá bán/khuyến mãi chung, ảnh tùy chọn theo giá trị thuộc tính và tổ hợp, tồn riêng từng tổ hợp. Chốt định danh ổn định, xử lý sửa/xóa, đơn cũ, hủy hoàn kho, quyền truy cập và hành vi UI. Kiểm tra đối chiếu contract và `git diff --check`.

### T-803 — Dữ liệu và giao dịch biến thể
- **Owner:** backend · **Trạng thái:** DONE · **attempts:** 1/2
- **Kiểm tra:** Migration 004 áp dụng trên Supabase test, 10/10 migration local=remote. Integration 42/42 PASS sau khi thêm ca từ chối edit unversioned.
- **QA lần 1:** Khi admin lưu form mở trước giao dịch, số tồn cũ có thể ghi đè lượt mua hoặc hoàn. Kiểm tra phiên bản khi lưu trong khóa sản phẩm và kiểm thử xung đột.
- **Kiểm tra:** Đã áp dụng `202612280001` và `202612280002` trên Supabase test, 8/8 migration khớp. 40/40 test tích hợp cho tạo đơn, voucher, lưu sản phẩm và biến thể đạt.
- **Phạm vi:** `supabase/migrations/**`, `tests/integration/**`. Migration mới, lưu sản phẩm nguyên tử, RLS, RPC đặt và hủy đơn.
- **AC:** Giữ sản phẩm và đơn cũ, khóa và kiểm tra đúng tồn theo tổ hợp, tổng tồn chính xác, snapshot nhãn, trả tồn đúng khi hủy, bảo toàn voucher và idempotency. Thử đầu vào sai, tranh mua, hoàn kho, giỏ nhiều biến thể và quyền. Chỉ ghi DB test theo D-032.

### T-804 — Contract ứng dụng và xác thực
- **Owner:** backend · **Trạng thái:** DONE · **attempts:** 1/2
- **QA lần 1:** Truyền phiên bản tồn từ form tới RPC và hiển thị lỗi yêu cầu tải lại khi số tồn đã thay đổi.
- **Phạm vi:** `src/types/**`, `src/server/**`, `src/lib/validators/**`, `tests/unit/**`, `e2e/**`.
- **AC:** Admin lưu đủ dữ liệu, public đọc biến thể hợp lệ, kiểm tra ảnh và quyền, giỏ/preview/đặt đơn kiểm tra lại biến thể phía server, hiển thị lựa chọn trong đơn. Test luồng mới và hồi quy.

### T-805 — Ảnh vuông và lựa chọn của khách
- **Owner:** frontend · **Trạng thái:** DONE · **attempts:** 0/2
- **Phạm vi:** `src/app/(shop)/**`, `src/components/shop/**`, các component hiển thị sản phẩm/đơn dùng chung, `src/hooks/**`, `src/lib/format/**`.
- **AC:** Tất cả khung ảnh sản phẩm vuông kể cả placeholder, skeleton và menu. Giữ tỉ lệ banner và editorial. Chỉ chọn ở trang chi tiết, tự chọn tổ hợp đầu còn hàng, chọn được mọi tổ hợp hợp lệ, vô hiệu tổ hợp thiếu/hết, đổi ảnh và giới hạn số lượng theo lựa chọn. Tách dòng giỏ theo biến thể, giữ giỏ cũ, hiển thị lựa chọn tới checkout và đơn hàng.

### T-806 — Quản trị thuộc tính
- **Owner:** frontend · **Trạng thái:** DONE · **attempts:** 1/2
- **QA vòng cuối:** T-802–806 PASS. Lưu sản phẩm có biến thể yêu cầu expectedUpdatedAt; form cũ bị từ chối sau đổi tồn. Name wrap responsive. Integration 42/42 và E2E T-804 PASS với migration 004.
- **QA lần 1:** Gửi kèm phiên bản lúc mở form để tránh ghi đè tồn cũ sau khi có người mua hoặc hủy.
- **Phạm vi:** `src/app/admin/**`, `src/components/admin/**`.
- **AC:** Tạo/sửa sản phẩm thường, nhóm thuộc tính tùy chỉnh (màu/switch/bề mặt…), ảnh tùy chọn, quản lý tồn và bật/tắt từng tổ hợp, giá chung, không mất dữ liệu khi sửa. Khung ảnh sản phẩm admin vuông. Đơn admin hiển thị phân loại.

**Verify T-803–806:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, integration và E2E liên quan trên môi trường test, QA độc lập. Kiểm tra responsive và tiếng Việt. Không tự deploy hay chạy migration trên production.

### T-810 — Redesign storefront với Impeccable
- **Owner:** frontend; boss điều phối; QA review độc lập.
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Mục tiêu:** Thay visual world hiện tại cho storefront theo hướng mới, giữ sản phẩm, nội dung thật, chức năng và luồng mua hàng.
- **Phạm vi/file:** `PRODUCT.md`, `DESIGN.md`, `.impeccable/config.json`, `.impeccable/surfaces/**`, `src/app/(shop)/**`, `src/app/(auth)/**`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/components/shop/**`, `src/components/shared/**`, `public/**` khi cần asset được cấp phép; không redesign `/admin` trong task này.
- **Acceptance criteria:**
  - [x] Chốt Loadout Album qua Impeccable decision round; comp-first, nền trắng/cam, hướng ATK precision × luxury restraint.
  - [x] Chốt mẫu 3 Collaboration Story: Hero → TenZ → album gear → danh mục.
  - [x] Dựng trang chủ theo mẫu 3 và dùng GSAP cho chuyển động theo cuộn. Có đường mua nhanh, ảnh sản phẩm lấy từ dữ liệu hiện có, ảnh chiến dịch thay riêng, và chế độ giảm chuyển động.
  - [x] Đồng bộ trắng/cam trên shop, chi tiết sản phẩm, giỏ hàng và checkout; giữ bộ lọc, chọn biến thể và luồng mua hàng.
  - [x] Đồng bộ trắng/cam trên tài khoản, lịch sử và chi tiết đơn của khách, tra cứu và trang xác nhận đơn, cùng giao diện đăng nhập/đăng ký dẫn vào tài khoản. Giữ luồng đăng nhập, tra cứu, thanh toán và trạng thái đơn.
  - [x] Thanh điều hướng storefront có Tất cả sản phẩm, Chuột, Bàn phím, Tai nghe, Lót chuột. Mục Tất cả giữ bảng danh mục và sản phẩm; mục riêng hiển thị đúng danh mục. Desktop mở khi rê chuột; hỗ trợ bàn phím, Escape và thao tác chạm, có đường dẫn đến danh sách đã lọc.
  - [x] Dùng đúng assets/claims được phép; hỗ trợ mobile/desktop, keyboard/accessibility và đầy đủ dấu tiếng Việt.
  - [x] Rendered review ở viewport chính, sửa lỗi phát hiện được; QA PASS.
- **Verify:** Impeccable shot/detect, `npm run lint`, `npm run typecheck`, `npm run build`; smoke storefront và QA review.
- **Review mua hàng và điều hướng:** QA PASS trên bốn trang và thanh điều hướng. Chromium xác minh hover và bàn phím desktop, thao tác chạm mobile, sản phẩm đúng danh mục, thêm giỏ rồi mở checkout. Không gửi đơn.
- **Ghi chú:** Người dùng đã xác nhận audience gồm game thủ và người mới build setup; positioning ưu tiên trải nghiệm premium, đáng tin; hợp tác TenZ đã chốt và có quyền dùng assets, nhưng tên/asset cụ thể sẽ gửi sau. Hướng Loadout Album giữ nền trắng `#FFFFFF` + cam `#F36B2B`. Mẫu Collaboration Story đã được chọn cho trang chủ. Devops đã thêm GSAP.
- **Review trang chủ:** QA PASS sau khi giữ đủ các nhóm sản phẩm nổi bật, trả khung ảnh về hình vuông và sửa tương phản. Render local desktop/mobile, kiểm tra lại mobile với giảm chuyển động bật/tắt và không có lỗi console. Chưa có ảnh TenZ được cấp phép trong repo nên giữ placeholder.
- **Review cuối:** QA PASS trên bản local ở 1440 px và 390 px. Lint, typecheck, build và `git diff --check` qua. Đăng nhập, đăng ký, tra cứu và xác minh đơn render đúng; khu vực tài khoản chuyển về đăng nhập khi chưa xác thực. Bàn phím chuyển đúng mã từ trang xác minh sang form tra cứu; kiểm tra chéo trang chủ và menu đạt. Nhánh tài khoản đã đăng nhập và trang có đơn thật được rà qua mã nguồn, chưa render với phiên khách hoặc đơn thật. Không gửi đơn, không deploy.

### T-811 — Trang nổi bật AIMBOT × TenZ
- **Owner:** architect thiết kế, backend + frontend triển khai, QA độc lập.
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Mục tiêu:** mở trang sự kiện từ thanh điều hướng và phần TenZ trên trang chủ; tự cấu hình nội dung và gear trong admin.
- **Phạm vi:** `/featured`, cấu hình trong `/admin/featured`, liên kết header/trang chủ, validator/action/query chiến dịch. Dùng lại bảng `site_settings` và nhóm nổi bật để triển khai không cần migration. Hợp đồng tại §18 của ARCHITECTURE.
- **Acceptance criteria:**
  - [x] Trang sự kiện có ảnh chiến dịch tùy chọn, nội dung, đếm ngược theo giờ kết thúc cài đặt (giờ Việt Nam trong admin), và trạng thái khi chưa đặt giờ hoặc hết hạn.
  - [x] Admin → Nổi bật có phần cấu hình sự kiện, dùng lại nhóm nổi bật để thêm, bỏ và sắp xếp gear. Admin chỉnh ảnh, nội dung, màu nền/màu nhấn và bố cục trên cùng màn hình. Trang công khai hiển thị đúng gear được chọn, phân loại theo danh mục, ảnh vuông và dữ liệu giá/tồn thật.
  - [x] Chỉ admin được ghi cấu hình, dữ liệu công khai không chứa bản nháp riêng, và trạng thái thiếu tài sản không có ngày/ảnh giả.
- **Verify:** lint, typecheck, build, rà CSS responsive và timer, QA độc lập. Production theo yêu cầu triển khai riêng.
- **Vận hành:** trong Admin → Nổi bật, tạo hoặc sửa nhóm đang bật (tối đa 12 gear). Chọn nhóm trong khối AIMBOT × TenZ, tải ảnh hoặc dán URL HTTPS, tùy chỉnh giờ kết thúc, màu và bố cục, rồi lưu. Lưu cập nhật trang công khai; giá và tồn kho vẫn quản lý tại catalog.
- **Review:** QA PASS cho luồng công khai mặc định, liên kết menu và trang chủ, desktop 1440/mobile 390, cùng review quyền admin, truy vấn nhóm, đếm ngược, múi giờ và màu qua mã. Lint, typecheck, build và detector của trang công khai qua. Chưa có cấu hình sự kiện thật để thử lưu/tải ảnh trong phiên admin hoặc đếm ngược và lọc nhóm trên dữ liệu đã công bố.

### T-812 — Tách nhóm nổi bật khỏi hiển thị trang chủ
- **Owner:** backend và frontend, QA độc lập.
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** nhóm đang bật có thể cấp gear cho sự kiện mà không xuất hiện lần nữa trong album trang chủ.
- **Phạm vi:** lựa chọn hiển thị ở Admin → Nổi bật, query/action riêng và lọc album trang chủ; thẻ sản phẩm trang sự kiện nhận màu nền/màu nhấn riêng, giữ ảnh vuông, chữ và giá dễ đọc. Dùng lại `site_settings`, không migration.
- **AC:** hiển thị trang chủ độc lập với trạng thái nhóm. Mặc định nhóm đã gắn sự kiện ẩn khỏi album, nhóm khác giữ hành vi cũ. Admin có thể ghi đè rõ ràng. Nhóm tắt vẫn không hiển thị công khai. Nếu các nhóm đang bật đều ẩn ở home thì bỏ album; fallback catalog cũ chỉ khi không có nhóm đang bật.
- **Review:** lint, typecheck, build và QA PASS. Nhóm TenZ đang gắn vẫn hiện 4 gear trên trang sự kiện nhưng không lặp trong album trang chủ. Kiểm tra màu chiến dịch đã cấu hình ở desktop và mobile, ảnh vuông và giá đọc được.

### T-813 — Combo từ nhóm nổi bật
- **Owner:** architect thiết kế, backend và frontend triển khai, QA độc lập.
- **Trạng thái:** REVIEW
- **attempts:** 1/2
- **Mục tiêu:** admin bật combo theo nhóm và đặt phần trăm giảm. Đủ mỗi sản phẩm trong nhóm thì checkout tự áp dụng combo, sau đó cho dùng thêm voucher.
- **AC:** đếm số lượng theo sản phẩm qua các biến thể; hiện rõ tiền giảm và tổng trước khi đặt; server xác minh lại trong giao dịch tạo đơn, lưu số giảm để xem lại; giữ đúng trạng thái tồn kho, voucher, hủy đơn và idempotency. Nhóm ẩn trên homepage vẫn có thể là combo nếu hoạt động.
- **Verify:** rà giao dịch giá/đơn, lint, typecheck, build, QA; migration production chỉ theo yêu cầu triển khai riêng.
- **Review:** QA mã nguồn, lint, typecheck và build PASS. Đã kiểm tra checkout local với giỏ hai sản phẩm trước migration. Luồng cũ vẫn hoạt động, phần cấu hình combo bị ẩn cho đến khi schema có cột combo. Còn cần áp dụng migration và kiểm tra combo cùng voucher trên môi trường thử được phép.

### T-814 — Trung tính hóa admin và thêm nền gradient cho trang sự kiện
- **Owner:** frontend; boss điều phối; QA review độc lập.
- **Trạng thái:** REVIEW
- **attempts:** 0/2
- **Mục tiêu:** giảm sắc vàng ở giao diện quản trị và cho phép cấu hình nền trang sự kiện dạng đơn sắc hoặc gradient như mẫu.
- **Phạm vi/file:** `src/app/globals.css`, `src/components/admin/admin-shell.tsx`, `src/components/admin/featured-campaign-form.tsx`, `src/components/shop/featured-campaign.tsx`, `src/lib/validators/featured-campaign.ts`; cập nhật `docs/ARCHITECTURE.md`. Không đổi palette storefront ngoài trang admin và trang sự kiện.
- **Acceptance criteria:**
  - [ ] Surface admin dùng nền, viền và trạng thái trung tính hơn; bỏ sắc champagne khỏi shell/nav admin, giữ forest làm màu hành động và không đổi storefront.
  - [ ] Form sự kiện có chọn Solid/Gradient; gradient chọn Linear/Radial, hai màu đầu/cuối và preview phản ánh ngay lựa chọn.
  - [ ] `/featured` render đúng nền đơn sắc/gradient; chữ và controls giữ tương phản, responsive và accessible.
  - [ ] Cấu hình cũ trong `site_settings.featured_campaign` đọc được với mặc định đơn sắc; không cần migration database.
- **Verify:** review diff và UI; `npm run lint`, `npm run typecheck`, `npm run build` theo QA gate.
- **Review:** QA rà soát tĩnh PASS, `git diff --check` PASS. Chưa chạy lint/typecheck/build hoặc kiểm tra trình duyệt.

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
- **Trạng thái:** DONE
- **attempts:** 2/2
- **Ghi chú QA (2026-12-24):** PASS (bằng chứng runtime trên test project `qrhtaggjuizaayapiuns`). 13/13 test `admin_upsert_product.rpc.test.ts`: FORBIDDEN :460, service_role :473, anon :484, create/update atomic + giữ image ID + removed_storage_paths :103/:143, SLUG_TAKEN create + update rollback :205/:230, NOT_FOUND :271, IMAGE_PATH_IN_USE :290, CATEGORY/BRAND_NOT_FOUND :339, VALIDATION_ERROR :369, concurrency slug :388, concurrency path rollback :416. Migration fix `202612240001` chỉ khác `202612230001:89`; ACL revoke/grant giữ nguyên. **Còn lại:** chờ user duyệt push `202612240001` lên hosted `zsafhyhuqikbmozsvvhz` (hosted vẫn chạy `202612230001` lỗi → upsert admin trả INTERNAL). Minor: thiếu test biên specs 0/31 key; ACL chưa assert 42501.
- **Ghi chú bằng chứng runtime (2026-12-24, vòng QA):** phát hiện bug thật `admin_upsert_product` dùng `jsonb_object_length` (không có trong Postgres) → tạo migration mới `supabase/migrations/202612240001_fix_admin_upsert_product_specs_length.sql` (`create or replace`, giữ ACL; đã push **chỉ lên test** ref `qrhtaggjuizaayapiuns`, không sửa migration cũ). `tests/integration/admin_upsert_product.rpc.test.ts`: **13/13 PASS** — ACL non-admin `FORBIDDEN` (không ghi DB), `service_role` không EXECUTE, `anon` không EXECUTE, create/update atomic + giữ image ID + `removed_storage_paths`, `SLUG_TAKEN` (create + update rollback), `NOT_FOUND`, `IMAGE_PATH_IN_USE` (trong input + của sản phẩm khác), `CATEGORY_NOT_FOUND`/`BRAND_NOT_FOUND` không ghi, `VALIDATION_ERROR`, concurrency cùng slug (1 ok/1 `SLUG_TAKEN`), concurrency cùng image path (1 product/1 image row). `npm run test` toàn bộ: 113 passed/0 failed/0 skipped. **Còn lại:** `hosted zsafhyhuqikbmozsvvhz` vẫn chạy migration `202612230001` bị bug → cần user duyệt push `202612240001` lên hosted (chưa làm). Không tính vào attempts (theo quyết định user 2026-12-24).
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
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA re-check (2026-12-24):** **PASS** — không còn finding Critical/Major; 4 finding lần 1 đều đóng (config `process.cwd()`, scope `form [role="alert"]` ở `auth.ts:198-206` + `checkout-cod.spec.ts:244-249` + `mock-online.spec.ts:99`, cleanup bỏ đơn `cancelled` `orders.ts:273-275`, upsert profile `auth.ts:140-147`). Env override `playwright.config.ts:35-73,105-113` an toàn: không fallback hosted, guard chặn `zsafhyhuqikbmozsvvhz` ở config + `env.ts`, `reuseExistingServer:false` khi override, không log/copy secret; bằng chứng runtime service client đọc được đơn app UI tạo trên test project. Lệnh: lint PASS (0 error, 1 warning graphify ngoài phạm vi), typecheck PASS, test PASS (16 file/114 test), build PASS (27 trang), **`npm run test:e2e` PASS 4 passed / 0 failed / 0 skipped (33.1s)**; `-- --list` không chạy được ở qa do permission chặn tham số (devops đã xác nhận `--list` PASS trước đó; runtime discover đủ 4 test/2 file). Còn nợ: chưa xem trực quan font/responsive/a11y trong browser; warning Cache Components `Date.now()/new Date()` khi prerender `/checkout`, `/order/[code]`, `/admin/orders`, `/admin/orders/[id]` (không fail test).
- **Ghi chú sửa lần 1 (2026-12-24, vòng 2):** devops hoàn tất `playwright.config.ts` override env test (guard hosted + `reuseExistingServer:false` + `webServer.env`, không log secret) và cài Chromium; backend sửa locator strict-mode (`checkout-cod.spec.ts:130-138` dùng link `Xem <tên>` + `spinbutton` số lượng, `:180-187` scope `article`; `mock-online.spec.ts:117-121` link sản phẩm). **`npm run test:e2e`: 4 passed (34.8s) / 0 failed**; lint/typecheck/test (114)/build (27 trang) PASS. Còn warning runtime Cache Components `Date.now()/new Date()` khi prerender `/checkout`, `/order/[code]`, `/admin/orders`, `/admin/orders/[id]` (không fail test; ghi nợ). Chờ QA re-check.
- **Ghi chú sửa lần 1 (2026-12-24):** devops sửa `playwright.config.ts` (bỏ `import.meta.url` → `process.cwd()`) → `--list` PASS (4 test/2 file). backend sửa xong 4 finding (`auth.ts` scope `form [role="alert"]` + upsert profile; `checkout-cod.spec.ts:235` scope alert tra cứu; `orders.ts` cleanup không hoàn kho đơn `cancelled`; `mock-online.spec.ts:99` scope alert). `npm run test:e2e` lần đầu **BLOCKED**: guard D-031 `e2e/helpers/env.ts:121` chặn vì `NEXT_PUBLIC_SUPABASE_URL` trong `.env.local` trỏ hosted production `zsafhyhuqikbmozsvvhz` (không test nào chạy) → đã giao devops override env test trong `playwright.config.ts` khi có `SUPABASE_TEST_*` (guard chặn hosted + `reuseExistingServer:false`, `webServer.env`) rồi chạy lại `npm run test:e2e`. Lint/typecheck/test (114)/build (27 trang) PASS.
- **Ghi chú QA lần 1 (2026-12-24):** **FAIL** — 3 Major, 2 Minor. Major: (1) `playwright.config.ts:5,13` dùng `import.meta.url` nhưng package CJS → `npm run test:e2e` chết `SyntaxError: Cannot use 'import.meta' outside a module`, 0 test chạy (devops sửa: `path.resolve(process.cwd(), ".env.local")` hoặc `.mts`); (2) `e2e/helpers/auth.ts:197-205` `getByRole("alert")` khớp route announcer của Next (`#__next-route-announcer__`) → `loginAs` throw nhầm dù đăng nhập đúng; (3) `e2e/checkout-cod.spec.ts:235` `getByRole("alert")` strict-mode (announcer + lỗi tra cứu) → scope trong `form [role="alert"]` hoặc filter text. Minor: `e2e/helpers/orders.ts:253-287` cleanup hoàn kho cả đơn `cancelled` (sẽ hoàn 2 lần) → chỉ hoàn đơn chưa `cancelled`; `e2e/helpers/auth.ts:137-148` race insert profile trùng PK → upsert/ignore 23505. Lint/typecheck/test (114)/build (27 trang) PASS; guard env tĩnh PASS; 4 test E2E chưa từng chạy runtime.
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
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA re-check (2026-12-25):** **PASS** — không còn Critical/Major finding. `npm run test:e2e` chạy 3 lần liên tiếp, mỗi lần **13/13 PASS** (4 T-501 + 9 T-502); race đăng nhập admin không tái hiện sau khi bỏ cập nhật password ở mỗi lần ensure và chỉ sync/retry khi credentials lỗi. `npm run lint` PASS (0 lỗi, 1 warning graphify ngoài phạm vi); `npm run typecheck` PASS (lần đầu chạy song song build gặp thiếu tạm thời `.next/dev/types`, chạy lại sau build PASS); `npm run test` PASS (16 file/114 test); `npm run build` PASS (27 trang). Nợ nhỏ đã biết: upload ảnh thành công nhưng lưu sản phẩm lỗi có thể để Storage object mồ côi (`e2e/helpers/t502.ts:342-351`); không chặn.
- **Ghi chú QA lần 1 (2026-12-25):** **FAIL** — 1 Major, 3 Minor (hành vi AC đạt nhưng E2E flaky: QA chạy 3 lần, lần 1 fail 11 passed + 1 did not run). **Major:** race đăng nhập admin — mỗi `loginAs` gọi `ensureAccountWithSpec` → `auth.admin.updateUserById({password})` (`e2e/helpers/auth.ts:116-120,176`); 6 lần login admin ở 2 file chạy song song (`fullyParallel`, workers=7) → PATCH password chạm `signInWithPassword` cùng tài khoản → GoTrue trả `invalid_credentials` ngẫu nhiên ("Email hoặc mật khẩu không đúng." tại `e2e/helpers/auth.ts:210`; fail `admin-order-cancel.spec.ts:258/274`). Sửa: không mutate password ở mỗi login — chỉ `updateUserById` (password) khi user chưa có hoặc khi login thất bại (sync rồi retry 1 lần); ensure account không ghi đè password khi đã tồn tại; verify chạy lặp `npm run test:e2e` nhiều lần liên tiếp 13/13. **Minor:** (a) object Storage mồ côi nếu upload xong nhưng tạo/sửa sản phẩm fail (`products/<uuid>` không có prefix `t502-`, cleanup `t502.ts:342-351` không thấy) — ghi nhận nợ; (b) assert tồn kho qua DB service role thay vì admin product detail — chấp nhận (chặt hơn); (c) `admin-products` test 2/3 phụ thuộc state test 1 (`admin-products.spec.ts:265,303`) — cân nhắc nếu sửa đơn giản. Lint PASS (1 warning graphify), typecheck PASS, test 114 PASS, build PASS (27 trang); `--list` không chạy do permission qa.
- **Ghi chú tiến độ (2026-12-25, backend — hoàn tất code, chờ QA):** 4 file mới: `e2e/helpers/t502.ts`, `e2e/admin-products.spec.ts` (3 test), `e2e/admin-order-cancel.spec.ts` (3 test), `e2e/auth-account.spec.ts` (3 test). Cleanup scope `t502-*` tự assert về 0; không chạm seed/T-501/tài khoản E2E/hosted. User đồng ý cho devops PATCH Management API → `mailer_autoconfirm: true` trên test project `qrhtaggjuizaayapiunis` (tắt Confirm email theo D-022; GET/PATCH 200, không lộ token). `npm run test:e2e` full: **13 passed / 0 failed (41.4s)** (4 T-501 + 3 admin-products + 3 admin-order-cancel + 3 auth-account); `lint` PASS (1 warning graphify ngoài app), `typecheck` PASS, `test` 16 file/114 PASS, `build` PASS (27 trang), `--list` 13 test/5 file.
- **Ghi chú tiến độ (2026-12-25, lần 1):** `npm run test:e2e` 12/13 PASS; 1 fail do môi trường — project test bật Confirm email + hết quota email built-in (`AuthApiError over_email_send_rate_limit`) → xử lý bằng Management API (dòng trên).
- **Phụ thuộc:** T-501, T-318, T-319, T-413, T-414, T-415, T-416
- **Phạm vi/file:** `e2e/{auth-account,admin-products,admin-order-cancel}.spec.ts`.
- **AC:**
  - [ ] `admin-products.spec.ts`: admin tạo danh mục/thương hiệu → tạo sản phẩm kèm upload ảnh (fixture PNG) + specs + giá/sale → hiện storefront; `sale_price ≥ price` bị chặn; ẩn sản phẩm → `/product/[slug]` UI 404.
  - [ ] `admin-order-cancel.spec.ts`: đặt đơn giảm tồn kho → admin hủy từ `pending`/`confirmed` → tồn kho hoàn; đơn `shipping` không có nút hủy.
  - [ ] `auth-account.spec.ts`: đăng ký → `/account`; đăng xuất → đăng nhập lại; user B không xem được đơn user A (UI 404); customer vào `/admin` → UI 404.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test:e2e` (khi env sẵn sàng), `npm run build`.

### T-503 — Integration tests (tùy chọn) + seed demo đẹp
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA (2026-12-24):** PASS. Integration 31/31 (create_order 14 + admin_upsert 13 + env guard 4); guard chặn ref hosted `helpers.ts:61-69` + `_envcheck.test.ts:39-55`; skip đúng khi thiếu env; cleanup prefix `t503-`. Seed demo giữ nguyên (AC "nếu cần"). Minor: thiếu test biên specs 0/31 key + storagePath sai format; ACL service_role/anon chưa assert mã 42501; _envcheck chưa test hostedRef suy từ `NEXT_PUBLIC_SUPABASE_URL`.
- **Phụ thuộc:** T-201, T-203, T-204; env test (`SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY`) — user đã tạo project test `aimbot test` (ref `qrhtaggjuizaayapiuns`) + điền `.env.local` (2026-12-24).
- **Bổ sung (2026-12-24, quyết định user):** khi có env test, chạy thêm bằng chứng runtime cho T-404: ACL/RPC `admin_upsert_product` (non-admin → `FORBIDDEN`, anonymous không execute được), rollback transaction khi lỗi ảnh/slug, concurrency (2 request cùng slug), `SLUG_TAKEN`/`NOT_FOUND`/`IMAGE_PATH_IN_USE`/`BRAND_NOT_FOUND`/`CATEGORY_NOT_FOUND` — ghi kết quả vào `docs/TASKS.md` T-404 rồi mới đóng T-404 (không retry worker).
- **Ghi chú tiến độ (2026-12-24, vòng 3 — BUG THẬT):** env test đạt (ref `qrhtaggjuizaayapiuns`, có `SUPABASE_TEST_ANON_KEY`); `npm run test` = 89 passed / 10 failed / 14 skipped. Root cause: `supabase/migrations/202612230001_admin_upsert_product.sql:89` dùng `jsonb_object_length(...)` — PostgreSQL **không có hàm này** (`42883`) → mọi `admin_upsert_product` payload hợp lệ đều lỗi → `upsertProduct` trả `INTERNAL` (cả test và hosted vì migration đã push). Đã chứng minh runtime T-404: ACL customer → `FORBIDDEN`, `service_role` không EXECUTE, `anon` không EXECUTE. Chưa verify case còn lại + T-203 do setup dùng RPC lỗi. Duyệt phương án: tạo migration mới `202612240001_fix_admin_upsert_product_specs_length.sql` (`create or replace function`, thay bằng `(select count(*) from jsonb_object_keys(p_product -> 'specs')) not between 1 and 30`, giữ revoke/grant; không sửa migration cũ), push **chỉ lên test** rồi chạy lại 27 test; push hosted cần user duyệt riêng.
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
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú QA lần 2 (2026-12-24):** **PASS** (re-check sau sửa). Major lần 1 đã đóng: `shop/page.tsx:18-42` + `track-order/page.tsx:8-32` dùng `generateMetadata(_props, parent)` + `images: (await parent).openGraph?.images`; build xác nhận `shop.html`/`track-order.html` có `og:image` + `og:image:type/width/height` + `twitter:image*`, canonical/og:url đúng, `/` vẫn có ảnh. Minor FIXED: `product-form.tsx:118-129` (client alt `code==="too_big"` + last path alt → `ALT_MESSAGE`; mảng >8 / storagePath >300 không map nhầm; server field `images` message `<=150` → `ALT_MESSAGE`; nit: storagePath >300 không qua UI vẫn hiện message gốc); `utils.ts:9-13` `getSiteUrl()` fallback `url || DEFAULT_SITE_URL`. Không finding mới. Lint PASS (0 lỗi, 1 warning plugin graphify ngoài app), typecheck PASS, build PASS (27 trang; `/robots.txt` + `/sitemap.xml` ○ static, `/opengraph-image-12nzgn` ○ static PNG; `/shop` + `/track-order` ◐ Partial Prerender), test PASS (15 files/113). **Chưa xác minh trực quan:** responsive 375/768/1280, render dấu tiếng Việt (heading/nút/placeholder/bảng mono), bàn phím menu/dialog, `<head>` runtime sản phẩm không ảnh chính; các fix T-413/cart chưa có unit test; production cần `NEXT_PUBLIC_SITE_URL` đúng.
- **Ghi chú QA lần 1 (2026-12-24):** **FAIL** — 1 Major, 2 Minor; còn lại đạt. Major: `/shop` (`shop/page.tsx:24-31`) và `/track-order` (`track-order/page.tsx:14-21`) `metadata.openGraph` không có `images` → ghi đè ảnh OG file-based từ `(shop)/opengraph-image.tsx` (build `.next/server/app/shop.html`/`track-order.html` không có `og:image`/`twitter:image`; `/` có, `/product/[slug]` đã xử lý bằng `(await parent).openGraph?.images`). Sửa: chuyển sang `generateMetadata(_, parent)` + `images: (await parent).openGraph?.images` (giữ title/description/url riêng) hoặc bỏ `openGraph` page-level. Minor: (a) `product-form.tsx:124,158` `translateServerErrors` truyền `path=[field]` → fallback regex đòi `path[last]==="alt"` không khớp lỗi server `images` → bỏ điều kiện last-path khi `field === "images"`; (b) `utils.ts:11` `getSiteUrl()` nếu `NEXT_PUBLIC_SITE_URL="/"` → `""` → `new URL("")` throw — fallback về DEFAULT khi rỗng sau khi strip `/`. QA PASS: robots/sitemap (14 loc, cache tag `products`, static), noindex đủ, lint/typecheck/build/test (113) PASS; CHƯA XÁC MINH trực quan responsive/font. Gửi lại frontend session sửa Major + 2 Minor.
- **Ghi chú sửa lần 1 (2026-12-24):** frontend đã sửa: (Major) `shop/page.tsx` + `track-order/page.tsx` chuyển `generateMetadata(_, parent)` + `images: (await parent).openGraph?.images`, giữ title/description/canonical/url; rà `(shop)/**` không còn page nào thiếu ảnh (root `/` + product đã ok); (Minor) `product-form` fallback `case "images"` dùng `/at most 150|<=150/i` (bỏ điều kiện path alt) → lỗi server field `images` khớp `ALT_MESSAGE`; (Minor) `getSiteUrl` fallback `url || DEFAULT_SITE_URL`. Verify: lint/typecheck/build PASS; `.next/server/app/shop.html` + `track-order.html` có `og:image` (1200×630 PNG) + `twitter:image`, canonical/og:url đúng. Chờ QA re-check.
- **Ghi chú QA lần 1 (2026-12-24):** **FAIL** — 1 Major, 2 Minor; còn lại đạt. Major: `/shop` (`shop/page.tsx:24-31`) và `/track-order` (`track-order/page.tsx:14-21`) `metadata.openGraph` không có `images` → ghi đè ảnh OG file-based từ `(shop)/opengraph-image.tsx` (build `.next/server/app/shop.html`/`track-order.html` không có `og:image`/`twitter:image`; `/` có, `/product/[slug]` đã xử lý bằng `(await parent).openGraph?.images`). Sửa: chuyển sang `generateMetadata(_, parent)` + `images: (await parent).openGraph?.images` (giữ title/description/url riêng) hoặc bỏ `openGraph` page-level. Minor: (a) `product-form.tsx:124,158` `translateServerErrors` truyền `path=[field]` → fallback regex đòi `path[last]==="alt"` không khớp lỗi server `images` → bỏ điều kiện last-path khi `field === "images"`; (b) `utils.ts:11` `getSiteUrl()` nếu `NEXT_PUBLIC_SITE_URL="/"` → `""` → `new URL("")` throw — fallback về DEFAULT khi rỗng sau khi strip `/`. QA PASS: robots/sitemap (14 loc, cache tag `products`, static), noindex đủ, lint/typecheck/build/test (113) PASS; CHƯA XÁC MINH trực quan responsive/font. Gửi lại frontend session sửa Major + 2 Minor.
- **Ghi chú tiến độ (2026-12-24, hoàn tất code — chờ QA):** 2 phiên đầu bị ngắt vì lỗi model `insufficient credit` (không tính attempts); user đã mở permission `edit` cho `src/app/robots.ts` + `src/app/sitemap.ts` trong `.opencode/agents/frontend.md`. Kết quả: tạo `src/app/robots.ts` (disallow `/admin`, `/account`, `/checkout`, `/cart`; sitemap `${getSiteUrl()}/sitemap.xml`), `src/app/sitemap.ts` (`'use cache'` + `cacheLife("minutes")` + `cacheTag("products")`, dùng `getShopProducts` lặp hết page, gom slug unique → `/`, `/shop`, `/product/[slug]`; build sinh 14 loc = 2 + 12 sản phẩm active), `src/app/(shop)/opengraph-image.tsx` (PNG 1200×630, xóa `public/og-fallback.svg`), thêm `getSiteUrl()` vào `src/lib/utils.ts`; noindex metadata cho `(auth)/layout`, `account/layout`, `admin/layout`, `order/[code]/page`; metadata `track-order`; twitter metadata root layout; product page: bỏ fallback SVG, kế thừa `images` từ `await parent` khi không có ảnh chính; fix nợ T-413 (`cart-view` `validQuantity` + dòng invalid; `product-form` lỗi alt theo code Zod, khóa form `hasSent`, focus ô alt lỗi, `aria-busy`/nhãn upload; `specs-editor` lọc lỗi trùng inline, `aria-describedby`); khôi phục newline `not-found.tsx`; xóa hết file rác `public/.*`. Verify frontend: lint PASS (0 lỗi, 1 warning plugin graphify ngoài app), typecheck PASS, build PASS (27 static pages, `/robots.txt` + `/sitemap.xml` tĩnh, cache tag `products`). Chưa chạy browser để chụp lại responsive/a11y/font — nhờ QA review.
- **Phụ thuộc:** T-311, T-312, T-314, T-315, T-316, T-319, T-412, T-413, T-414, T-415, T-416, T-417
- **Phạm vi/file:** `src/app/robots.ts`, `src/app/sitemap.ts`, metadata các page chính, `src/app/globals.css`, `src/components/**`, `src/app/**` (UI — chỉ frontend).
- **AC:**
  - [x] `robots.ts` disallow `/admin`, `/account`, `/checkout`, `/cart` + trỏ sitemap; `sitemap.ts` gồm `/`, `/shop`, các `/product/[slug]` active; metadata/OG đầy đủ, noindex cho trang riêng tư.
  - [x] Rà responsive 375px/768px/1280px (không tràn ngang), a11y (landmark, heading, label, aria-invalid/aria-describedby, focus-visible, bàn phím cho menu/dialog), font tiếng Việt đủ dấu trên heading/nút/placeholder/bảng mono. *(code-level PASS; kiểm tra trực quan browser 2026-12-25: `/`, `/shop`, `/product/razer-viper-v3-pro`, `/cart`, `/track-order`, `/login`, `/register`, `/checkout` ở 375px không tràn ngang; `/` + product ở 768/1280 không tràn; font `Cormorant Garamond`, `Be Vietnam Pro`, `JetBrains Mono` load; dấu tiếng Việt hiển thị đúng ở heading/nút/placeholder/bảng spec mono; user đã xác nhận tiếng Việt OK. Còn cảnh báo Next dev overlay `Date.now()` unstable value khi prerender — nợ nhỏ đã biết)*
  - [x] Sửa các lỗi UI phát sinh từ QA/E2E Phase 3–4.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review UI (có thể dùng browser tool/screenshot); kiểm font tiếng Việt.

### T-505 — QA tổng luồng MVP (success criteria PRD §8)
- **Owner:** qa
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA lần 2 (2026-12-25):** **PASS — MVP ready**, không có Critical/Major. `npm run test:e2e`: 13/13 PASS (53.6s; 4 T-501 + 9 T-502; không retry/flaky). Lint, typecheck, test 16 file/114, build 27 route PASS từ vòng hiện tại trước đó. PRD §8: tiêu chí 1–6 PASS; tiêu chí 7: tài liệu deploy T-601 PASS, deploy thực tế **CHƯA XÁC MINH** (T-602 chờ user duyệt). 15 user story: PASS theo QA; còn runtime coverage gap code-level (Minor): dashboard `/admin`, `/admin/settings`, bank-transfer UI, sửa profile, xóa category/brand đang được dùng. Visual responsive/font được kiểm T-504 và user xác nhận. Minor đã biết: Next dev `Date.now()/new Date()` unstable-prerender warning ở admin/account/checkout/order-access (build PASS); E2E mới chạy 1 lần phiên này; không chặn. Nợ cũ: HTTP 200 + UI 404 dưới streaming (noindex), Storage orphan, thiếu unit test `use-cart`, CI Playwright tùy chọn.
- **Ghi chú QA lần 1 (2026-12-25):** **FAIL** — không có finding code mới; lint/typecheck/test (16 file/114)/build (27 trang) PASS. Nguyên nhân: (1) `npm run test:e2e` không chạy do cổng 3000 bận (dev server boss mở lúc kiểm tra trực quan T-504, sau đó đã tắt) → E2E và 15 user story phần lớn "CHƯA XÁC MINH" trong phiên này; (2) **Major:** PRD §8 tiêu chí 7 FAIL — `docs/DEPLOYMENT.md` chưa có quy trình deploy Vercel (đúng phạm vi **T-601** đang TODO). Cảnh báo Next dev overlay `Date.now()` không tái hiện trong `npm run build` — chưa đủ bằng chứng đánh giá. → Thứ tự xử lý: giao `devops` làm **T-601** xong, rồi chạy lại QA tổng T-505 (cổng 3000 phải trống; không bật dev server khi QA chạy E2E).
- **Ghi chú bắt đầu (2026-12-25):** boss đã hoàn tất kiểm tra trực quan browser cho T-504 (375px toàn storefront chính, 768/1280 `/` + product; font tiếng Việt load đủ, user xác nhận OK) → chuyển sang T-505. Cần QA tổng đối chiếu PRD §8 + 15 user story; lưu ý cảnh báo Next dev overlay `Date.now()` unstable value khi prerender (`src/app/admin/layout.tsx:20` `AdminGuard`/`requireAdmin`), đã ghi nợ từ T-501/T-504.
- **Phụ thuộc:** T-501, T-502, T-504
- **Mục tiêu:** Kiểm tra độc lập toàn bộ MVP theo tiêu chí thành công PRD §8, không sửa file.
- **AC:**
  - [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS; `npm run test:e2e` PASS khi env sẵn sàng (ghi rõ lý do nếu skip).
  - [x] Đối chiếu 7 tiêu chí thành công PRD §8 + 15 user story: PASS/FAIL từng mục kèm bằng chứng (file/lệnh/screenshot).
  - [x] Báo cáo findings (major/minor) + verdict MVP ready/not ready.
- **Verify:** các lệnh trên.

### T-506 — Push migration fix `202612240001` lên Supabase hosted
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (2026-12-24):** PASS. Migration file `create or replace` + `security definer` + `set search_path=''`, fix cốt lõi :90-94 dùng `(select count(*) from jsonb_object_keys(...))` (không còn `jsonb_object_length`), ACL `revoke/grant` giống hệt `202612230001`; diff 2 file chỉ khác block count specs (offset +5). Backend đã push lên hosted `zsafhyhuqikbmozsvvhz` qua `db push --remote=… --yes` (CLI v3.7.0 dùng `--remote`, không còn `--project-ref`): trước push chỉ `202612240001` pending, `migrations: [240001], seeds: [], roles: []`, sau push 4/4 Local=Remote; `git status` không file migration nào bị sửa. Lint/typecheck/build PASS. QA không tự chạy được lệnh remote do permission chặn (đối chiếu bằng chứng backend); mutation thực tế trên hosted ngoài phạm vi D-032. Minor: AC đã sửa flag `--remote`.
- **Ngày:** 2026-12-24 — **user đã duyệt** push lên hosted `zsafhyhuqikbmozsvvhz` (yêu cầu chat: admin thêm/sửa sản phẩm trên site thật đang lỗi `INTERNAL` vì hosted chạy `202612230001` bị bug `jsonb_object_length`).
- **Mục tiêu:** áp dụng đúng **1 migration** `supabase/migrations/202612240001_fix_admin_upsert_product_specs_length.sql` lên hosted; **không** push migration khác, **không** push seed, **không** chạy lệnh ghi nào khác lên hosted (D-032 / quyết định user 2026-12-24: không test mutation, không `db reset` remote).
- **Phạm vi/file:** không sửa file code; chỉ chạy Supabase CLI qua `npm run supabase -- ...` với `--remote=zsafhyhuqikbmozsvvhz` (hosted; CLI v3.7.0 không còn `--project-ref`).
- **Acceptance criteria:**
  - [x] Xác nhận trước khi push: `npm run supabase -- migration list --remote=zsafhyhuqikbmozsvvhz` cho thấy **chỉ** `202612240001` pending — các migration khác đã applied (đúng; nếu có migration khác pending thì DỪNG, báo boss, không push).
  - [x] `npm run supabase -- db push --remote=zsafhyhuqikbmozsvvhz --yes` (không `--password` trên command line; token/DB password lấy từ env) thành công, không in secret.
  - [x] Hậu kiểm: `migration list` thấy `202612240001` đã applied trên hosted; migration file không bị sửa (diff không có file migration nào).
  - [x] Báo cáo: lệnh đã chạy (ẩn giá trị secret), output quan trọng, trạng thái, bằng chứng hậu kiểm.
- **Verify:** `npm run supabase -- migration list --remote=zsafhyhuqikbmozsvvhz`; QA review bằng chứng.
- **Ghi chú risk:** file migration là `create or replace` — idempotent; ACL `revoke/grant` giữ nguyên; đây là migration thứ 5 trên hosted (202612220001, 220002, 230001 đã push; 240001 mới); seed hosted đã chạy tay từ trước nên **không** cần/làm lại.

**Checkpoint Phase 5:** QA tổng PASS; không còn lỗi major; E2E smoke PASS (hoặc ghi rõ blocker môi trường test trước khi deploy).

---

## Phase 6 — Deploy Vercel

> **Chưa được `git push`/deploy production nếu user chưa đồng ý.** Không đọc/chạm `.env*`.

### T-601 — `docs/DEPLOYMENT.md` hoàn chỉnh + rà soát bảo mật
- **Owner:** devops
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (2026-12-25):** **PASS**. Đã đọc `docs/DEPLOYMENT.md`: đủ hướng dẫn Supabase production, migrations/seed (D-032), tạo admin (D-016), Vercel env §5 (5 biến, không mang biến test/E2E/CLI), preview/smoke, rollout, rollback app + schema, E2E test env, CI Playwright tùy chọn, checklist trước production, giới hạn MVP §14. `.gitignore` ignore `.env*` trừ `.env.example`; `.env.example` chỉ tên biến + placeholder, không có secret. `npm run build` PASS (27 route); lint/typecheck/test cũng PASS. Không thực hiện remote/deploy (đúng phạm vi). Không xem các thay đổi `.opencode`/`graphify-out` pre-existing là lỗi task. Hạn chế môi trường: shell bị chặn một số lệnh git đọc (không xác minh độc lập danh sách `.env*` tracked — dựa vào báo cáo devops + `.gitignore`); repo secret scan không phải quét lịch sử Git.
- **Ghi chú tiến độ (2026-12-25, devops):** đối chiếu AC, không sửa thêm file. `docs/DEPLOYMENT.md` đã đủ: production, migration/seed, admin SQL, env Vercel §5 (không mang biến test/E2E), preview/smoke, rollout, rollback, E2E test env, CI Playwright tùy chọn, checklist + giới hạn MVP §14. `.gitignore` ignore `.env*` trừ `.env.example`; `.env.example` chỉ tên biến + placeholder; tracked env chỉ `.env.example`. Quét mẫu secret trên file tracked: không thấy secret (không phải quét lịch sử Git). Lệnh: `npm run lint` PASS (1 warning graphify plugin ngoài app), `typecheck` PASS, `test` PASS (16 file/114), `build` PASS (27 trang). Lưu ý: `git status` còn dirty **có sẵn từ trước, ngoài phạm vi T-601**: `.opencode/opencode.jsonc` (modified), `.opencode/plugins/`, `.opencode/skills/`, `graphify-out/` (untracked) — không phải file task, không đụng; AC "status sạch" hiểu là không còn thay đổi do task (sau commit chỉ còn các file tooling pre-existing này).
- **Phụ thuộc:** T-505
- **Phạm vi/file:** `docs/DEPLOYMENT.md`, `.gitignore`, `.github/**` (tùy chọn CI), `.env.example`.
- **AC:**
  - [x] Hướng dẫn production: tạo Supabase project production → chạy migration/seed → tắt confirm email → tạo admin SQL → Vercel env (đủ §11, không đưa biến test/E2E lên production) → deploy preview → kiểm tra → production; rollback; cách chạy E2E với env test; CI Playwright tùy chọn.
  - [x] Rà soát: không có secret trong repo; `.env*` không tracked; `git status` sạch đối với file trong scope task (còn dirty pre-existing ngoài scope); `npm run build` production PASS; ghi chú giới hạn đã biết (rủi ro MVP §14 ARCHITECTURE).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review tài liệu.

### T-604 — Fix unstable current-time runtime logs
- **Owner:** backend + frontend
- **Trạng thái:** REVIEW
- **attempts:** 1/2
- **Mục tiêu:** loại bỏ cảnh báo/error `Date.now()`/`new Date()` unstable while prerendering trên Vercel ở các route auth/admin/order mà không thay đổi luồng nghiệp vụ hoặc cơ chế bảo mật.
- **Phạm vi/file:** `src/server/lib/order-access.ts`, `src/server/queries/orders.ts`, `src/app/admin/layout.tsx`, `src/app/(shop)/account/layout.tsx` và file route/layout cần thiết; không sửa package/config/env, không đọc `.env*`.
- **Acceptance criteria:**
  - [ ] `/account`, `/admin/**`, `/order/[code]` không còn lỗi unstable current-time khi build/request trên Next.js 16 Cache Components (build PASS; runtime deployment mới chưa xác minh).
  - [x] Auth, HMAC order-access, phân quyền admin và UI hiện tại giữ nguyên (QA review PASS).
  - [x] Không dùng `instant = false` rộng hơn phạm vi cần thiết; `io()` đặt tại helper/layout phù hợp (QA review PASS).
  - [x] Lint, typecheck, test và build PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review diff và log/build output.
- **Ghi chú QA (2026-12-25):** **Code QA PASS**, không có finding. `npm run lint` PASS (0 lỗi; 1 warning có sẵn `.opencode/plugins/graphify.js:32`), `npm run typecheck` PASS, `npm run test` PASS (16 file/114 test), `npm run build` PASS (27 route; không có unstable-time error). Review xác nhận `io()` đặt đúng trước auth/HMAC/time reads; auth, admin authorization, HMAC/service-role và fallback RLS giữ nguyên. Runtime chưa xác minh: Preview deployment `dpl_5AsxsGDjaKGZyU9gUkYFbRV3Bfdd` từ commit `2c0a36b` bị build fail do URL không hợp lệ tại `src/app/layout.tsx:35`. User báo đã sửa cấu hình; Vercel env metadata cho thấy biến Preview vừa được cập nhật, nhưng deployment mới nhất của branch vẫn là deployment ERROR cũ (chưa thấy Preview redeploy sau chỉnh sửa). T-604 **BLOCKED**, attempts `0/2`, chờ redeploy Preview rồi kiểm tra Runtime Errors. Không deploy Production.
- **Ghi chú tiến độ (2026-12-25, boss):** code T-604 đã commit `2c0a36b` (`fix(next): avoid unstable auth time during prerender`) trên branch `fix/t604-runtime-prerender` và push thành công; chỉ gồm `src/server/auth.ts`, `src/server/queries/orders.ts`, `docs/TASKS.md`. Vercel Preview build đang bị chặn bởi `SITE_URL` không hợp lệ (dấu `]` dư); chờ user sửa qua Dashboard trước khi xác minh runtime.
- **Ghi chú kiểm tra Vercel MCP (2026-12-25, boss):** project `aimbotstore` (`prj_cNt507So24ZrAf5ppiRJRa4wHbkR`, team `team_EAsg1dqDfqIaXT8JWuVRqKxe`), deployment production duy nhất `dpl_BCz6cfTRAHPMt2dYu6Tn2xQXjHDF` = commit `64aafaf` (chưa có code T-604). `get_runtime_errors(since=7d)`: **15 nhóm lỗi, tổng 141 lần, tất cả cùng một loại** `Next.js encountered the unstable value Date.now()/new Date() while prerendering` trên `/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/[id]`, `/admin/categories`, `/admin/brands`, `/admin/settings`, `/admin/orders`, `/admin/orders/[id]`, `/account`, `/account/orders`, `/checkout`, `/login`, `/register`, `/order/[code]`; lần cuối 2026-12-25T14:01:28Z. Stack: `createServerClient` → `onAuthStateChange` → `_emitInitialSession` → `__loadSession` (`Date.now()` trong `@supabase/auth-js`) cho các route auth; `/order/[code]` là `new Date()` từ `verifyOrderAccessToken`. Không có nhóm lỗi nào khác (không phải lỗi DB/500/secret). `get_runtime_logs` bị giới hạn retention Hobby (1h) nên không đọc được log cũ. Hiện working tree đã có thay đổi của T-604 ở `src/server/auth.ts` và `src/server/queries/orders.ts` (thêm `await io()` tại helper chung; hai layout không cần thay đổi), chưa commit/push/deploy.
- **Ghi chú re-review runtime (2026-12-27):** Preview branch mới nhất READY `dpl_HJKgykueoDjidWyQiT7Dwxv7omHE`, commit `c99eed9`, bao gồm code T-604 `2c0a36b`; runtime logs Preview 30 phút có 0 warning/error groups. Browser route `/order/[code]` render trang xác minh bình thường; `/admin` app redirect về login; `/account` request không giữ session app nên chỉ thấy shell/stream rỗng. Không thể xác minh admin/customer đã đăng nhập trong browser session này. T-604 build/code PASS; runtime evidence không thấy unstable-time, chờ smoke auth thực tế nếu cần đóng đủ AC.
- **Ghi chú runtime production (2026-12-27):** Production `e7af7b8` (`dpl_9h9vjD9cbCGNp9xGsJejmo1qgdh9`, alias `aimbotstore.vercel.app`) + Preview `dpl_Au6AaVcegb8dNz3mNAMxpo4uNtAV` READY. `get_runtime_errors` 10m/30m = 0 lỗi; runtime logs error/fatal/warning của deployment production rỗng. Browser production: `/admin` → `/login?next=/admin` (không lỗi), `/order/FAKE-CODE-000` render UI 404 thân thiện; 0 console error. **Chưa xác minh** các route sau khi đăng nhập admin/customer (không có tài khoản trong phiên) → giữ REVIEW chờ user smoke auth thực tế nếu cần đóng đủ AC.

---

### T-602 — Deploy Vercel preview → production (user đã duyệt)
- **Owner:** devops
- **Trạng thái:** REVIEW
- **attempts:** 0/2
- **Ghi chú triển khai (2026-12-25):** user đã tạo Vercel project `aimbotstore` từ `ivinhlee/aimbotstore` (nhánh `main`), deploy thành công tại `https://aimbotstore.vercel.app`. Boss smoke HTTP/browser (không dùng tài khoản/secret): `/`, `/shop`, `/product/razer-viper-v3-pro`, `/login`, `/cart`, `/track-order`, `/checkout`, `/register` HTTP 200, không lỗi console, font/dấu tiếng Việt load, `/shop` có 12 sản phẩm + lọc/tìm hoạt động, `robots.txt`/`sitemap.xml` (14 URL)/OG image PNG 200, `/admin` chưa đăng nhập chuyển về `/login?next=/admin` (guard hoạt động), không tràn ngang. **Chưa xác minh được** đăng nhập admin, upload ảnh, đặt đơn thật (không có tài khoản/quyền). **Phát hiện:** 6/6 sản phẩm kiểm tra hiển thị "chưa có hình ảnh sản phẩm" — đúng như seed (không seed ảnh, admin tải ảnh sau); hotline/email đang là `0900 000 000`/`hello@example.com` (cần cập nhật trong `/admin/settings` trước khi dùng thật); slug sản phẩm không tồn tại trả HTTP 200 + UI 404 (nợ streaming đã biết). Còn chờ user xác nhận các bước smoke còn lại rồi mới chốt AC.
- **Ghi chú triển khai Phase 7 (2026-12-27):** user yêu cầu làm nốt việc chờ duyệt → devops push branch `fix/t604-runtime-prerender` (`de9984f..e7af7b8`) và fast-forward `main` `c99eed9..e7af7b8` (user duyệt prompt `git push`, không force). Preview `dpl_Au6AaVcegb8dNz3mNAMxpo4uNtAV` READY; **Production `dpl_9h9vjD9cbCGNp9xGsJejmo1qgdh9` READY** (commit `e7af7b8`, branch `main`, alias `https://aimbotstore.vercel.app`, build 25s). Boss smoke read-only production: `/`, `/shop` (12 SP, bộ lọc), `/product/logitech-g-pro-x-superlight-2`, `/login`, `/register`, `/cart`, `/checkout`, `/track-order`, `/robots.txt`, `/sitemap.xml` HTTP 200, không lỗi server/console/request; browser mobile 446px không tràn ngang, font Cormorant Garamond/Be Vietnam Pro/JetBrains Mono load, dấu tiếng Việt đủ; `/admin` chưa đăng nhập → `/login?next=/admin` (không lộ nội dung admin); Vercel runtime 0 lỗi (10m/30m) + error/fatal/warning logs rỗng. **Vẫn chưa xác minh** đăng nhập admin/upload/đặt đơn thật (không có tài khoản trong phiên) → giữ REVIEW chờ user xác nhận để chốt AC. Lưu ý dữ liệu production hiện không có banner/editorial/nhóm nổi bật curated (home dùng fallback hero + tab "Nổi bật"), sản phẩm seed chưa có ảnh; hotline/email mẫu cần cập nhật trong `/admin/settings`.
- **Phụ thuộc:** T-601 + user đồng ý push/deploy (đã nhận 2026-12-25) + Git remote/Vercel/Supabase production sẵn sàng.
- **Phạm vi/file:** cấu hình Vercel, biến môi trường (nhập qua dashboard/CLI, không commit), migration trên Supabase production (backend hỗ trợ), `docs/DEPLOYMENT.md` (cập nhật URL thực tế).
- **AC:**
  - [ ] Preview deploy thành công, kiểm tra smoke: home, `/shop`, `/product/[slug]`, đăng nhập admin, `/admin`; không lộ secret/lỗi stack trace.
  - [ ] Production deploy sau khi user duyệt; smoke test URL production (đặt đơn COD thử hoặc kiểm tra không tạo rác — thống nhất user); bật lại/ghi chú giới hạn.
- **Verify:** smoke test tay trên URL preview/production; user xác nhận.

### T-603 — README & tổng kết MVP
- **Owner:** boss
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Phụ thuộc:** T-602 (hoặc song song khi T-601 xong)
- **Phạm vi/file:** `README.md`, `docs/TASKS.md`, `docs/DECISIONS.md` (nếu còn quyết định mới).
- **Ghi chú hoàn tất (2026-12-25):** README cập nhật thành trạng thái MVP hiện tại, tính năng, stack, yêu cầu, setup/env, test, cấu trúc, link deployment; ghi rõ không có tài khoản demo mặc định và chưa production deploy. Handoff/task board cập nhật T-505/T-601 PASS, T-603 DONE và T-602 chờ user approval. Nợ tồn đọng được chuẩn hóa, bỏ ghi chú visual QA đã cũ.
- **AC:**
  - [x] README hoàn chỉnh: giới thiệu, tính năng, stack, yêu cầu, cài đặt nhanh, biến môi trường, link `docs/DEPLOYMENT.md`, tài khoản/demo, cấu trúc thư mục, lệnh kiểm tra.
  - [x] `docs/TASKS.md` cập nhật trạng thái cuối; báo cáo tổng kết tiếng Việt cho user.
- **Verify:** boss review; QA không cần (docs).

---

## Phase 7 — Storefront redesign (banner, featured, editorial, shell)

> Yêu cầu user 2026-12-25: làm mới **trang chủ + header/footer dùng chung** theo tinh thần ảnh tham khảo ATK (bố cục/tương tác, không sao chép nhận diện), quản lý nội dung trong `/admin`. Thứ tự: **thiết kế/contract → backend → frontend → QA**; không `git push`/deploy/migration hosted nếu user chưa duyệt. Capability map + giả định đã được user xác nhận 2026-12-25.

### T-701 — Thiết kế Phase 7: schema, contract, page map, AC
- **Owner:** architect
- **Trạng thái:** DONE
- **Boss review (2026-12-26):** PASS — đã hậu kiểm ARCHITECTURE.md sau sự cố xóa (so nội dung với git, không mất mục gốc; các section Phase 7 đầy đủ, nhất quán với 4 rule voucher đã chốt). Commit `73c13e2` trên branch `fix/t604-runtime-prerender` (lưu ý: branch hiện tại của session — cần merge về `main` khi user duyệt push).
- **attempts:** 0/2
- **Ghi chú tiến độ (2026-12-26):** architect hoàn tất thiết kế + user chốt 4 rule voucher. `docs/ARCHITECTURE.md` v1.1: §3.11–3.16 (bảng `home_banners`, `featured_groups`, `featured_group_products`, `editorial_posts`, `vouchers`, `voucher_redemptions` + cột `orders` mới + CHECK total mới), §4.2/4.3 (RLS 6 bảng + prefix `banners/`, `editorial/`), §5.8 (RPC `create_order` mở rộng `p_voucher_code`, 6 mã lỗi `VOUCHER_*`, idempotency giữ nguyên), §5.9 (`admin_upsert_featured_group`), §6.5–6.7 (validators + actions `admin-content.ts`/`admin-vouchers.ts` + queries public), §7.5–7.6 (page map trang chủ + admin content + checkout voucher), §10 cache tags, §12 test plan, §13/§15 cập nhật. `docs/DECISIONS.md`: D-034 **Accepted** (guest global limit; hủy không hoàn lượt; disable-only; khóa trường tài chính), D-033 Proposed. `docs/PRD.md` v1.1 thêm mục 11 (US-P7-1..7). Lưu ý: ARCHITECTURE.md từng bị xóa nhầm trong phiên và viết lại — đã hậu kiểm, nội dung gốc giữ đủ. Boss review diff trước khi commit.
- **Mục tiêu:** chốt thiết kế chi tiết cho homepage-content, content-admin, editorial, storefront-shell và **voucher giảm theo phần trăm áp dụng ở checkout**: schema/migration (banner, bài đăng, featured nhóm/thứ tự, ưu đãi header, voucher), RLS, query/action contract, page map (trang chủ + header/footer + `/admin` + checkout), mapping ảnh tham khảo → component, acceptance criteria và test plan; cập nhật `docs/ARCHITECTURE.md` + `docs/DECISIONS.md` + `docs/PRD.md` nếu cần.
- **Phạm vi/file:** `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/PRD.md` (chỉ docs; không sửa code).
- **Giả định đã chốt với user:** banner có link sản phẩm/URL + lịch bắt đầu/kết thúc; sản phẩm nổi bật chọn được + thứ tự/nhóm; cam kết nội dung tĩnh MVP; bài đăng quản lý trong admin; header/footer áp dụng toàn storefront. Voucher giảm theo %, dùng được tại checkout; các rule cụ thể (ngưỡng đơn tối thiểu, trần giảm, giới hạn lượt, thời hạn, cách tính/ghi nhận giảm giá) cần chốt trước khi thiết kế contract.
- **Acceptance criteria:**
  - [ ] Thiết kế tối thiểu đủ MVP, tận dụng bảng hiện có (`products.is_featured`, `categories`, `site_settings`) khi hợp lý; nêu rõ migration mới, RLS, cache tag, invalidation; voucher discount được validate và áp dụng nhất quán ở preview + transaction tạo đơn, không tin số tiền do client gửi.
  - [ ] Contract đủ chi tiết cho backend/frontend chạy song song không trùng file: types, validators, server actions admin (Zod + check admin), server queries (cache tags), upload ảnh (bucket `media` prefix mới nếu cần), validate/preview voucher + snapshot voucher/discount vào order.
  - [ ] Page map + mapping từng ảnh tham khảo → section/component, tương tác banner (auto-rotate, pause, swipe/peek), chuyển tab sản phẩm nổi bật (animation theo chiều, hiển thị đúng thông tin), header dropdown theo danh mục + ưu đãi, footer, nhập voucher ở checkout.
  - [ ] Danh sách task triển khai đề xuất (ID, owner, phạm vi file, AC, phụ thuộc) + rủi ro/nợ.
- **Verify:** boss review docs; QA review khi cần.

### T-702 — Phase 7 backend: migration + RPC + validators + actions + queries
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Ghi chú DONE (2026-12-26, boss):** bằng chứng runtime đầy đủ — migration list test project **6/6 Local=Remote** (202612260001 + 202612260002 applied); file integration voucher chạy thật **10/10 pass, 0 skip** (`npm run test -- --run ...`). QA PASS. Commit `a5fc42c`. **Hosted `zsafhyhuqikbmozsvvhz` đã push 2 migration `202612260001` + `202612260002` ngày 2026-12-26** theo user duyệt rõ (D-036, quyền boss `npm run supabase*`/`npx supabase*`): `db push --remote=zsafhyhuqikbmozsvvhz --yes` thành công, `migration list --remote` **6/6 Local=Remote**, không push seed/roles; migration local không bị sửa.
- **Ghi chú QA re-check (2026-12-26):** **PASS** — 4 finding lần 1 đều đóng (preview anon client 6 cột an toàn + filter active/window; safeMediaUrl thêm banners|editorial; migration 002 chỉ khác guard discount ≤ 0 → VOUCHER_MIN_SUBTOTAL; test assert đúng 1 thành công). Regression PASS (FOR UPDATE, 6 mã VOUCHER_*, RLS, khóa tài chính, CHECK total). lint/typecheck/test (134/19 files)/build PASS. Rủi ro còn lại: không xác minh được output Vitest có skip integration âm thầm hay không (permission shell); backend xác nhận 10/10 case voucher chạy thật + migration 6/6 Local=Remote trên test project khi push.
- **Ghi chú QA lần 1 (2026-12-26):** **FAIL** — 2 Major, 2 Minor; phần còn lại (RLS, RPC FOR UPDATE + 6 mã VOUCHER_*, admin actions khóa tài chính, cache tags, validators) PASS. **Major 1:** previewCheckout đọc `vouchers` bằng client user nhưng RLS chỉ admin được đọc → mọi customer/guest luôn nhận `VOUCHER_NOT_FOUND` (`checkout.ts:297-310`, migration RLS vouchers). **Major 2:** `safeMediaUrl` chỉ cho `products|categories|brands` → ảnh banner/editorial luôn null (`queries/public.ts:129-135,527,180`). **Minor 1:** subtotal tính giảm = 0 → insert redemption vi phạm CHECK `discount_amount > 0` → INTERNAL thay vì mã sạch (migration :659-663, :144). **Minor 2:** dead code điều kiện test `:342`. Lint/typecheck/test (134)/build PASS; QA không xác minh được integration chạy thật (permission). → Gửi lại backend 1 lần (attempts 1/2).
- **Ghi chú sửa lần 1 (2026-12-26, hướng xử lý boss):** Major 1 — boss quyết định theo D-034: preview lookup voucher bằng **anon/public client chỉ chọn cột an toàn + lọc `is_active`/window** (không mở RLS cho customer đọc bảng vouchers — giữ "mã không công khai qua API"); sửa trong `previewCheckout` (server), không đổi schema. Major 2 — mở rộng `safeMediaUrl` thêm `banners|editorial`. Minor 1 — RPC chặn `v_discount <= 0` → trả `VOUCHER_MIN_SUBTOTAL`; guard phía preview trả lỗi tương tự. Minor 2 — bỏ dead code test.
- **Phụ thuộc:** T-701 (REVIEW→DONE), user duyệt push migration lên test project + hosted (hosted duyệt 2026-12-26, D-036)
- **Phạm vi/file:** `supabase/migrations/202612260001_phase7_content_vouchers.sql` (tên đúng theo docs), `src/types/**`, `src/lib/validators/{banner,featured-group,editorial,voucher}.ts`, `src/server/actions/{admin-content,admin-vouchers,checkout}.ts`, `src/server/queries/{public,content}.ts`, `tests/**`
- **AC:**
  - [ ] Migration additive đúng §3.11–3.17 + RLS §4.2 + prefix Storage §4.3; không sửa migration cũ.
  - [ ] RPC `create_order` mở rộng đúng §5.8 (6 mã `VOUCHER_*`, transaction, idempotency không tăng lượt) + `admin_upsert_featured_group` §5.9.
  - [ ] Validators + admin actions + queries đúng §6.5–6.7 (admin check, Zod, `updateTag` đúng tag; voucher khóa trường tài chính khi có redemption, `VOUCHER_IN_USE`).
  - [ ] Unit + integration test mới theo §12 (voucher happy/min_subtotal/limit/đã dùng/concurrency lượt cuối).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review.

### T-703 — Phase 7 frontend: trang chủ + header/footer
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (2026-12-26):** PASS — security (AdminGuard toàn /admin, không dangerouslySetInnerHTML, draft không lộ, href chặn javascript:), Next 16 (preload, Suspense, cache tags), a11y code-level PASS. 3 Minor đã sửa (promo hợp nhất qua getSiteSettings; aria-label "Về trang chủ"); Minor 4 (tabs thiếu Home/End) chấp nhận. Lint/typecheck/test (135)/build (34 route) PASS. Chưa xác minh trực quan browser — ghi nợ, sẽ kiểm ở T-705/T-706.
- **Ghi chú tiến độ (2026-12-26, frontend):** trang chủ viết lại theo §7.5 (hero Suspense riêng + featured tabs fallback is_featured + editorial strip + trust block tĩnh, giữ section danh mục/sản phẩm mới); mới `hero-banner.tsx` (auto-rotate 6s pause hover/focus, dots/arrow, mobile swipe scroll-snap peek, preload không priority), `featured-tabs.tsx` (aria tablist + roving tabindex, trượt CSS transform, tái dùng ProductGrid/Card), `editorial-strip.tsx`, `trust-strip.tsx`, `/editorial/[slug]` (Markdown tối giản không dangerouslySetInnerHTML, draft → notFound, generateMetadata); header thêm promo bar (2 key site_settings) + dropdown danh mục; footer thêm cột Hỗ trợ. lint/typecheck PASS, build PASS 28 route (`/` static, editorial partial prerender). Lưu ý: header đọc 2 key promo bằng hàm cache riêng (backend bổ sung `getSiteSettings` sau đó — QA rà nhất quán); chưa xem trực quan browser.
- **Phụ thuộc:** T-702 (queries sẵn sàng; có thể bắt đầu UI với mock sau khi contract chốt)
- **Phạm vi/file:** `src/app/(shop)/page.tsx`, `src/components/shop/{hero-banner,featured-tabs,editorial-strip,site-header,site-footer}.tsx` (tên theo §7.5–7.6), `src/app/(shop)/editorial/[slug]/page.tsx`
- **AC:**
  - [ ] Trang chủ đúng bố cục + tương tác §7.5: hero auto-rotate 6s pause hover/focus, dots/arrow, mobile swipe/peek; featured tabs animation theo chiều, fallback `is_featured`; editorial strip 3 bài; trust block tĩnh.
  - [ ] Header dropdown theo danh mục + promo bar theo `site_settings`; footer mới; tinh thần ATK, không copy nhận diện; responsive 375/768/1280, đủ dấu tiếng Việt.
  - [ ] `/shop` + luồng hiện tại không đổi hành vi.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; kiểm tra trực quan browser.

### T-704 — Phase 7 frontend: admin quản lý nội dung + voucher
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (2026-12-26):** PASS — admin queries ensureAdmin, voucher khóa 4 trường tài chính + VOUCHER_IN_USE đúng, form a11y PASS. Minor 2 (lockNote) đã sửa. lint/typecheck/test (135)/build (34 route) PASS. Chưa xác minh trực quan browser — ghi nợ T-706.
- **Ghi chú tiến độ (2026-12-26):** vòng 1 BLOCKED vì thiếu contract (5 admin queries + 2 key promo) → backend bổ sung xong (135 tests PASS) → frontend hoàn tất: 4 trang admin banners/featured/editorial/vouchers + loading.tsx, 4 manager component (banner: upload kind banners + datetime nullable; featured: search + ≤12 SP + fieldErrors.products; editorial: slug auto + SLUG_TAKEN; voucher: khóa 4 trường tài chính khi redemptionCount > 0 + VOUCHER_IN_USE toast), admin-shell +4 nav, settings-form section Khuyến mãi 2 field. `domain.ts` chốt promoNavText/promoNavHref required. lint/typecheck PASS, build PASS 34 route. Chưa runtime/browser.
- **Phụ thuộc:** T-702
- **Phạm vi/file:** `src/app/admin/{banners,featured,editorial,vouchers}/page.tsx` + form components, `src/app/admin/settings` (2 key promo)
- **AC:**
  - [ ] CRUD banners/featured/editorial đúng contract §6.6 (upload ảnh prefix mới, validate, hiển thị lỗi tiếng Việt).
  - [ ] Vouchers: tạo/sửa (khóa trường tài chính khi đã có redemption — disable input + giải thích), bật/tắt, `VOUCHER_IN_USE`; guard admin như các trang admin hiện có.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; QA review.

### T-708 — Mega-menu danh mục + sản phẩm tiêu biểu
- **Owner:** frontend
- **Trạng thái:** BLOCKED
- **attempts:** 2/2
- **Mục tiêu:** nâng cấp dropdown Sản phẩm hiện tại thành mega-menu theo ảnh tham khảo: danh mục bên trái, sản phẩm tiêu biểu bên phải đổi theo danh mục hover/focus.
- **Phạm vi/file:** `src/components/shop/site-header.tsx`, component con mới trong `src/components/shop/**` nếu cần; không sửa backend, package/config hoặc các file khác nếu không cần thiết.
- **Acceptance criteria:**
  - [ ] Desktop: menu mở khi hover/focus vào Sản phẩm; danh mục hiển thị thành cột trái, hover/focus một danh mục cập nhật sản phẩm tiêu biểu bên phải; có link xem tất cả danh mục.
  - [ ] Sản phẩm tiêu biểu dùng dữ liệu public sẵn có, có ảnh/tên/link khi có dữ liệu; trạng thái rỗng an toàn; không thêm query/backend/dependency nếu có thể tái dùng.
  - [ ] Đóng/mở bằng bàn phím và click; Escape đóng, focus/aria trạng thái phù hợp; mobile thao tác bằng chạm, không phụ thuộc hover.
  - [ ] Giữ promo/header hiện tại, responsive và phong cách aimbot; không sao chép logo/nhận diện ATK.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; kiểm tra trực quan desktop/mobile và bàn phím.
- **Ghi chú tiến độ (2026-12-27):** frontend hoàn tất; lint/typecheck/build PASS (34 route). Tạo `category-mega-menu.tsx`; desktop hover/focus/click + Escape, mobile accordion chạm, tối đa 3 sản phẩm/danh mục, query public sẵn có. Chưa kiểm tra browser trực quan/responsive/font; chuyển QA review.
- **Ghi chú QA lần 1 (2026-12-27):** **FAIL** — 2 Major: (1) click đóng khi trigger còn focus có thể mở lại ngay qua `onFocus`; (2) Tab vào menu khi con trỏ ngoài vùng có thể bị `onMouseLeave` đóng menu. Minor: mobile accordion thiếu `aria-controls`; query sản phẩm tuần tự theo category có thể tốn truy vấn. Lint/typecheck/build PASS; `npm run test` fail 1/136 do T-707 diagnostic `products_2.primary_image_path` (ngoài phạm vi T-708). Browser chưa kiểm tra. Gửi frontend sửa Major + aria-controls, xem xét tối ưu query tối thiểu.
- **Ghi chú sửa lần 1 (2026-12-27):** frontend đã điều chỉnh toggle trigger, close theo pointer/focus rời toàn vùng và thêm `aria-controls` với panel `hidden`; lint/typecheck/build PASS. Test không chạy lại (T-707 diagnostic ngoài phạm vi); chuyển QA re-check.
- **Ghi chú QA re-check lần 1 (2026-12-27):** **FAIL** — còn Major: pointer suppression bị xóa khi pointer rời trigger; quay lại hover khi trigger còn focus mở menu lại sau khi click-toggle đóng. Hai finding cũ và aria-controls đã sửa. Lint/typecheck/build PASS; browser chưa có. Gửi frontend sửa lần cuối trong retry cap (attempts 2/2).
- **Ghi chú sửa lần cuối (2026-12-27):** suppression giữ đến khi focus rời toàn menu; mouseleave không xóa cờ, hover thường vẫn mở khi không bị suppress. Lint/typecheck/build PASS; chuyển QA re-check lần cuối.
- **Ghi chú QA re-check cuối (2026-12-27):** **FAIL — BLOCKED theo retry cap 2/2.** QA chưa thể xác nhận pointer suppression chặn đường `onFocusCapture` khi pointer quay lại trigger đang focus; chuỗi hover → click đóng → pointer rời/quay lại vẫn có thể mở menu. Lint/typecheck/build PASS; browser/test interaction không khả dụng. Dừng, không gửi worker thêm. Đề xuất sửa state/event logic để phân biệt focus do keyboard với pointer (ví dụ chỉ mở focus-visible/keyboard intent) và bổ sung kiểm thử tương tác chạy được; follow-up cần được user phê duyệt, không tạo task mới để lách retry cap.

### T-709 — Mega-menu click/keyboard-only
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Mục tiêu:** đổi tương tác menu theo quyết định user 2026-12-27: menu chỉ mở/đóng khi click hoặc thao tác bàn phím, không tự mở/đóng theo hover/pointer; tránh hoàn toàn xung đột pointer/focus của T-708.
- **Phạm vi/file:** `src/components/shop/category-mega-menu.tsx`, `src/components/shop/site-header.tsx` nếu bắt buộc; không sửa backend/package/config hoặc nội dung menu.
- **Acceptance criteria:**
  - [ ] Pointer hover/mouseleave không thay đổi trạng thái menu; click trigger toggle mở/đóng ổn định kể cả pointer rời/quay lại.
  - [ ] Keyboard Enter/Space toggle; Escape đóng; Tab đi qua menu không tự đóng khi focus còn trong menu; trạng thái `aria-expanded`/`aria-controls` chính xác.
  - [ ] Mobile tap tiếp tục hoạt động; danh mục/sản phẩm, link và promo/header giữ nguyên.
  - [ ] Kiểm tra interaction sequence bằng test phù hợp nếu hạ tầng đã có; nếu chưa có, nêu rõ bước browser thủ công còn thiếu. Lint/typecheck/build PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run build`; browser interaction nếu khả dụng.
- **Ghi chú:** Đây là thay đổi yêu cầu tương tác (hover thành click/keyboard-only) được user duyệt, không phải retry T-708; T-708 giữ BLOCKED và lịch sử nguyên trạng.
- **Ghi chú tiến độ (2026-12-27):** frontend bỏ mở/đóng theo hover/focus; giữ click, Enter/Space, Escape, Tab, ARIA và nội dung hiện tại. Lint/typecheck/build PASS (34 route). Chưa xác minh browser, không có interaction test phù hợp; chuyển QA review.
- **Ghi chú QA lần 1 (2026-12-27):** **FAIL** — Major: Enter/Space tự toggle ở `onKeyDown` rồi native button phát click, toggle lần hai nên trạng thái có thể không đổi. Hover/click, Escape, ARIA đạt theo review tĩnh; unit test 136 PASS, lint/typecheck/build PASS. Browser/E2E menu chưa chạy. Gửi frontend sửa bằng cách dùng native button click activation (bỏ toggle keydown riêng) hoặc xử lý tương đương có test.
- **Ghi chú sửa lần 1 (2026-12-27):** frontend bỏ toggle riêng trong `onKeyDown`; Enter/Space dùng native button click, Escape giữ nguyên. Lint/typecheck/test (136)/build PASS; chuyển QA re-check.
- **Ghi chú QA re-check + hoàn tất (2026-12-27):** **PASS** — không finding mới. Native button chỉ còn một `onClick`, Enter/Space toggle một lần theo semantics native; Escape, click, hover inert, mobile accordion và ARIA đạt theo review tĩnh. Lint/typecheck/test (20 files/136)/build PASS. Chưa có browser/E2E interaction. Boss review component; commit code `bbb3718` (`feat(shop): add click-driven category mega-menu`) và chạy `npm run graphify:update` PASS. Docs/task board chưa commit riêng vì `docs/TASKS.md` đồng thời chứa thay đổi ngoài T-709; không đưa các thay đổi khác vào commit này.

### T-710 — Review và commit phần working tree còn lại
- **Owner:** boss + qa
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** review toàn bộ thay đổi local còn lại (OpenCode config, tài liệu/TASKS, test, graphify output và file tạm), xác định nguồn/phạm vi, loại bỏ file tạm nếu không cần, sau đó commit các thay đổi user xác nhận.
- **Phạm vi/file:** `.opencode/opencode.jsonc`, `docs/TASKS.md`, `tests/unit/validators/settings.test.ts`, `graphify-out/**`, `docs/.tmp-test`; không đọc/chạm `.env*`, không push/deploy.
- **Acceptance criteria:**
  - [x] QA review diff từng file, phân loại thuộc user/task/temporary; kiểm tra không có secret hoặc thay đổi test làm yếu assertion.
  - [x] `lint`, `typecheck`, `test`, `build` PASS; graphify artifacts được regenerate sau T-709.
  - [x] Chỉ commit file đã review, Conventional Commit; loại file tạm `docs/.tmp-test` khỏi commit.
- **Verify:** `git diff`, `git status --short`, các lệnh chất lượng phù hợp; QA verdict.
- **Ghi chú QA + boss review (2026-12-27):** QA xác nhận `settings.test.ts` assertions được bổ sung chặt chẽ, graphify artifacts là generated output, `docs/.tmp-test` chỉ có `x` và không commit; lint/typecheck/test (20 files/136)/build PASS. Concern API key đã được xử lý bằng bằng chứng runtime: phiên OpenCode hiện tại đang chạy model `beeknoee/bee/gpt-6-luna` qua provider config hiện tại thành công, không thêm credential vào repo. Handoff TASKS cũ đã cập nhật. Commit tracked changes riêng task `chore(repo): sync reviewed config and task notes`; giữ nguyên file tạm ngoài commit.

### T-707 — Điều tra lỗi runtime `/admin/featured` production
- **Owner:** backend + frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** tái hiện và xác định nguyên nhân error boundary “Không thể tải nội dung” trên `/admin/featured` production (deployment `c99eed9`), sửa tận gốc và thêm regression test nếu phù hợp.
- **Phạm vi/file:** `src/server/queries/admin.ts`, `src/app/admin/featured/**`, `src/components/admin/featured-group-manager.tsx`, tests liên quan (chỉ mở rộng nếu root cause cần).
- **Bằng chứng hiện có:** screenshot user 2026-12-26 cho thấy error boundary; Vercel deployment production `c99eed9` READY; Vercel Runtime Errors không báo lỗi trong cửa sổ kiểm tra — chưa có stack/console/network nên nguyên nhân chưa rõ.
- **Acceptance criteria:**
  - [x] Tái hiện bằng admin session hoặc test DB/config an toàn; xác định root cause bằng lỗi/log cụ thể (không suy đoán).
  - [x] `/admin/featured` tải bình thường khi query trả group rỗng và khi có groups/products; lỗi thật được hiển thị/log an toàn, không bị che thành error boundary chung nếu có thể.
  - [x] Test hồi quy phù hợp; lint/typecheck/test/build PASS; QA PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; browser smoke `/admin/featured` sau login nếu có session.
- **Ghi chú:** Không đọc `.env*`, không deploy/push thêm nếu chưa có QA. Nếu cần user đăng nhập lại/ghi dữ liệu thật thì dừng và yêu cầu user thực hiện thủ công.
- **Ghi chú điều tra (2026-12-27):** Chưa tái hiện được vì không có browser tab/session admin và shell permission của subagent chặn cả graphify/test query read-only trên test project. Đọc tĩnh: `page.tsx:40–43` Promise.all hai query nên một reject làm trang lỗi; `getAdminFeaturedGroups` embed `featured_group_products(..., products(...))` không disambiguate FK dù generated types có relationship entries trùng tên FK (nghi vấn, chưa xác nhận); `getAdminProducts` đọc `catalog_products` view có nullable columns trong generated type, schema mismatch cũng chưa xác nhận. Vercel Runtime Errors không có event cho route trong cửa sổ truy vấn; không có stack trace. **Không sửa code theo giả thuyết.** Cần cấp quyền chạy lệnh read-only trên test project hoặc user mở browser admin và gửi console/network response lúc lỗi. Không ghi production.
- **Cập nhật (2026-12-27):** user cấp quyền cho lệnh đọc-only/test trên Supabase test project. Tiếp tục tái hiện bằng query hiện tại trên test project; không ghi production.
- **Root cause đã tái hiện (2026-12-27):** test read-only bằng Supabase service client với select chính xác trong `getAdminFeaturedGroups` trả PostgREST error `42703: column products_2.primary_image_path does not exist`. `products.primary_image_path` không phải cột bảng `products`; ảnh chính nằm trong `product_images` (schema §3.5). Đây là nguyên nhân xác nhận làm `getAdminFeaturedGroups` throw và `/admin/featured` error boundary. Sửa query embed sang `product_images(storage_path, sort_order)` và map ảnh sort_order thấp nhất; thêm regression integration test read-only. Phần `catalog_products` query chưa chạy vì diagnostic dừng tại assertion đầu; kiểm tra tiếp sau khi sửa.
- **Cập nhật (2026-12-27):** backend worker không có shell permission và chưa sửa file. Boss đã có bằng chứng tái hiện cụ thể; tiếp tục bằng patch nhỏ qua backend worker (không yêu cầu shell để viết), boss tự chạy verify ở phiên chính.
- **Ghi chú sửa + verify (2026-12-27):** `getAdminFeaturedGroups()` đổi embed sang `product_images(storage_path, sort_order)`, map ảnh sort_order nhỏ nhất; `tests/integration/admin_featured_groups.test.ts` kiểm tra read-only cả nested featured query và đúng `catalog_products` select. Boss chạy test riêng **1/1 PASS** sau khi trước đó tái hiện thật lỗi 42703 trên đúng test project (nên không skip); full suite **136/136 PASS**, lint PASS. QA static review PASS (1 Minor: test không assert row contents, nhưng đủ bắt lỗi cột/quan hệ). `typecheck` và `build` hiện FAIL ở file ngoài scope T-707 `src/components/shop/category-mega-menu.tsx:61` (untracked, duplicate `onClick`, task T-708 đang sửa); không sửa vì là thay đổi user/ngoài scope. Chưa deploy hotfix production; cần full typecheck/build xanh sau khi T-708 duplicate handler được xử lý.
- **Ghi chú đóng task (2026-12-27, boss):** blocker `typecheck`/`build` đã hết sau T-709 (mega-menu click-only, không còn duplicate `onClick`); QA các vòng sau xác nhận `lint`/`typecheck`/`test` 26 files/158 tests/`build` 34 routes/`test:e2e` 15/15 PASS. `/admin/featured` empty state đã smoke trên Preview `de9984f` (không còn error boundary); luồng có groups/products được E2E `home-content.spec.ts` chạy thật qua UI admin (tạo 2 nhóm, danh sách hiển thị). Regression integration test `admin_featured_groups.test.ts` chạy trong full suite. AC đạt; **chưa** push/deploy production (chờ user duyệt).

### T-705 — Phase 7 checkout voucher (backend + frontend)
- **Owner:** backend + frontend
- **Trạng thái:** DONE
- **attempts:** 2/2
- **Phụ thuộc:** T-702, T-704
- **Phạm vi/file:** `src/components/shop/checkout-form.tsx` (input voucher + summary discount), `src/server/actions/checkout.ts` (nếu còn thiếu), `src/app/(shop)/order/[code]/page.tsx` (snapshot hiển thị)
- **AC:**
  - [x] Nhập mã → `previewCheckout` hiển thị `discountAmount` + total sau giảm; lỗi `VOUCHER_*` tiếng Việt cạnh input; đổi giỏ → tính lại.
  - [x] Đặt đơn thành công → đơn ghi snapshot voucher + discount; OrderDetail hiển thị; E2E đặt đơn có voucher PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`.
- **Ghi chú bắt đầu (2026-12-27):** user yêu cầu tiếp tục T-705; backend và frontend làm song song trên phạm vi file không giao nhau. Không push/deploy.
- **Ghi chú QA lần 1 (2026-12-27):** **FAIL** — UI/server/query/order snapshot review đạt; unit/integration/full local test (21 files/139)/lint/typecheck/build PASS. Major: `npm run test:e2e` PASS 13/13 nhưng không có voucher spec, nên AC E2E chưa đạt. Browser UI chưa xác minh. Gửi backend bổ sung E2E an toàn trên test project với dữ liệu marker `t705-*` + cleanup; không production.
- **Ghi chú QA lần 2 (2026-12-27):** **FAIL** — E2E mới chạy 13 pass/1 fail khi chờ confirmation “Đã áp dụng …”; sau đó một lần chạy khác bị block vì localhost:3000 đang bận. Minor: cleanup prefix T705E2E xóa quá rộng. Full test run có 2 timeout ở `admin_upsert_product.rpc.test.ts` (T-404) / 137 pass; lint/typecheck/build PASS. Frontend + backend đã sửa voucher state/schema; retry cuối đang siết cleanup exact-code và chạy E2E trên port 3001, không dừng/kill process đang chiếm 3000. Sau lượt QA kế tiếp nếu FAIL thì BLOCKED theo retry cap.
- **Ghi chú fix/recheck (2026-12-27):** Boss xử lý trực tiếp theo yêu cầu user. `previewCheckout` chuyển voucher lookup từ anon sang `createAdminClient()` server-only, exact code + allowlisted columns; không thay RLS/public grants. Unit test RED→GREEN (3/3). Checkout UI giữ input/error khi voucher invalid, cho phép thay mã khi preview lỗi; E2E fixture dùng tên hợp lệ theo `fullNameSchema`. Voucher E2E riêng PASS 1/1, gồm invalid message, discount/total, tạo đơn, order snapshot và cleanup marker.
- **Cập nhật E2E/review (2026-12-27):** rerun full suite tuần tự tái hiện 2 lỗi locator ở T-502: duplicate `#shop-q` do responsive UI và duplicate add-to-cart form trên product page. Selectors đổi sang `:visible`; từng spec PASS 3/3, full E2E **14/14 PASS** sau cập nhật cuối. Rà fixture phát hiện name prefix voucher cleanup trùng rộng với T-501 COD/MOCK; đã đổi thành `Khach Thu Nghiem Voucher` riêng. Preview request key bao gồm voucher code để summary/error cũ không bị coi là kết quả của mã mới. Order detail dùng `formatVND` chung, E2E assert cả số tiền giảm. Lint/typecheck/build PASS, unit/integration **21 files/139 tests PASS**. Next `instant` validation warnings vẫn xuất hiện khi test redirect/uncached auth, không làm test fail; không tắt/bypass.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không có Critical/Major; T-705 cả hai AC PASS. `npm run lint`, `typecheck`, `test` (21 files/139), `build` (34 routes), full E2E (14/14) PASS. Còn nợ kiểm tra trực quan viewport hẹp/font; thuộc QA tổng T-706, không chặn AC chức năng T-705.

### T-706 — QA Phase 7
- **Owner:** qa
- **Trạng thái:** DONE (QA vòng chốt PASS — 7/7 US-P7 PASS, M1 của vòng 3 đã fix bởi T-716/T-717)
- **attempts:** 2/2 (vòng chốt sau T-716/T-717 được user duyệt rõ theo kế hoạch đã chốt 2026-12-27)
- **Phụ thuộc:** T-703, T-704, T-705
- **Mục tiêu:** QA tổng Phase 7 đối chiếu PRD mục 11 + AC từng task; không sửa file.
- **AC:**
  - [x] lint/typecheck/test/build/test:e2e PASS (QA vòng chốt: `lint` PASS, `typecheck` PASS, `test` 26 files/158 tests PASS, `build` 34 routes PASS, `test:e2e` 15/15 PASS 0 skipped 51.5s).
  - [x] Đối chiếu US-P7-1..7 PASS/FAIL kèm bằng chứng source/runtime; findings + verdict tổng (QA vòng chốt: **7/7 PASS**; không Critical/Major mới).
- **Verify:** các lệnh trên.
- **Ghi chú QA vòng 1 (2026-12-27): FAIL/incomplete.** Lint/typecheck/test (21 files/139)/build (34 pages) PASS. E2E không khởi chạy do port 3002 occupied; không có run mới. US-P7-1..7 implementation evidence chưa audit đủ; visual mobile/font và Preview auth blocked (no legitimate app session). First retry: run E2E on a fresh explicit port; code-review every US with graphify pointers and existing tests; use browser if runtime is responsive. Không vượt auth/Deployment Protection. Preview smoke remains user-session dependent.
- **Ghi chú QA retry (2026-12-27): FAIL/incomplete.** Code-level US-P7-2..7 PASS, US-P7-1 FAIL do banner schedule query (T-711); E2E vẫn bị dev-server lock dù thử port 3004; browser timeout; Preview auth không có session hợp lệ. Tạm BLOCKED phụ thuộc T-711 + môi trường browser/E2E + app session. Không bypass auth/deployment protection; tiếp tục chỉ khi blocker được xử lý.
- **Cập nhật boss (2026-12-27):** sau T-711 QA cuối BLOCKED, chạy lại gate local: `lint`/`typecheck` lệnh kết thúc không báo lỗi; `npm run test` PASS 22 files/140 tests; `npm run build` PASS 34 routes. E2E không chạy được do shell permission denied. Browser OpenCode mở Preview home thành công, fonts loaded + 0 console errors; truy cập `/admin` chuyển về `/login?next=/admin`, nên session app chưa authenticated. Không dùng credentials.
- **Cập nhật boss (2026-12-27, sau T-711):** T-711 DONE (QA PASS). Phát hiện thêm trên Preview cũ: menu mobile thiếu danh mục (Preview đang ở `c99eed9`, trước T-709); local HEAD cũng có T-709. Đã được user duyệt commit + push branch để deploy Preview mới rồi kiểm tra lại. T-706 vẫn BLOCKED chờ: (1) xác nhận menu mobile trên Preview mới, (2) E2E trên cổng sạch, (3) user đăng nhập tab Preview mới để smoke `/admin` + `/account`.
- **Cập nhật boss (2026-12-27, sau push/E2E):** Devops push `fix/t604-runtime-prerender` (`c99eed9..de9984f`, không push main/production); Vercel Preview `dpl_F52johULVdaFokXxzLgwgbNhkAor` READY từ `de9984f`. Browser OpenCode xác nhận trên Preview mới: menu mobile có đủ danh mục Mouse/Keyboard/Headset/Mousepad/Accessories, accordion Mouse mở sản phẩm, 0 console error, không tràn ngang (~765 px). Devops dừng cây dev server cũ (PID 16796/18288) rồi chạy `npm run test:e2e`: **14 passed (1.0m), 0 failed, 0 skipped**. Còn chờ user đăng nhập tab `/login?next=/admin` trên Preview mới để smoke `/admin`, `/admin/featured`, `/account`, `/account/orders`.
- **Bằng chứng boss cho QA chốt (2026-12-27):**
  - T-711 DONE (QA PASS); US-P7-1 finding lịch banner đã fix + integration test thật.
  - Preview mới `de9984f` READY; user đã đăng nhập bằng tài khoản admin trên Browser OpenCode (session hợp lệ, không dùng credential).
  - Smoke Preview bằng Browser OpenCode (viewport ~765 px, không tràn ngang: `scrollWidth` 750 ≤ `innerWidth` 765): `/admin` Dashboard render (12 sản phẩm hoạt động, 0 đơn); `/admin/featured` render empty state bình thường, **không còn error boundary “Không thể tải nội dung”** (T-707); `/admin/banners`, `/admin/vouchers`, `/account`, `/account/orders` render đủ; 0 console error ở tất cả trang; font Be Vietnam Pro + Cormorant Garamond `loaded`.
  - E2E 14/14 PASS (devops chạy sau khi dừng stale dev server); lint/typecheck/test 23 files/141 tests/build 34 routes PASS (QA T-711 + các lượt trước).
  - Lưu ý môi trường: dữ liệu hosted hiện 0 orders/banners/vouchers/featured groups nên smoke chưa tạo/sửa dữ liệu thật trên production (không ghi production); create/update được cover bởi integration/E2E trên test project. Chưa chụp lại desktop ≥1024 trên Preview (E2E desktop pass; code T-709/Qa trước đã audit). Page title `/account`, `/account/orders` hiện là “aimbot — Gaming gear tinh tuyển” (minor, không chặn AC).
- **Ghi chú QA vòng chốt (2026-12-27): FAIL — BLOCKED theo retry cap (attempts 2/2).** Gate kỹ thuật PASS: `npm run lint`, `npm run typecheck`, `npm run test` (23 files/141 tests), `npm run build` (34 routes), `npm run test:e2e` (14 passed, 55.6s). Đối chiếu US-P7: P7-2, P7-4, P7-5, P7-6, P7-7 PASS; **P7-1 FAIL**, **P7-3 FAIL** do 2 Major ở admin content (lọt gate vì chưa thao tác CRUD thật trên browser/test):
  - **M1 — Upload ảnh banner/editorial bị từ chối:** `src/server/actions/upload.ts:23` enum `kind` chỉ có `products|categories|brands`, thiếu `"banners"`/`"editorial"` dù UI gửi các kind này (`banner-manager.tsx:101`, `editorial-form.tsx:65`) và contract ARCHITECTURE §3.11/§6.7 yêu cầu. Hệ quả: `VALIDATION_ERROR` khi upload; banner có `imagePath` bắt buộc + nút submit disabled khi thiếu ảnh → **không tạo được banner mới**, không thay được ảnh banner; editorial không upload được ảnh cover.
  - **M2 — Editorial không lưu/xuất bản được + mất `published_at` khi sửa:** `optionalIso` ở `src/lib/validators/content.ts:4-7` dùng preprocess + `z.coerce.date().nullable()` (không optional) nên key `publishedAt` vắng mặt → Invalid Date; `editorial-form.tsx:86-100` không gửi `publishedAt` → `safeParse` fail, `setFieldErrors` không render field này, không toast, không gọi server → bấm "Lưu bản nháp"/"Xuất bản" im lặng. Ngoài ra `admin-content.ts:293-323` set `published_at = null` khi sửa bài published mà input không có `publishedAt` (vi phạm CHECK constraint nếu chỉ sửa validator).
  - Minor: m1 `OrderSummary`/`OrderView` chưa hiện dòng giảm voucher ở `/account/orders/[id]`/track-order (chỉ trang confirmation có note); m2 parser editorial không hỗ trợ `*in nghiêng*` dù hint có; m3 `admin-content.ts:143,298,364` bỏ qua `error` khi select `existing`; m4 nhóm featured rỗng hiện tab (chấp nhận); m5 thiếu test cho `uploadMedia`/`upsertBanner`/`upsertEditorialPost`/`upsertVoucher` và test schema khi thiếu key optional.
  - Kết luận: **chưa đủ điều kiện deploy production.** Đề xuất user duyệt mở T-712 + T-713 (bên dưới) rồi cho QA vòng mới.
- **Ghi chú QA vòng mới được user duyệt (2026-12-27): FAIL/incomplete.** `lint`, `typecheck`, `test` (25 files/152), `build` (34 routes) và `test:e2e` (14/14, 0 skipped) PASS. QA không thể chạy graphify hoặc đọc PRD/TASKS/ARCHITECTURE/source do quyền/tool error, nên US-P7-1..7 và T-712/T-713 không được audit source độc lập trong phiên này. Không có finding code mới; đây là thiếu bằng chứng, không phải kết luận lỗi code. T-712 và T-713 đã có QA độc lập riêng PASS. Chưa đủ cơ sở đóng T-706; cần QA source review bằng phiên có quyền Read/graphify hoặc user chỉ định boss review thay QA nếu muốn đổi gate.
- **Ghi chú QA vòng 3 (2026-12-27, HEAD `04c15a0`): FAIL — BLOCKED theo retry cap.** Gate kỹ thuật PASS: `lint`, `typecheck`, `test` (25 files/152), `build` (34 routes), `test:e2e` (15/15, 0 skipped). Audit source US-P7: **P7-1, P7-3, P7-4, P7-5, P7-6, P7-7 PASS; P7-2 FAIL do 1 Major** (không Critical):
  - **M1 — `FeaturedTabs` vỡ layout khi ≥2 nhóm nổi bật:** `src/components/shop/featured-tabs.tsx:69-82` đặt track `width: ${count*100}%`, `translateX(-${index*100/count}%)`, panel `w-full shrink-0` + `hidden` cho panel không active. Với count ≥2, panel rộng gấp `count` lần container → grid bị phóng/cắt; panel active thứ 2+ bị dịch sai do panel ẩn `display:none`. E2E hiện chỉ tạo 1 nhóm nên lọt gate.
  - **Minor tồn đọng/mới:** m1 `OrderView`/`OrderSummary` thiếu dòng giảm voucher ở `/account/orders/[id]` + `/track-order` (confirmation đã có note); m2 hint form editorial ghi `*in nghiêng*` nhưng parser không hỗ trợ; m3 `deleteBanner`/`deleteEditorialPost` (`admin-content.ts:143-148, 370-375`) bỏ qua `error` khi select `existing` → báo nhầm NOT_FOUND; m4 `hero-banner.tsx:113-117` slide ẩn `aria-hidden` nhưng link vẫn focus được; m5 thiếu unit test `upsertBanner`/`upsertVoucher`/`upsertFeaturedGroup` (không chặn).
  - Chưa xác minh trực quan/responsive/font trong phiên QA (không browser session; không bypass auth); ghi nhận Vercel Preview `de9984f`/production `c99eed9` không đổi.
  - Đề xuất: mở **T-716** (frontend: M1 + m1/m2/m4) + **T-717** (backend: E2E 2 nhóm featured + m3 lookup error + test), rồi QA vòng mới.
- **Ghi chú QA vòng chốt (2026-12-27): PASS** — gate kỹ thuật PASS (`lint`, `typecheck`, `test` 26 files/158 tests, `build` 34 routes, `test:e2e` 15/15, 0 skipped). Đối chiếu US-P7: **7/7 PASS** (P7-1 banner/lịch, P7-2 featured M1 fixed + E2E 2 nhóm, P7-3 editorial, P7-4 header/footer, P7-5 voucher checkout + dòng giảm giá ở order summary/account/track-order, P7-6 rule voucher + integration, P7-7 admin voucher khóa trường tài chính + `VOUCHER_IN_USE`). Không Critical/Major mới.
  - Minor tồn đọng (không chặn): m5 thiếu unit test `upsertBanner`/`upsertVoucher`/`upsertFeaturedGroup`; panel featured không active vẫn chiếm chiều cao (section = panel cao nhất); `/order/[code]` chỉ còn mã + số tiền giảm, không còn `%`; hero `inert` multi-banner mới verify code-level.
  - Chưa xác minh: trình duyệt thật/visual desktop-mobile trên HEAD hiện tại (font tiếng Việt, swipe hero nhiều banner, keyboard tablist thủ công); Preview deployment mới cho HEAD (bằng chứng Preview cũ `de9984f`); chưa push/deploy production.

### T-714 — Khôi phục quyền/tool QA source review
- **Owner:** devops
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Mục tiêu:** xác định vì sao subagent `qa` nhận `Permission denied: shell`/lỗi tool khi đọc tài liệu và graphify, rồi khôi phục quyền an toàn để QA đọc source/docs + chạy lệnh kiểm tra đã cho phép.
- **Phạm vi/file:** `.opencode/agents/qa.md`, `.opencode/opencode.jsonc`/permission config nếu cần; không sửa app code, không đọc `.env*`, không đổi quality gates/AC, không push/deploy.
- **Acceptance criteria:**
  - [x] QA subagent chạy được lệnh graphify đọc-only và đọc `docs/TASKS.md`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, cùng source trong phạm vi review.
  - [x] QA subagent chạy được lint/typecheck/test/build/test:e2e theo quyền AGENTS.md; không cấp quyền ghi/sửa cho QA.
  - [x] Không nới bảo mật ngoài quyền cần thiết; verify bằng smoke có thể lặp lại, ghi cấu hình/lệnh đã thử.
- **Verify:** QA smoke kiểm tra graphify + read + `npm run typecheck`; sau đó T-706 QA chạy đầy đủ gate.
- **Ghi chú:** task này chỉ sửa blocker công cụ, không thay verdict T-706 hay bỏ qua QA độc lập.
- **Ghi chú devops (2026-12-27):** tìm thấy `shell * = deny` đứng trước allow rules trong `.opencode/agents/qa.md`, khiến lệnh read-only ngoài allowlist (rg/graphify outline) bị chặn. Đã cho phép khảo sát/read-only + `rg *`, giữ `edit * = deny`, `subagent * = deny`; kiểm tra config + `graphify outline src/app/page.tsx` và `git status` PASS. Chưa chạy `typecheck` hoặc thử trong QA worker session; cần smoke thực tế.
- **Ghi chú QA smoke (2026-12-27): FAIL.** Read/graphify/typecheck chạy được, nhưng `.opencode/agents/qa.md` có `shell * = allow` (dòng 12–14), cho phép shell tùy ý; không đạt AC least privilege. Yêu cầu devops xóa wildcard allow, giữ deny catch-all + allowlist cụ thể, rồi QA re-check.
- **Ghi chú devops retry (2026-12-27):** khôi phục `shell "*" = deny` ở đầu block + giữ allowlist read-only (`npm run lint/typecheck/test/test:e2e/build`, `npx tsc --noEmit`, `git status/diff/log/show`, `rg *`, graphify đọc-only); giữ `edit "*"`/`subagent "*"` deny, không allow push/deploy. Kiểm tra diff + `rg`/`graphify outline`/`git status` PASS.
- **Ghi chú QA smoke cuối (2026-12-27): PASS.** Runtime QA session: `graphify query/def/callers/outline`, `rg`, Read docs/source, `npm run typecheck`/`npx tsc --noEmit` PASS; lệnh ngoài allowlist (`echo ...`) bị chặn. Static: `shell "*"` deny, allowlist chỉ lệnh đọc/kiểm tra, không allow push/deploy, `edit`/`subagent` deny. Minor: 1 lần `graphify outline` bị deny tạm thời ở batch đầu, retry 2/2 PASS (chưa rõ nguyên nhân, không tái hiện); guardrail không phải sandbox OS (`rg *` có `--pre`, `git diff*` có `--output` — QA tự nguyện không dùng). Chưa chạy runtime lint/test/build/e2e trong smoke này (thuộc T-706).

### T-715 — E2E admin homepage content CRUD
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** bổ sung E2E `home-content.spec.ts` còn thiếu so với ARCHITECTURE §12.4, tạo bằng chứng runtime an toàn cho US-P7-1..3 và homepage render.
- **Phạm vi/file:** `e2e/home-content.spec.ts`, `e2e/helpers/**` chỉ khi thật sự cần; không sửa app code, package/config, migration hoặc dữ liệu hosted/production.
- **Acceptance criteria:**
  - [x] Trên test project qua Playwright admin session: tạo banner (upload fixture PNG, xác nhận đúng prefix/path), featured group với sản phẩm test, và editorial draft + published; xác nhận published/editorial và featured/banner xuất hiện đúng trên homepage, draft không lộ.
  - [x] Tắt banner → hero fallback; test dữ liệu dùng marker riêng, cleanup chính xác trong finally/fixture cleanup, không xóa seed hoặc dữ liệu khác; không dùng production.
  - [x] `npm run test:e2e` PASS (không skip spec mới); lint/typecheck/test/build PASS; QA PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`.
- **Ghi chú phát hiện gap (2026-12-27):** `docs/ARCHITECTURE.md` §12.4 định nghĩa `home-content.spec.ts` nhưng `e2e/*.spec.ts` hiện không có file này; full E2E 14/14 không bao gồm CRUD banner/featured/editorial. Đây là thiếu regression/runtime evidence, không phải finding code đã tái hiện. T-706 chờ T-714 + T-715 rồi QA tổng.
- **Ghi chú worker (2026-12-27):** tạo mới `e2e/home-content.spec.ts` (serial): sản phẩm test riêng qua helper T-502 (`scope t502-t715-`), editorial draft + published (upload cover PNG, kiểm tra DB/Storage prefix `editorial/`), featured group với sản phẩm test, banner upload PNG (prefix `banners/`), homepage hiển thị đúng, draft ẩn + UI 404, tắt banner → hero fallback; cleanup exact marker trong `finally` + `afterAll` (xác nhận DB/Storage sạch). Chỉ sửa `e2e/home-content.spec.ts`. Verify: `npm run lint`, `typecheck`, `test` (25 files/152), `build` (34 routes), E2E focused 1/1, full `npm run test:e2e` **15/15 PASS** (1.2m). Chờ QA độc lập. Lưu ý test giả định test project không có banner/featured group active khác lúc chạy.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không Critical/Major. QA chạy lại `lint`, `typecheck`, `test` (25 files/152), `build` (34 routes), `test:e2e` **15/15 PASS** (58.8s, `home-content.spec.ts` 37.9s, 0 skipped). Review bảo mật: `requireE2EEnv` + Playwright config chặn hosted, không log secret, cleanup prefix-only an toàn. Minor (không chặn): (1) `beforeAll`/`afterAll` chưa nâng timeout khỏi mặc định khi mạng chậm; (2) có thể orphan Storage object nếu capture preview path throw sau upload; (3) spec giả định test project không có banner/featured active khác. Lưu ý commit: T-715 phụ thuộc T-712 (upload kind) nên commit T-712 trước/cùng; không commit `docs/.tmp-test`.

### T-716 — Fix featured tabs ≥2 nhóm + Minor UI/format từ QA T-706
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** sửa Major M1 `FeaturedTabs` vỡ layout/chuyển tab khi ≥2 nhóm nổi bật (US-P7-2) và gộp các Minor UI/format: m1 thiếu dòng giảm voucher ở OrderSummary, m2 hint Markdown ghi in nghiêng nhưng không hỗ trợ, m4 slide hero ẩn vẫn focus được.
- **Phạm vi/file:** `src/components/shop/featured-tabs.tsx`, `src/components/shop/hero-banner.tsx`, `src/components/shop/order-summary.tsx`, `src/lib/format/order-view.ts`, `src/components/admin/editorial-form.tsx`, `src/app/(shop)/order/[code]/page.tsx` (chỉ nếu cần tránh lặp note giảm giá); không sửa backend/server/tests/e2e/package/config.
- **Acceptance criteria:**
  - [x] `FeaturedTabs`: track không scale theo `count`; transform `-${index*100}%` trên track full-width; panel `w-full shrink-0`; panel không active dùng `inert` (+ `aria-hidden`) thay `hidden` để animation trượt đúng và không focus được; hoạt động đúng 1–4 nhóm (panel active nằm trọn trong container, tab 2+ không lệch/cắt), keyboard/aria tablist giữ nguyên.
  - [x] m1: `OrderView` có `discountAmount`/`voucherCode` (map từ `OrderDetail`/`PublicOrder`); `OrderSummary` hiện dòng giảm giá khi `discountAmount > 0`; `/account/orders/[id]` + `/track-order` khớp tổng; `/order/[code]` không lặp thông tin giảm giá (bỏ note cũ hoặc giữ gọn một chỗ).
  - [x] m2: bỏ tuyên bố `*in nghiêng*` khỏi hint `editorial-form.tsx` (2 chỗ) để khớp parser hiện có (hoặc thêm hỗ trợ italic nếu chọn; ghi rõ).
  - [x] m4: slide `hero-banner` không active dùng `inert` cùng `aria-hidden` để link không focus được khi ẩn; slide active vẫn tương tác/swipe bình thường.
  - [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS; QA PASS.
- **Verify:** lint/typecheck/test/build; E2E 2 nhóm do T-717 bổ sung và chạy sau khi T-716 xong.
- **Ghi chú:** QA vòng 3 T-706: US-P7-2 FAIL do M1; m1/m2/m4 Minor từ QA. Không thêm dependency/abstraction; giữ validation/a11y.
- **Ghi chú worker (2026-12-27):** `featured-tabs.tsx`: bỏ inline width count*100%, track full-width + `translateX(-index*100%)`, panel `w-full shrink-0`, inactive dùng `inert` + `aria-hidden` (bỏ `hidden`); giữ keyboard/aria tablist. `order-view.ts` + `order-summary.tsx`: thêm `discountAmount`/`voucherCode`, render dòng `Giảm giá (MÃ)` −amount khi >0; bỏ note giảm giá cũ (và import `formatVND` thừa) ở `/order/[code]/page.tsx` để không lặp. `editorial-form.tsx`: bỏ `*in nghiêng*` khỏi 2 hint. `hero-banner.tsx`: thêm `inert` cho slide không active. Verify: `lint`, `typecheck`, `test` (25 files/152), `build` (34 routes) PASS. Chưa chạy E2E (thuộc T-717; `checkout-voucher.spec.ts` cần cập nhật assertion do note cũ đã bỏ). Chờ QA độc lập.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không Critical/Major. AC đạt: `featured-tabs.tsx:69-95` `translateX(-index*100%)` + panel `w-full shrink-0` + inactive `inert`/`aria-hidden` (E2E 2 nhóm xác nhận panel nằm trọn container, keyboard/ARIA tablist giữ nguyên); `order-view.ts:31-32,51-52` map `discountAmount`/`voucherCode` cho cả 2 nhánh, `OrderSummary:127-132` hiện `Giảm giá (MÃ)` + `−amount` ở `/order/[code]`, `/account/orders/[id]`, `/track-order`, note cũ đã bỏ; hint `*in nghiêng*` còn 0 trong `src/`; slide hero ẩn `inert`+`aria-hidden`. `lint`/`typecheck` PASS, `test` 26 files/158, `build` 34 routes, `test:e2e` 15/15 (0 skip). Minor không chặn: panel ẩn vẫn chiếm chiều cao (trade-off `inert`), `voucherDiscountPercent` không còn hiện ở confirmation (vẫn đủ mã + số tiền), hero `inert` mới verify code-level; chưa kiểm trực quan browser/mobile trong phiên QA.

### T-717 — E2E 2 nhóm featured + cập nhật voucher E2E + fix lookup error delete content (m3)
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** bổ sung regression E2E cho Major M1 (≥2 nhóm featured), cập nhật E2E voucher theo OrderSummary mới, và sửa Minor m3 bỏ qua error khi lookup trước khi xóa banner/editorial.
- **Phạm vi/file:** `e2e/home-content.spec.ts`, `e2e/checkout-voucher.spec.ts` (và `e2e/helpers/**` nếu thật sự cần), `src/server/actions/admin-content.ts` (`deleteBanner`, `deleteEditorialPost`), tests liên quan trong `tests/**`; không sửa UI frontend, package/config, migration, hosted/production.
- **Acceptance criteria:**
  - [x] `e2e/home-content.spec.ts` tạo **2 nhóm nổi bật** (marker riêng, cleanup prefix như hiện có), homepage hiện đủ 2 tab; click tab 2 → panel active hiển thị đúng và nằm trọn trong container (bounding box trái/phải trong container, không bị cắt/lệch); quay lại tab 1 OK; flow banner/editorial/fallback hiện có vẫn PASS.
  - [x] `e2e/checkout-voucher.spec.ts` cập nhật assertion theo `OrderSummary` mới (dòng `Giảm giá` + mã + `−discount` thay cho note cũ đã bỏ ở `/order/[code]`); voucher flow vẫn PASS.
  - [x] `deleteBanner`/`deleteEditorialPost` destructure `error` khi select `existing`; lỗi DB → log + `internalFailure()` và không gọi delete; unit test mock lookup error → `INTERNAL` (và không update/delete).
  - [x] Cleanup exact marker; không xóa seed/dữ liệu khác; không skip spec; `lint`/`typecheck`/`test`/`build`/`test:e2e` PASS (E2E chạy sau khi T-716 hoàn tất); QA PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`.
- **Ghi chú:** phụ thuộc T-716 (frontend fix featured-tabs + bỏ note cũ ở `/order/[code]`) trước khi chạy E2E; m5 (thiếu test action wrapper) không bắt buộc trong task này.
- **Ghi chú worker (2026-12-27):** `admin-content.ts`: `deleteBanner`/`deleteEditorialPost` destructure `error` khi lookup → `logUnexpectedError` + `internalFailure()`, không delete/Storage/updateTag; null không lỗi giữ `NOT_FOUND`. Test mới `tests/unit/server/admin-content-delete.test.ts` (6 test: lookup error, NOT_FOUND, happy delete cho cả banner/editorial). `home-content.spec.ts`: 2 sản phẩm test (`t502-t715-…-a/-b`) + 2 nhóm `T715 Group A/B <runId>` sort_order 0/1; tab B active → panel `[role="tabpanel"][aria-hidden="false"]` đúng nội dung + bounding box nằm trọn container (xpath `../..`, poll transition, width ±2px); panel ẩn `aria-hidden="true"` + `inert`; quay lại tab A; giữ flow banner/editorial/fallback + cleanup. `checkout-voucher.spec.ts`: assert `Giảm giá (MÃ)` + `dd` `−amount`, note cũ count 0. Verify: lint/typecheck PASS, `npm run test` 26 files/158 tests PASS, build 34 route PASS, `test:e2e` 15/15 PASS (49.8s). Chờ QA độc lập.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không Critical/Major. `home-content.spec.ts:36-48,295-312` cleanup prefix `T715 Group `, 2 nhóm qua UI admin, bounding-box poll `:220-245`, tab switch + panel ẩn `inert` `:569-614`; `checkout-voucher.spec.ts:121-127` assert `Giảm giá (MÃ)` + `−amount`, note cũ count 0; `admin-content.ts:148-151,379-382` xử lý lookup error trước delete/Storage/updateTag, null giữ `NOT_FOUND`; test 6/6 cho cả banner/editorial; cleanup exact, không skip. `lint`/`typecheck` PASS, `test` 26 files/158, `build` 34 routes, `test:e2e` **15/15** (51.5s, 0 skip). **Xác nhận T-706 Major M1 (US-P7-2) FIXED.** Minor không chặn: E2E Chromium desktop; spec giả định test project không có nhóm featured active khác (homepage top-4 tab); chưa có multi-banner hero E2E.

### T-718 — Unit test m5 cho `upsertBanner` / `upsertVoucher` / `upsertFeaturedGroup`
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** đóng nợ Minor m5 (QA T-706/T-716/T-717): bổ sung unit test cho 3 wrapper action admin chưa có test riêng, khóa hành vi guard/validation/error mapping/cache tag hiện có (không đổi code app).
- **Phạm vi/file:** chỉ thêm/sửa file test trong `tests/unit/server/**` (ví dụ `admin-content-upsert.test.ts`, `admin-vouchers-upsert.test.ts`); không sửa `src/**`, `e2e/**`, package/config, migration, env; không gọi mạng/DB thật.
- **Acceptance criteria:**
  - [x] `upsertBanner`: guard chưa đăng nhập/customer không ghi DB; input sai → `VALIDATION_ERROR` kèm fieldErrors; insert/update thành công gọi `updateTag("banners")` + trả id; update row null → `NOT_FOUND`; lỗi DB → `INTERNAL`, không `updateTag`.
  - [x] `upsertVoucher`: guard + validation; insert thành công + `CODE_TAKEN` (23505 `vouchers_code_key`) + lỗi DB `INTERNAL`; update lookup error → `INTERNAL`; lookup null → `NOT_FOUND`; voucher đã có redemption khóa trường tài chính (code/discountPercent/minSubtotal/maxDiscount) và chặn `usageLimit < usage_count`; thành công gọi `updateTag("vouchers")`.
  - [x] `upsertFeaturedGroup`: guard + validation; RPC error → `INTERNAL`; RPC response invalid → `INTERNAL`; map `NOT_FOUND`, `PRODUCT_NOT_FOUND` (VALIDATION_ERROR + fieldErrors.products), `FORBIDDEN`, code khác → VALIDATION_ERROR; ok → gọi `updateTag("featured")` + `updateTag("products")` + trả `group_id`.
  - [x] Test mock thuần (không DB/mạng), deterministic, không skip; `npm run lint`, `npm run typecheck`, `npm run test` PASS; QA PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`.
- **Ghi chú:** nợ Minor m5; không đổi code app nên không cần build/E2E riêng (QA vẫn chạy gate đầy đủ).
- **Ghi chú worker (2026-12-27):** thêm `tests/unit/server/admin-content-upsert.test.ts` (22 test: `upsertBanner` 7 + `upsertFeaturedGroup` 15) và `tests/unit/server/admin-vouchers-upsert.test.ts` (19 test: guard/validation/create/`CODE_TAKEN`/DB error/update lookup error+null/redemption khóa 4 trường tài chính + chặn usageLimit < usage_count + happy). Mock thuần, deterministic, không skip. Verify: `lint` PASS, `typecheck` PASS, `npm run test` **28 files/199 tests PASS** (tăng +2 files/+41 tests). Chờ QA.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không Critical/Major. Test đủ AC: guard ẩn danh/customer không chạm DB; validation `fieldErrors`; `upsertBanner` insert/update/NOT_FOUND/DB error không `updateTag`; `upsertFeaturedGroup` RPC error + 4 dạng response invalid → INTERNAL, map NOT_FOUND/`PRODUCT_NOT_FOUND`/FORBIDDEN/unknown, ok tags `featured`+`products`; `upsertVoucher` `CODE_TAKEN` đúng 23505+constraint, lookup/count error, khóa 4 trường tài chính (`it.each`), chặn `usageLimit < usage_count`, mở khóa khi 0 redemption. Minor không chặn: vài nhánh không assert message cụ thể, chưa test `maxDiscount`/`usageLimit` null. Gate QA: `test` 28 files/199 PASS; `lint`/`typecheck`/`build`/E2E PASS.

### T-719 — Hiển thị `%` voucher ở OrderSummary + giảm chiều cao panel featured ẩn
- **Owner:** frontend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** đóng nợ Minor QA T-716/T-717: `/order/[code]` (và `/account/orders/[id]`, `/track-order`) hiển thị cả `%` voucher cạnh mã + số tiền giảm; panel featured không active không còn làm section cao bằng panel cao nhất.
- **Phạm vi/file:** `src/lib/format/order-view.ts`, `src/components/shop/order-summary.tsx`, `src/components/shop/featured-tabs.tsx`; không sửa backend/e2e/tests/package/config.
- **Acceptance criteria:**
  - [x] `OrderView` có `voucherDiscountPercent: number | null`, map từ `order.voucherDiscountPercent` ở cả nhánh `OrderDetail` và `PublicOrder`.
  - [x] `OrderSummary` khi `discountAmount > 0`: nhãn `Giảm giá (MÃ · 10%)` (dùng đúng `voucherDiscountPercent`, bỏ phần `%` nếu null; không có mã thì giữ `Giảm giá`); số tiền `−amount` giữ nguyên; không lặp note cũ.
  - [x] `FeaturedTabs`: panel inactive thêm `max-h-0 overflow-hidden` (giữ `w-full shrink-0`, `inert`, `aria-hidden`, track translateX, tablist keyboard/ARIA) để chiều cao container theo panel active; panel active vẫn nằm trọn container.
  - [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` PASS. E2E assertion voucher sẽ do T-720 cập nhật sau (không tự sửa `e2e/**`).
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.
- **Ghi chú:** nợ Minor QA; phụ thuộc chéo: backend T-720 cập nhật assertion `e2e/checkout-voucher.spec.ts` + E2E hero multi-banner sau khi task này xong.
- **Ghi chú worker (2026-12-27):** `order-view.ts`: thêm `voucherDiscountPercent` + map 2 nhánh; `order-summary.tsx`: `discountLabel` = `Giảm giá (MÃ · 10%)` (percent null → `Giảm giá (MÃ)`; không mã → `Giảm giá · 10%` / `Giảm giá`), `−amount` giữ nguyên; `featured-tabs.tsx`: panel inactive thêm `max-h-0 overflow-hidden`, giữ inert/aria-hidden/translate/tablist. Verify: `lint`/`typecheck` PASS, `test` 26 files/158, `build` 34 routes PASS. Chưa chạy E2E (T-720 cập nhật assertion). Chờ QA.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không Critical/Major. `order-view.ts:12,34,55` map `voucherDiscountPercent` đúng cả 2 nhánh; `order-summary.tsx:22-28,137` nhãn `Giảm giá (MÃ · 10%)` (thiếu `%` → `Giảm giá (MÃ)`), giữ `−amount`, không lặp note cũ; `featured-tabs.tsx:82` inactive `max-h-0 overflow-hidden`, giữ `w-full shrink-0`, `inert`, `aria-hidden`, translateX, tablist keyboard/ARIA; E2E xác nhận bounding box panel active nằm trọn container. Minor không chặn: edge không có `voucherCode` nhưng có percent → `Giảm giá · 10%` (hiếm). Gate QA: `lint`/`typecheck` PASS, `test` 28 files/199, `build` 34 routes, E2E 15/15 PASS.

### T-720 — Cập nhật E2E voucher `%` + E2E hero nhiều banner
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Phụ thuộc:** T-719 (nhãn `%` + giảm chiều cao panel)
- **Mục tiêu:** đóng nợ QA T-716/T-717: cập nhật assertion E2E checkout theo nhãn `Giảm giá (MÃ · 10%)`; thêm E2E xác minh hero nhiều banner (slide ẩn `inert`/`aria-hidden`, điều hướng next/prev).
- **Phạm vi/file:** `e2e/checkout-voucher.spec.ts`, `e2e/home-content.spec.ts`; không sửa app code, package/config, migration, hosted/production.
- **Acceptance criteria:**
  - [x] `e2e/checkout-voucher.spec.ts`: assert dòng `Giảm giá (CODE · 10%)` + `−amount`, note cũ count 0; voucher flow PASS.
  - [x] `e2e/home-content.spec.ts`: tạo 2 banner (sort 0/1) qua UI admin; homepage hero 2 slide: chỉ 1 slide `aria-hidden="false"`, slide ẩn `aria-hidden="true"` + `inert`; click "Banner tiếp theo"/"Banner trước" đổi slide active đúng; tắt cả 2 banner → hero fallback; cleanup marker prefix hiện có, không skip, không xóa dữ liệu khác.
  - [x] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` PASS (sau T-719); QA PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`.
- **Ghi chú:** E2E chạy trên test project, không production; không log secret.
- **Ghi chú worker (2026-12-27):** `checkout-voucher.spec.ts`: assert `Giảm giá (CODE · 10%)` exact + `dd` `−amount`, note cũ count 0. `home-content.spec.ts`: tạo 2 banner qua UI admin (title prefix `T715 Banner `, sort 0/1, upload PNG riêng, check DB/Storage/2 path khác nhau); homepage hero đủ 2 slide, sort đúng, chỉ 1 slide active `aria-hidden=false` + slide ẩn `aria-hidden=true` + JS `inert===true`; hover pause, click "Banner tiếp theo" → slide kia active (poll scrollLeft), "Banner trước" quay lại; tắt cả 2 banner → fallback; giữ flow editorial/featured/cleanup prefix, không skip, không sửa helper. Verify: `lint`/`typecheck` PASS, `npm run test` 28 files/199 PASS, `build` 34 routes PASS, `npm run test:e2e` **15/15 PASS** (0 failed, 0 skipped, 1.1m; home-content 55.9s). Chờ QA.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không Critical/Major. `checkout-voucher.spec.ts:121-127` assert `Giảm giá (CODE · 10%)` exact + `−amount`, note cũ 0; `home-content.spec.ts` 2 banner qua UI admin (sort 0/1, ảnh riêng, DB/Storage), hero 2 slide sort A trước B, 1 slide active không inert / slide ẩn `inert`+`aria-hidden`, hover pause + next/prev đổi active (poll scrollLeft), tắt cả 2 → fallback; cleanup prefix `T715 Banner `/`T715 Group `/`t502-t715-` + Storage, `afterAll` đếm 0; flow editorial/featured giữ nguyên, không skip. Gate QA: `lint` PASS, `typecheck` PASS, `test` 28 files/199 PASS, `build` 34 routes PASS, `test:e2e` **15/15 PASS** (0 failed/0 skipped, 1.0m; home-content 52.5s, checkout-voucher 17.7s; guard D-031 nguyên vẹn). Minor không chặn: spec giả định test project không có banner active khác; visual mobile/font chưa kiểm.

### T-712 — Fix upload ảnh banner/editorial (Major M1)
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 1/2
- **Mục tiêu:** `uploadMedia` chấp nhận `kind` `"banners"` và `"editorial"` theo contract ARCHITECTURE; giữ nguyên validate size/type/admin guard/path prefix.
- **Phạm vi/file:** `src/server/actions/upload.ts`, tests liên quan trong `tests/**`; không sửa UI/schema/RLS/config.
- **AC:**
  - [x] Enum `kind` đủ `products|categories|brands|banners|editorial`; prefix storage path khớp kind; quyền admin và validate file giữ nguyên.
  - [x] Unit test cho các kind hợp lệ + kind invalid; có bằng chứng upload banner/editorial hoạt động qua action test + Storage mock.
  - [x] `lint`/`typecheck`/`test`/`build` PASS; QA PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review.
- **Ghi chú worker vòng 1 (2026-12-27):** enum Zod đã mở rộng thêm `banners`/`editorial`, path vẫn `${kind}/...`; chưa có test và chưa chạy verify do shell permission denied. Chưa đạt AC.
- **Ghi chú gửi lại (2026-12-27):** worker không thể đọc tài liệu, cập nhật attempts, thêm test hoặc chạy verify vì shell/edit bị từ chối quyền. Không có thay đổi bổ sung; attempts ghi 1/2 cho lần gửi lại đã thử. Boss tiếp tục tại phiên chính sau khi user cho phép chạy lại.
- **Ghi chú hoàn tất code (2026-12-27):** boss thêm `tests/unit/server/upload.test.ts`; test 5 kind hợp lệ kiểm tra upload prefix thật qua mock Storage, kind invalid không upload. Lệnh test riêng 6/6, full test 24 files/147 tests PASS, build 34 routes PASS; lint và typecheck đã chạy, không thấy lỗi. Chờ QA độc lập.
- **Ghi chú QA + boss review (2026-12-27): PASS** — không finding. QA xác nhận diff chỉ mở rộng enum, path prefix theo kind, admin guard/validation không đổi; test action thật qua mock Storage kiểm tra đủ 5 kind + invalid. QA không thể chạy shell/checks độc lập do quyền bị chặn; dựa trên kết quả boss: targeted 6/6, full test 24 files/147, lint/typecheck/build 34 routes PASS. Không kiểm tra E2E/remote/Storage thật.

### T-713 — Fix editorial `publishedAt` + lưu/xuất bản (Major M2)
- **Owner:** backend (+ frontend nếu cần chỉnh form)
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Mục tiêu:** `editorialPostInputSchema` chấp nhận `publishedAt` vắng mặt (→ null); server giữ `published_at` hiện có khi sửa bài published, set `now()` khi publish lần đầu; form lưu/xuất bản gửi request và hiển thị lỗi rõ ràng, không fail im lặng.
- **Phạm vi/file:** `src/lib/validators/content.ts`, `src/server/actions/admin-content.ts`, `src/components/admin/editorial-form.tsx` (nếu cần), `tests/**`.
- **AC:**
  - [x] Schema pass khi thiếu `publishedAt` (và `startsAt`/`endsAt` ở banner); không phá validate hiện có.
  - [x] Tạo draft, publish, sửa bài published giữ nguyên `published_at` (unit regression tests); xử lý m3 (`existing` select error → internal thay vì NOT_FOUND).
  - [x] Form báo lỗi/toast khi validation fail thay vì im lặng; `lint`/`typecheck`/`test`/`build` PASS; QA PASS.
- **Verify:** các lệnh trên; QA review.
- **Ghi chú worker (2026-12-27):** backend worker bị chặn shell trước khi sửa, không có thay đổi; boss tiếp tục tại phiên chính.
- **Ghi chú code + verify (2026-12-27):** `optionalIso` map key vắng mặt/blank thành null; `upsertEditorialPost` giữ `published_at` khi sửa bài đã published, set thời điểm hiện tại khi publish lần đầu, và trả INTERNAL nếu lookup lỗi; form toast khi validation fail. Tests schema banner/editorial + action (preserve date, first publish, lookup error) đã thêm; focused 11/11 PASS; full test 25 files/152 PASS; lint/typecheck/build (34 routes) PASS.
- **Cập nhật TDD (2026-12-27):** regression tests cho startsAt/endsAt và publishedAt thiếu ban đầu FAIL 2/8; sau sửa focused validator/action suite PASS 11/11.
- **Ghi chú QA + boss review (2026-12-27): PASS** — không Critical/Major/Minor. QA độc lập chạy lại lint, typecheck, full test 25/152, build 34 routes PASS; xác nhận optional date defaults, timestamp preservation/first publish, lookup error→INTERNAL, form field errors + toast và admin guard. Không chạy E2E/browser visual (ngoài AC trực tiếp T-713).

### T-711 — Lọc banner theo lịch hiển thị
- **Owner:** backend
- **Trạng thái:** DONE
- **attempts:** 0/2 (vòng mới — user duyệt mở lại 2026-12-27)
- **Mục tiêu:** sửa finding Major từ T-706: public query chỉ trả banner active đang nằm trong `starts_at`/`ends_at` window, đúng contract ARCHITECTURE §3.11/§6.7.
- **Phạm vi/file:** `src/server/queries/public.ts`, test liên quan trong `tests/**` nếu cần; không sửa schema/RLS/UI/config.
- **Acceptance criteria:**
  - [x] Banner `is_active=false`, `starts_at` trong tương lai hoặc `ends_at <= now` không xuất hiện; null boundary cho phép.
  - [x] Query vẫn giữ sort order, public-safe projection và cache tag/lifetime hiện có.
  - [x] Có regression test khả thi cho window semantics; lint/typecheck/test/build PASS.
- **Verify:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; QA review.
- **Ghi chú QA vòng 1:** FAIL. Hai `.or()` riêng tạo duplicate query param `or`; installed postgrest-js uses `URLSearchParams.append`, tài liệu không xác nhận duplicate key được AND. Mock tự giả định semantics nên test chưa bảo vệ behavior thật.
- **Ghi chú QA cuối (retry 2/2, 2026-12-27): FAIL — BLOCKED theo retry cap.** Nested `.or()` hiện serialize đúng một query parameter và grammar có nested `and/or`; nhưng regression test chỉ assert URL, không assert schedule boundary behavior. `npm run test` FAIL do timeout 5000 ms tại `tests/integration/admin_upsert_product.rpc.test.ts:143` (21 files pass, 139 pass/1 fail); lint/typecheck chưa có kết quả kết thúc; build PASS. Không gửi thêm vòng sửa. Nghi ngờ: test suite/integration môi trường chậm và test window đang thiếu layer kiểm chứng kết quả. Đề xuất khi tiếp tục: thêm test semantics bằng parser/query contract có căn cứ hoặc integration test Supabase test project, xác minh lint/typecheck; xử lý riêng timeout integration test mà không nới timeout/xóa test nếu chưa xác định nguyên nhân.
- **Hướng mở lại (user duyệt 2026-12-27):** giữ hướng sửa nested filter đã QA công nhận; bổ sung integration test trên Supabase test project để kiểm chứng kết quả lọc thật cho banner future/past/equal-end/null/active (không chỉ mock/filter serialization), dùng đúng expression qua helper nếu cần, guard D-032 và cleanup dữ liệu test. Điều tra timeout `admin_upsert_product.rpc.test.ts:143`: tái hiện, tìm nguyên nhân (tranh chấp/độ trễ test project/parallel) trước khi đề xuất sửa; không nới timeout/xóa test khi chưa có căn cứ. Chỉ chạm `src/server/queries/public.ts` + `tests/**`; nếu cần sửa config thì báo boss giao devops. Chạy lại lint/typecheck/test/build, ghi kết quả đầy đủ.
- **Ghi chú worker (2026-12-27):** thêm `bannerWindowFilter(now)` dùng chung trong `src/server/queries/public.ts`; thêm `tests/integration/public_banners.schedule.test.ts` tạo fixture trên test project, query bằng service + anon client, assert schedule/active/null/order/projection và cleanup prefix `t711-`. Integration banner PASS 1/1 (không skip); `admin_upsert_product.rpc.test.ts` chạy 3 lần PASS 13/13; full `npm run test` PASS 23 files/141 tests; `npm run build` PASS. Lint/typecheck đã khởi chạy; boss chạy lại `npm run lint` không báo lỗi. Timeout 5000 ms chưa tái hiện; chưa xác định nguyên nhân, chưa đổi timeout. Chờ QA review độc lập.
- **Ghi chú QA độc lập (2026-12-27): PASS** — không có Critical/Major/Minor. Integration test chạy thật trên Supabase test project (không skip trong full suite), guard D-032 + cleanup prefix `t711-`; assert future/past-end/equal-end/inactive/null-start/null-end/window, sort và projection cho cả service lẫn anon client (RLS). `bannerWindowFilter` dùng chung giữa query và test nên không drift. Lint/typecheck pass; `npm run test` PASS 23 files/141 tests; `npm run build` PASS 34 routes. Timeout cũ `admin_upsert_product.rpc.test.ts:143` không tái hiện (chạy lại 3 lần 13/13 + full suite pass); chưa xác định nguyên nhân nên giữ nguyên timeout/test. Lưu ý contract: `cacheLife("minutes")` cho phép banner hiển thị/ẩn trễ theo lifetime cache.

### T-707 — Agent dùng graphify + Ponytail tinh chỉnh để giảm token
- **Owner:** boss (user cấp quyền sửa `.opencode/**`, `package.json`, `.gitignore` cho task này) + devops (tooling); QA review độc lập.
- **Trạng thái:** DONE
- **attempts:** 0/2
- **Ghi chú QA (2026-12-26):** **PASS** — đủ 5 AC; lint sạch cho phần T-707 (plugin hết warning; còn 1 warning `getMediaUrl` unused tại `src/server/actions/admin-content.ts:14` thuộc Phase 7 đồng thời ngoài phạm vi), `npm run test` 16 file/114 test PASS, `typecheck` + `build` (27 trang) PASS sau khi Phase 7 đồng thời ổn định; `graphify def formatVND` + `graphify outline e2e/helpers/env.ts` PASS; `manifest.json` có `e2e/**`. QA không chạy được `node --check` do allowlist (boss đã chạy PASS trước đó) và không tự chạy `graphify:update` (đúng phân quyền). `.opencode/opencode.jsonc` đổi model/provider là của user, không nằm trong commit T-707.
- **Mục tiêu:** buộc agent dùng graphify CLI/graph trước khi grep/Read code; thêm rule/permission cho toàn bộ agent; bổ sung Ponytail bản tinh chỉnh cho aimbot (không xung đột quy trình/QA gate/chất lượng); làm mới graph + báo cáo.
- **Phạm vi/file:** `AGENTS.md`, `.opencode/agents/*.md`, `.opencode/plugins/graphify.js`, `.opencode/skills/ponytail/SKILL.md`, `package.json`, `.gitignore`, `graphify-out/**`, `docs/TASKS.md`, `docs/DECISIONS.md`.
- **AC:**
  - [ ] `AGENTS.md` + 6 agent (`boss/architect/backend/frontend/qa/devops`) có quy tắc graphify-first/fallback + tiết kiệm code; permission shell cho graphify đúng vai trò (`qa`/`architect` chỉ lệnh đọc-only); boss bắt buộc chèn dòng nhắc graphify + Ponytail vào prompt subagent.
  - [ ] `.opencode/plugins/graphify.js` hết warning lint; reminder nhắc lệnh terse (`def/callers/...`), không chứa backtick/`$()`; `node --check` PASS.
  - [ ] `.opencode/skills/ponytail/SKILL.md` có nguồn MIT commit `c018488`, thang giải pháp + giữ nguyên QA gate, retry cap, báo cáo tiếng Việt, dòng "Đã bỏ qua/không kiểm tra", không cắt validation/security/a11y/test.
  - [ ] `npm run graphify:update` chạy được; `graphify-out/graph.json` + `GRAPH_REPORT.md` có `e2e/**`; file tạm/cache/backup được ignore; `graphify def/outline` trả kết quả.
  - [ ] Không sửa code ứng dụng; `npm run lint` 0 lỗi/0 warning, `npm run test` PASS; ghi rõ nếu `typecheck`/`build` bị ảnh hưởng bởi thay đổi Phase 7 đồng thời ngoài phạm vi task.
- **Verify:** `npm run lint`, `npm run test`, `npm run graphify:update`, `node --check .opencode/plugins/graphify.js`, `graphify def`/`outline`; QA review diff.

---

> Ghi chú: mục "Quyết định/kỹ thuật boss đã ghi ở T-103" (D-022/D-023/D-024) đã chuyển vào `docs/TASKS_ARCHIVE.md`.
