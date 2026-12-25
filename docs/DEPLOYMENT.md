# Deployment — aimbot (local, test và production)

Tài liệu này hướng dẫn cấu hình Supabase và Vercel. Việc tạo project, thay đổi cấu hình Auth/DB, nhập secret, deploy/rollback là thao tác của **user**; agent không tự đăng nhập, chạy lệnh có side effect, push hoặc deploy. Tuyệt đối không đọc/in `.env`, `.env.local` hay biến môi trường thực; chỉ `.env.example` được phép commit.

## 1. Môi trường và nguyên tắc an toàn

Tách riêng tối thiểu ba môi trường:

| Môi trường | Supabase | App | Dữ liệu |
|---|---|---|---|
| Local | Project dev (nếu có) | `http://localhost:3000` | Dev, không dùng key production |
| Test/E2E | Project riêng `aimbot test` | local/CI | Chỉ dữ liệu test; integration và Playwright có thể tạo/xóa dữ liệu có prefix test |
| Production | Project Supabase production mới, độc lập với test và project hosted cũ | Vercel Production | Dữ liệu thật |

- Không dùng project test `qrhtaggjuizaayapiuns`, project hosted cũ `zsafhyhuqikbmozsvvhz`, hoặc key của chúng làm production theo mặc định. User tự tạo project production và xác nhận ref trước thao tác.
- Không bao giờ chạy `db reset` lên remote, không dùng production làm đích integration/E2E, và không đặt `SUPABASE_TEST_*`/`E2E_*` vào Vercel production.
- Migrations là thay đổi schema, seed là thay đổi dữ liệu; review riêng từng phần và có backup/điểm khôi phục trước khi áp dụng. `supabase db push` không phải lệnh rollback.
- `SUPABASE_SERVICE_ROLE_KEY`, Supabase CLI token/DB password, E2E passwords và `ORDER_ACCESS_SECRET` là bí mật. Chỉ lưu trong password manager/secret store phù hợp; không gửi qua chat, commit, log hay screenshot. Nếu lộ, thu hồi/rotate trước khi tiếp tục.

## 2. Tạo Supabase production

User thực hiện trong Supabase Dashboard:

1. Tạo project riêng cho aimbot production, chọn region phù hợp (Singapore nếu phù hợp người dùng Việt Nam), đặt mật khẩu DB mạnh và lưu an toàn. Không tái sử dụng project test.
2. Chờ database sẵn sàng; ghi lại project ref, URL và key từ Project Settings/API. Dùng publishable key cho client, service-role/secret key chỉ cho server. Không chia sẻ các giá trị này.
3. Mở **Authentication → Providers → Email** (tên mục có thể đổi), tắt **Confirm email** theo D-022 và lưu. MVP hiện không có email callback/reset password; tắt xác nhận đồng nghĩa email chưa được xác minh.
4. Đảm bảo chưa bật các provider/redirect không dùng. Chỉ cấu hình URL redirect cần thiết nếu sau này thay đổi auth flow; hiện không cần callback route.

## 3. Áp dụng migrations và seed an toàn (D-032)

### 3.1 Review trước khi ghi

1. Boss/backend xác nhận danh sách migration trong `supabase/migrations/` là phiên bản dự định phát hành và review diff/schema/RLS/RPC. Kiểm tra project ref đích trên Dashboard; production phải là project mới đã xác nhận, không phải test hay project cũ.
2. Tạo backup/snapshot theo khả năng của gói Supabase trước lần migration đầu và ghi nhận thời điểm/version. Không tiếp tục nếu không rõ migration pending hoặc có migration ngoài dự kiến.
3. User đăng nhập Supabase CLI trên máy của mình (`npm run supabase -- login` nếu wrapper hỗ trợ, hoặc lệnh CLI theo hướng dẫn cài đặt), và link đúng project production. Không đặt token/password trong command-line arguments. D-032 quy định wrapper `npm run supabase -- <lệnh>` đọc `.env.local` và không in secret; wrapper không đồng nghĩa với việc cho phép thao tác production.
4. User chạy lệnh đọc trạng thái/dry-run, kiểm tra kỹ ref và danh sách migration trước/sau. Nếu CLI phiên bản hiện tại hỗ trợ:

   ```powershell
   npm run supabase -- migration list --remote=<production-project-ref>
   npm run supabase -- db push --dry-run --remote=<production-project-ref>
   ```

   Nếu tùy chọn CLI khác theo phiên bản, dừng và kiểm tra `npm run supabase -- db push --help`; không đoán flag. Dry-run không ghi DB.

