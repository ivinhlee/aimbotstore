# Thiết lập Supabase hosted cho môi trường dev

Tài liệu này hướng dẫn nối ứng dụng local với Supabase hosted. **Không cần Docker hoặc Supabase local.** Không có lệnh nào ở đây tự deploy ứng dụng.

## Dự án và trạng thái hiện tại

- Supabase project: **Aimbot project**
- Project ref: `zsafhyhuqikbmozsvvhz`
- Region: Singapore
- Supabase CLI đã được cài trong project và đã link tới project hosted này.
- Theo kết quả user cung cấp, migrations `001` và `002` hiện đã có trên remote và up-to-date. `supabase/seed.sql` vẫn là file local, **chưa được chạy/push lên database**.
- Không chạy Docker, không khởi tạo Supabase local, và không chạy lệnh Supabase/DB thay user trong quá trình soạn tài liệu này.

## 1. Đăng nhập và xác nhận project link

Các bước này do user thực hiện trong terminal tại thư mục gốc project. Nếu CLI yêu cầu đăng nhập, hoàn tất đăng nhập trong browser của Supabase theo hướng dẫn CLI; không gửi thông tin đăng nhập cho agent.

```powershell
npx supabase login
npx supabase projects list
```

Project đã được link. Chỉ cần link lại nếu `supabase status`/các lệnh tiếp theo báo project chưa được link hoặc cấu hình link bị mất:

```powershell
npx supabase link --project-ref zsafhyhuqikbmozsvvhz
```

Lệnh link chỉ chọn project hosted; không chạy Docker. Không dùng `supabase start`.

## 2. Kiểm tra migration trước khi áp dụng

Xem trạng thái local và remote trước khi thay đổi database:

```powershell
npx supabase migration list
npx supabase db push --dry-run
```

Đối chiếu danh sách migration với `supabase/migrations/` và kiểm tra kỹ output dry-run. Trạng thái đã biết hiện tại là migration `001` và `002` remote/up-to-date theo output user cung cấp; hãy chạy lại các lệnh trên để xác nhận trạng thái mới nhất trước khi thao tác.

`--dry-run` chỉ mô phỏng, không áp dụng migration. Nếu dry-run cho biết có migration pending, dừng lại để review nội dung và tác động trước. **Chỉ sau khi user đã duyệt rõ ràng việc thay đổi database**, user mới chạy lệnh áp dụng sau:

```powershell
npx supabase db push --yes
```

`--yes` bỏ prompt xác nhận tương tác của CLI; nó **không** thay thế sự phê duyệt trước của user. Không tự chạy lệnh này hoặc bất kỳ lệnh ghi database nào thay user.

## 3. Chạy dữ liệu seed

`supabase/seed.sql` là file seed riêng, chưa được áp dụng lên hosted database. Sau khi xác nhận migration cần thiết đã áp dụng, user có thể:

1. Mở đúng project `Aimbot project` trong Supabase Dashboard.
2. Vào **SQL Editor** và tạo query mới.
3. Mở `supabase/seed.sql` trên máy local, kiểm tra nội dung, rồi copy/paste SQL vào editor. Không đưa dữ liệu nhạy cảm vào file seed.
4. Chạy query trong Dashboard và xác nhận thành công; có thể kiểm tra các bảng `site_settings`, `categories`, `brands`, `products` trong Table Editor.

Không chạy lại seed nếu chưa xem nội dung và xác nhận tính phù hợp với dữ liệu hiện có. Seed không được tự động áp dụng bởi `supabase db push` trong quy trình này.

## 4. Tắt xác nhận email cho dev

User thực hiện trong Supabase Dashboard:

1. Mở project `Aimbot project`.
2. Vào **Authentication → Providers → Email** (tên mục có thể hiển thị hơi khác theo phiên bản Dashboard).
3. Tắt **Confirm email** và lưu thay đổi.

MVP hiện giả định xác nhận email tắt để đăng ký có session ngay. Đây là cấu hình cho project dev theo quyết định hiện tại; nếu bật lại sau này, luồng callback/email cần được triển khai và cấu hình riêng.

## 5. Tạo tài khoản admin đầu tiên

Không có đăng ký admin công khai. Đăng ký tài khoản thường trước; trigger database tạo profile với role `customer`.

1. Sau khi cấu hình Confirm email, khởi động ứng dụng local (xem mục 7) và đăng ký qua `/register`; hoặc tạo user trong Dashboard tại **Authentication → Users**.
2. Trong **Authentication → Users**, tìm user vừa tạo và sao chép UUID của user (`auth.users.id`). Giữ UUID ở máy local; không gửi cùng secret hoặc thông tin đăng nhập qua chat.
3. Mở **SQL Editor** và chạy câu lệnh sau, thay `<auth-user-id>` bằng UUID vừa sao chép (bỏ dấu ngoặc nhọn):

```sql
update public.profiles
set role = 'admin'
where id = '<auth-user-id>';
```

