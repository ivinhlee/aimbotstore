# aimbot — Product Requirements Document (PRD)

| | |
|---|---|
| **Phiên bản** | 0.1 (Draft — Phase 1 sẽ hoàn thiện) |
| **Ngày** | 2026-12-22 |
| **Owner** | `boss` + `architect` |
| **Trạng thái** | Draft, chờ Phase 1 review & chốt |

## 1. Tổng quan

**aimbot** là website thương mại điện tử **single-vendor** bán **gaming gear** (chuột, bàn phím, tai nghe, lót chuột, phụ kiện) cho thị trường Việt Nam.

- Mục tiêu: **MVP cá nhân / học tập**, chất lượng tốt, có thể deploy production trên Vercel.
- Định vị: gaming gear cao cấp, trình bày theo phong cách editorial — tinh thần công nghệ chính xác (ATK) kết hợp vẻ sang trọng, tĩnh tại (APM Monaco / Van Cleef & Arpels).
- Ngôn ngữ: giao diện tiếng Việt, giá VND; tên sản phẩm/thương hiệu giữ tiếng Anh.

## 2. Mục tiêu và không mục tiêu

### Mục tiêu MVP

- Khách hàng xem sản phẩm, thêm vào giỏ, đặt hàng và theo dõi đơn.
- Chủ shop quản lý sản phẩm, danh mục, thương hiệu, đơn hàng và trạng thái đơn qua trang admin.
- Trải nghiệm đẹp, responsive, hỗ trợ tiếng Việt đầy đủ (kể cả font), dễ dùng trên mobile.
- Codebase sạch, có kiểm tra tự động (lint, typecheck, build, test khi có), sẵn sàng deploy Vercel.

### Không nằm trong phạm vi MVP

- Nhiều người bán (multi-vendor), sàn marketplace.
- Cổng thanh toán thật (VNPay, MoMo, Stripe…), hoàn tiền tự động.
- Đánh giá sản phẩm, mã giảm giá, danh sách yêu thích, bài viết/blog, đa ngôn ngữ, mobile app.
- Quản lý tồn kho nâng cao (nhập/xuất kho, nhiều kho), vận chuyển tích hợp đơn vị giao hàng.
- Biến thể sản phẩm (màu/switch) — để sau MVP.

## 3. Người dùng

| Vai trò | Mô tả | Quyền chính |
|---|---|---|
| **Khách (guest)** | Người truy cập chưa đăng nhập | Xem sản phẩm, tìm kiếm/lọc, thêm giỏ, đặt hàng (checkout), tra cứu đơn bằng mã đơn + số điện thoại (nếu chốt ở Phase 1) |
| **Khách hàng (customer)** | Đã đăng ký tài khoản | Mọi quyền của khách + xem lịch sử đơn, thông tin tài khoản |
| **Admin (chủ shop)** | Tài khoản có role `admin` | Toàn quyền quản trị: sản phẩm, danh mục, thương hiệu, đơn hàng, dashboard |

## 4. Phạm vi chức năng MVP

### 4.1. Storefront

- **Trang chủ:** hero editorial, danh mục sản phẩm, sản phẩm nổi bật, sản phẩm mới, khối giới thiệu ngắn (thương hiệu/cam kết), footer đầy đủ.
- **Danh mục / cửa hàng (`/shop`):** lưới sản phẩm, lọc theo danh mục, thương hiệu, khoảng giá; tìm kiếm theo tên; sắp xếp (mới nhất, giá tăng/giảm, nổi bật); trạng thái rỗng/loading/error.
- **Chi tiết sản phẩm (`/product/[slug]`):** gallery ảnh, tên, thương hiệu, giá / giá khuyến mãi, trạng thái còn hàng, mô tả, bảng thông số kỹ thuật (mono font), số lượng + thêm vào giỏ, sản phẩm liên quan.
- **Giỏ hàng:** thêm/xóa/cập nhật số lượng, tính tạm tính, trạng thái rỗng, giỏ được giữ khi tải lại trang.
- **Checkout:** form thông tin giao hàng (họ tên, số điện thoại, email nếu có, địa chỉ, ghi chú), phương thức thanh toán:
  - **COD** (thanh toán khi nhận hàng).
  - **Chuyển khoản ngân hàng** (hiển thị thông tin tài khoản; admin xác nhận thanh toán).
  - **Mock online** (nút thanh toán mô phỏng, có thể chọn thành công/thất bại — không gọi cổng thật).
- **Xác nhận đơn:** mã đơn, tóm tắt sản phẩm, tổng tiền, trạng thái, thông tin thanh toán/giao hàng.
- **Tra cứu đơn:** bằng mã đơn + số điện thoại (chưa cần đăng nhập).
- **Tài khoản:** đăng ký, đăng nhập, đăng xuất; xem thông tin cá nhân; danh sách đơn hàng và chi tiết đơn của mình.