5. Chỉ sau review + phê duyệt rõ của user, user tự chạy lệnh áp dụng theo CLI đã xác nhận (ví dụ `npm run supabase -- db push --remote=<production-project-ref> --yes`). `--yes` chỉ bỏ prompt, không thay thế phê duyệt. Không chạy lệnh này thay user.
6. Hậu kiểm migration list và các bảng/policy/RPC thiết yếu bằng truy vấn read-only. Nếu có lỗi hoặc migration lạ, dừng rollout; không thử `db reset` hay sửa trực tiếp production để chữa cháy.

### 3.2 Seed

`supabase/seed.sql` không tự động được coi là chạy cùng migrations. Đọc/review file seed trước khi chạy. Trên **production mới, rỗng**, user có thể chạy SQL qua Supabase Dashboard → SQL Editor hoặc quy trình seed được backend xác nhận; chỉ chạy một lần sau migrations và xác nhận tính idempotent/nội dung. Không chạy seed mù lên DB có dữ liệu thật hoặc chạy lại nếu chưa biết tác động. Kiểm tra read-only `site_settings`, categories, brands, products sau đó. Không dùng test fixtures hoặc E2E cleanup trên production.

## 4. Tạo admin đầu tiên (D-016)

1. Sau khi ứng dụng Preview hoạt động và Supabase Auth đã cấu hình, đăng ký **tài khoản thường** qua `/register` (hoặc tạo user trong Dashboard → Authentication → Users).
2. Trong Dashboard, xác minh đúng email/user và sao chép `auth.users.id` (UUID). Không lấy ID từ dữ liệu không tin cậy và không gửi ID cùng credential cho agent.
3. User mở SQL Editor đúng project production, thay placeholder bằng UUID đã xác nhận rồi chạy:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = '<auth-user-id>';
   ```

4. Xác nhận đúng một dòng được cập nhật; đăng xuất/đăng nhập lại rồi kiểm tra `/admin`. Nếu không có profile, dừng và điều tra trigger/migration; không tự insert profile hoặc cấp role rộng hơn.
5. Tạo admin tiếp theo bằng quy trình cấp quyền thủ công tương tự. Không bao giờ cấp role qua client hoặc lưu SQL chứa UUID thật vào repo.

## 5. Vercel project và environment variables

User import repository từ GitHub vào Vercel Dashboard. Chọn framework Next.js; Root Directory là thư mục chứa `package.json` (repo root), Install Command mặc định `npm install`/`npm ci` theo cấu hình Vercel, Build Command `npm run build`, Output Directory để mặc định Next.js. Không cần chạy `vercel` CLI. Gắn domain production sau khi preview smoke test đạt.

Cấu hình trong Vercel → Project → Settings → Environment Variables; dùng **production project credentials** và scope Production. Không paste giá trị vào repo/tài liệu/chat.

| Tên | Production | Ghi chú |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Có | URL project production |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Có | Publishable key production (legacy anon key chỉ khi project cũ không có key mới) |
| `SUPABASE_SERVICE_ROLE_KEY` | Có | Server-only; không có tiền tố `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | Có | URL canonical HTTPS production, ví dụ `https://<domain>` |
| `ORDER_ACCESS_SECRET` | Có | Random tối thiểu 32 ký tự, riêng production; không dùng giá trị dev/test |

Không thêm `SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY`, `SUPABASE_TEST_ANON_KEY`, `E2E_BASE_URL`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`, `E2E_USER_EMAIL`, `E2E_USER_PASSWORD`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` hoặc `SUPABASE_YES` vào Production. Không cần env cho phí ship/ngân hàng/hotline (D-019; nằm trong `site_settings`). Sau khi đổi env, trigger redeploy để build/runtime nhận cấu hình mới. Với Preview, dùng credential của project staging/test riêng nếu cần chức năng DB; không trỏ Preview vào production. Nếu không có staging Supabase, có thể deploy Preview chỉ để xác minh build/UI tĩnh, nhưng không thực hiện auth/checkout/admin smoke.