4. Xác nhận query báo thành công và chỉ một profile được cập nhật. Đăng xuất rồi đăng nhập lại để kiểm tra quyền admin.

Không cho client tự sửa `profiles.role`; không chạy câu lệnh này với UUID chưa xác minh.

## 6. Cấu hình `.env.local` an toàn

Tại thư mục gốc, sao chép `.env.example` thành `.env.local` rồi điền giá trị **trên máy local**. Không đọc hoặc dán nội dung `.env.local` vào chat, issue, log hay tài liệu; không commit bất kỳ file `.env*` nào (ngoại trừ `.env.example`). Nếu một secret bị lộ, thu hồi/rotate key trong Supabase Dashboard ngay.

Các biến cần cho ứng dụng dev:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://zsafhyhuqikbmozsvvhz.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key-tu-dashboard>
SUPABASE_SERVICE_ROLE_KEY=<server-secret-key-tu-dashboard>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ORDER_ACCESS_SECRET=<chuoi-random-it-nhat-32-ky-tu>
```

Thay các placeholder bằng giá trị tương ứng, không giữ dấu `< >`:

- `NEXT_PUBLIC_SUPABASE_URL`: URL project ở trên; có thể xác nhận trong **Project Settings → API**.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: publishable key (`sb_publishable_...`) trong **Project Settings → API Keys**. Nếu project chỉ cung cấp legacy anon key dạng JWT (`eyJ...`), dùng giá trị đó cho biến này.
- `SUPABASE_SERVICE_ROLE_KEY`: secret key server-side (`sb_secret_...`) trong **Project Settings → API Keys**. Chỉ nếu project cũ chỉ có legacy `service_role` key thì dùng legacy key đó. Không nhầm với publishable/anon key.
- `NEXT_PUBLIC_SITE_URL`: giữ `http://localhost:3000` khi chạy local; URL public chỉ điền cho môi trường tương ứng.
- `ORDER_ACCESS_SECRET`: tạo ngẫu nhiên tối thiểu 32 ký tự; ví dụ nếu đã cài OpenSSL: `openssl rand -hex 32`. Tạo/lưu trực tiếp trong `.env.local`, không chia sẻ giá trị.

`SUPABASE_SERVICE_ROLE_KEY` và `ORDER_ACCESS_SECRET` là server-only: không thêm tiền tố `NEXT_PUBLIC_`, không đưa vào client, repo, ảnh chụp màn hình hoặc chat. Dashboard có thể chỉ hiển thị secret key khi tạo; nếu không còn xem được, tạo/rotate key theo tùy chọn Dashboard và cập nhật `.env.local` local. Không cần gửi key cho agent để được hỗ trợ.

Các biến `E2E_*` và `SUPABASE_TEST_*` trong `.env.example` chỉ dành cho test; không cần điền để chạy dev thường và không đưa secret test lên production.

## 7. Khởi động và kiểm tra kết nối

Sau khi migration, seed và `.env.local` đã được user cấu hình:

```powershell
npm run dev
```

Mở `http://localhost:3000`, kiểm tra trang tải được và thử đăng ký/đăng nhập. Đăng nhập bằng tài khoản admin để kiểm tra trang quản trị. Nếu gặp lỗi cấu hình, kiểm tra tên biến và giá trị ngay trong `.env.local` local, đồng thời xem terminal/browser console; chỉ chia sẻ thông báo lỗi đã loại bỏ URL/key nhạy cảm.

## Checklist hoàn tất

- [ ] User đăng nhập Supabase CLI và xác nhận project ref là `zsafhyhuqikbmozsvvhz`.
- [ ] `npx supabase migration list` và `npx supabase db push --dry-run` đã được user chạy; trạng thái migration được xem xét.
- [ ] Nếu có migration pending: đã review và user duyệt rõ ràng trước khi user chạy `npx supabase db push --yes`.
- [ ] User đã kiểm tra và chạy `supabase/seed.sql` qua SQL Editor nếu cần dữ liệu demo; không giả định seed đã chạy.
- [ ] Confirm email đã tắt cho môi trường dev.
- [ ] User đã tạo tài khoản thường, xác minh UUID và nâng role admin bằng SQL.
- [ ] `.env.local` chứa URL/key/secret đúng tên biến; server-only key không bị lộ.
- [ ] Ứng dụng local chạy được; user đã kiểm tra đăng nhập và quyền admin.
- [ ] Không có file `.env*` hoặc secret nào được commit hoặc gửi trong chat.

**Trách nhiệm:** user tự đăng nhập, thao tác Dashboard/SQL Editor, phê duyệt và chạy mọi lệnh có khả năng thay đổi database, cũng như giữ bí mật các key. Agent chỉ hỗ trợ review tài liệu hoặc thông báo lỗi đã được loại bỏ dữ liệu nhạy cảm; không đăng nhập, không chạy lệnh Supabase/DB, và không deploy thay user.