### 4.2. Admin (`/admin`)

- **Dashboard:** số đơn, doanh thu (đơn không bị hủy), số sản phẩm, đơn gần đây.
- **Sản phẩm:** danh sách, tìm kiếm/lọc cơ bản, tạo/sửa/ẩn (soft delete hoặc `is_active`), upload nhiều ảnh (Supabase Storage), thông số kỹ thuật dạng key-value, giá, giá khuyến mãi, tồn kho, danh mục, thương hiệu, nổi bật.
- **Danh mục & thương hiệu:** CRUD, sắp xếp thứ tự danh mục.
- **Đơn hàng:** danh sách + lọc theo trạng thái, chi tiết đơn, cập nhật trạng thái đơn và trạng thái thanh toán.
- **Cài đặt cơ bản (nếu kịp):** thông tin ngân hàng, phí vận chuyển, hotline/email.

### 4.3. Yêu cầu phi chức năng

- **Responsive:** mobile-first, đẹp trên mobile / tablet / desktop.
- **Accessibility:** semantic HTML, label cho input, focus-visible, contrast đủ, alt text, thao tác bàn phím.
- **Font tiếng Việt:** Cormorant Garamond + Be Vietnam Pro + JetBrains Mono, đủ dấu, không fallback/nhảy font.
- **Hiệu năng:** ảnh tối ưu (`next/image`), trang chủ/sản phẩm nhanh, tránh client JS thừa.
- **SEO:** metadata, title/description, Open Graph cơ bản cho trang chủ/sản phẩm.
- **Bảo mật:** validate server-side, kiểm tra quyền admin ở server, RLS cho Supabase, không lộ secret.
- **Chất lượng code:** TypeScript strict, lint, typecheck, build PASS; test cho logic quan trọng và E2E smoke test cho luồng mua hàng khi có tooling.

## 5. Luồng người dùng chính

### 5.1. Mua hàng (khách)

1. Trang chủ → chọn danh mục hoặc sản phẩm nổi bật.
2. Xem danh sách, lọc/tìm kiếm → mở chi tiết sản phẩm.
3. Chọn số lượng → thêm vào giỏ → mở giỏ hàng.
4. Checkout: nhập thông tin giao hàng → chọn COD / chuyển khoản / mock online → đặt hàng.
5. Nhận trang xác nhận kèm mã đơn → có thể tra cứu lại bằng mã đơn + số điện thoại.

### 5.2. Quản trị (admin)

1. Đăng nhập bằng tài khoản admin → vào `/admin`.
2. Tạo danh mục, thương hiệu → tạo sản phẩm kèm ảnh, thông số, giá, tồn kho.
3. Theo dõi đơn mới → xác nhận → giao hàng → hoàn tất/hủy.
4. Cập nhật trạng thái thanh toán khi nhận tiền chuyển khoản / COD.

## 6. Tiêu chí thành công của MVP

- Một khách có thể hoàn tất luồng xem → giỏ → checkout COD thành công; đơn xuất hiện trong admin và tra cứu được.
- Admin quản lý được sản phẩm (có ảnh) và đơn hàng từ đầu đến cuối.
- Giao diện đạt định hướng editorial, hiển thị đúng tiếng Việt trên mobile và desktop.
- `npm run lint`, `npm run typecheck`, `npm run build` PASS; E2E smoke test luồng mua hàng PASS (khi có Playwright).
- Deploy được lên Vercel với biến môi trường được tài liệu hóa.

## 7. Câu hỏi mở cho Phase 1 (architect/boss chốt)

- [ ] Bắt buộc đăng nhập khi checkout hay cho phép guest checkout? (đề xuất: cho phép guest, vẫn có tài khoản khách hàng)
- [ ] Phí vận chuyển: cố định, miễn phí theo ngưỡng, hay cấu hình trong settings?
- [ ] Trạng thái đơn hàng & trạng thái thanh toán: danh sách giá trị chính thức.
- [ ] Định dạng mã đơn hàng (ví dụ `AB-YYYYMMDD-XXXX`).
- [ ] Tra cứu đơn cho guest: yêu cầu mã đơn + số điện thoại?
- [ ] Cách tạo tài khoản admin đầu tiên (seed SQL / thao tác tay trên Supabase).
- [ ] Có cần quản lý tồn kho tự trừ khi đặt hàng (trừ khi admin xác nhận hay ngay khi đặt)?
- [ ] Sản phẩm hết hàng: ẩn nút mua hay cho phép đặt trước?
- [ ] Có cần tìm kiếm không dấu tiếng Việt không (dùng `unaccent`/ILIKE)?
- [ ] Có cần lưu `site_settings` trong DB hay dùng biến môi trường cho thông tin ngân hàng/hotline?