## 6. Preview deployment và smoke test

1. Tạo branch/PR và để Vercel tạo Preview Deployment tự động; không dùng Production scope cho biến Preview. Không push/deploy do agent; user tự thao tác Git/Vercel.
2. Xác nhận deployment dùng đúng commit, build thành công, HTTPS/URL đúng, không có lỗi cấu hình trong build log. Không chụp/log env value.
3. Trên Preview với Supabase test/staging riêng, smoke test: `/`, `/shop`, một `/product/[slug]`, login/logout, admin `/admin` bằng admin test; kiểm tra ảnh Storage, lỗi UI thân thiện, không có stack trace/secret. Có thể đặt đơn test chỉ trên DB test; sau đó dọn đúng dữ liệu prefix test. Không chạy Playwright E2E suite trên production.
4. Chạy quality gate trước rollout: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; `npm run test:e2e` chỉ với test project/env E2E riêng. Kiểm tra URL production, migration status và env qua Dashboard (không in giá trị).

## 7. Production rollout

Chỉ user thực hiện sau khi QA/T-505 PASS, migrations/seed/admin đã hậu kiểm và có phê duyệt rollout riêng. Vercel Production deployment từ commit đã kiểm thử Preview; không dùng `--prod` từ agent. Nếu dùng promotion, chỉ user thao tác trên đúng deployment đã smoke test.

Sau rollout, kiểm tra trang chủ, `/shop`, `/product/[slug]`, login admin và `/admin`; kiểm tra logs/metrics ở mức lỗi nhưng không expose credentials. Có thể kiểm thử đơn production chỉ khi user thống nhất cách xử lý dữ liệu thử; ưu tiên kiểm tra luồng không tạo dữ liệu rác hoặc dùng một đơn COD rõ ràng rồi xử lý/hủy theo quy trình shop. Không chạy E2E cleanup hoặc SQL test mutation trên production. Theo dõi lỗi trong thời gian đầu và ghi lại commit/deployment ID, thời gian, migration version (không ghi secret).

## 8. Rollback

### Ứng dụng

Nếu lỗi app sau rollout: user có thể rollback qua Vercel Dashboard → Deployments → chọn deployment production trước đó đã xác minh → **Promote to Production/Rollback** (tên UI có thể thay đổi). Kiểm tra lại smoke tests. Không chạy `vercel rollback`, promote, alias hay deploy production thay user.

### Database/schema

Rollback app **không** đảo migration. Trước migration cần backup/snapshot và migration tương thích ngược. Khi schema migration gây lỗi:

1. Dừng rollout app hoặc rollback app nếu phù hợp; giữ nguyên dữ liệu, không chạy `db reset`.
2. Đánh giá migration và dữ liệu đã ghi với backend. Ưu tiên migration sửa chữa mới, có review/approval và rehearsal trên project test. Không sửa migration đã áp dụng và không xóa/drop dữ liệu như cách rollback nhanh.
3. Khôi phục snapshot/PITR chỉ khi user quyết định rõ, hiểu rằng dữ liệu tạo sau snapshot có thể mất; thực hiện theo quy trình Supabase và xác minh sau khôi phục.

Ghi nhận rằng rollback schema có thể không an toàn/khả thi nếu migration đã phá hủy dữ liệu. Nếu không chắc, dừng thao tác và báo user/backend.

## 9. Local development và Supabase CLI (D-032)

Project không yêu cầu Docker/Supabase local. User tạo `.env.local` từ `.env.example` và điền dữ liệu local; không đọc/in/commit file thật. Tên ứng dụng cần thiết: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `ORDER_ACCESS_SECRET`. Key service role và order secret chỉ server-side.

`npm run supabase -- <lệnh>` wrapper đọc `.env.local` vào tiến trình CLI, không in secret. `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, tùy chọn `SUPABASE_YES` là local/agent CLI-only; không đưa lên Vercel. D-032 mặc định thao tác ghi chỉ hướng tới test project được suy ra từ `SUPABASE_TEST_URL`; production yêu cầu phê duyệt rõ ràng riêng và user tự thực hiện. Không dùng `--password` trong command line. Để chạy app local:

```powershell
npm run dev
```

Mở `http://localhost:3000`; kiểm tra storefront và đăng nhập admin chỉ khi project/env tương ứng được cấu hình.

## 10. Integration/E2E test project (D-031)

Dùng project Supabase riêng `aimbot test`, không bao giờ dùng production. Các biến test chỉ nằm trong `.env.local` hoặc secret store của CI test job: `SUPABASE_TEST_URL`, `SUPABASE_TEST_SERVICE_ROLE_KEY`, (nếu test cần) `SUPABASE_TEST_ANON_KEY`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`, `E2E_USER_EMAIL`, `E2E_USER_PASSWORD`, `E2E_BASE_URL`. E2E config có guard chống project hosted production; không bỏ qua guard. Dữ liệu test phải có prefix và cleanup chỉ xóa dữ liệu test, giữ seed.

- Integration: `npm run test`; thiếu test env thì integration tests tự skip.
- E2E: đảm bảo port 3000 trống, test Supabase đã có migrations/seed và tài khoản test phù hợp, rồi chạy `npm run test:e2e`. Không dùng production URL/key cho bất kỳ biến E2E nào.
- CI Playwright là tùy chọn: dùng GitHub Actions secrets dành riêng cho test project, cài browser theo workflow của repo và chạy quality gates; không cấp production secrets cho CI. Không cấu hình CI tự deploy production.

## 11. Rà soát bảo mật và giới hạn MVP

- `.env.example` là template duy nhất được commit; `.env*` thật phải bị ignore. Không in giá trị env trong kiểm tra. Trước commit, xem `git status --short` và danh sách file tracked; xác minh `.env`, `.env.local` cùng biến thể không tracked. Repo secret scan phải báo tên file/dòng hoặc kết quả pass, **không** in chuỗi nghi là secret. Nếu phát hiện secret đã từng commit/push: coi là compromised, rotate/revoke trước rồi mới xử lý lịch sử.
- Chỉ key publishable được public. Service role key và `ORDER_ACCESS_SECRET` server-only. Không dùng secrets production cho Preview/CI, không log headers/cookies/tokens.
- Rủi ro đã chấp nhận theo `docs/ARCHITECTURE.md` §14: `create_order` chưa rate-limit (spam giữ kho/mock paid), tra cứu đơn guest chưa rate-limit chuyên dụng, email confirmation tắt nên email chưa xác minh và chưa có reset-password, cache tồn kho có thể trễ, Storage có thể có object mồ côi, E2E phụ thuộc cloud test. Đây là giới hạn MVP; production cần giám sát, vận hành thủ công và kế hoạch hardening trước khi mở rộng.
- Không tuyên bố đã kiểm tra secrets trong lịch sử Git nếu chưa có công cụ/permission phù hợp. Không đọc `.env*` để thực hiện security review.

## Checklist trước production

- [ ] Project Supabase production mới, ref xác nhận; project test tách biệt.
- [ ] Migration list/dry-run review; backup; migrations áp dụng bởi user sau approval; hậu kiểm thành công.
- [ ] Seed reviewed và chỉ chạy trên DB production mới/rỗng; dữ liệu xác nhận.
- [ ] Confirm email OFF theo D-022; admin đầu tiên cấp role SQL theo D-016.
- [ ] Vercel env production đủ 5 biến ở §5; không có env test/E2E/CLI; secrets không bị lộ.
- [ ] Preview build + smoke PASS trên Supabase test/staging; quality gates PASS.
- [ ] User duyệt rõ production rollout; production smoke và rollback plan đã sẵn sàng.
- [ ] Security review: repo/status/env tracking, không in secret; giới hạn §11 được chấp nhận.

**Trách nhiệm:** user quản lý tài khoản, project, secrets, approvals, mọi thay đổi DB và thao tác Vercel production. Agent chỉ chuẩn bị/review tài liệu và cấu hình trong phạm vi được giao; không tự deploy/push hoặc chạy lệnh production.