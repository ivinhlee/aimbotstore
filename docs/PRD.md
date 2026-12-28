# aimbot — Product Requirements Document (PRD)

| | |
|---|---|
| **Phiên bản** | 1.2 — MVP + Phase 8 (T-802–806) |
| **Ngày** | 2026-12-28 |
| **Owner** | `architect` (đề xuất) → `boss` chốt |
| **Trạng thái** | Final MVP — các quyết định đã ghi trong `docs/DECISIONS.md` (D-001 → D-019) |

> Tài liệu này là nguồn sự thật về **yêu cầu sản phẩm**. Data model, contract, RLS, page map kỹ thuật nằm ở `docs/ARCHITECTURE.md` (T-102).

## 1. Tổng quan

**aimbot** là website thương mại điện tử **single-vendor** bán **gaming gear** (chuột, bàn phím, tai nghe, lót chuột, phụ kiện) cho thị trường Việt Nam.

- Mục tiêu: **MVP cá nhân / học tập**, chất lượng tốt, có thể deploy production trên Vercel.
- Định vị: gaming gear cao cấp, trình bày theo phong cách editorial — tinh thần công nghệ chính xác (ATK) kết hợp vẻ sang trọng, tĩnh tại (APM Monaco / Van Cleef & Arpels). Không copy logo/ảnh/nội dung/bố cục 1:1 của thương hiệu tham chiếu.
- Ngôn ngữ: giao diện tiếng Việt, giá VND; tên sản phẩm/thương hiệu giữ tiếng Anh (D-007).
- Palette: obsidian `#0A0A0B`, ivory `#F4F0E8`, champagne gold `#B99A5F`, deep forest `#1C3B32` (D-006).

## 2. Mục tiêu và không mục tiêu

### Mục tiêu MVP

- Khách (kể cả không có tài khoản) xem sản phẩm, thêm vào giỏ, đặt hàng, xem xác nhận và tra cứu lại đơn.
- Chủ shop quản lý sản phẩm (kèm ảnh, thông số và biến thể tùy chọn), danh mục, thương hiệu, đơn hàng (trạng thái đơn + thanh toán) và cấu hình cơ bản qua trang admin.
- Trải nghiệm đẹp, responsive, hỗ trợ tiếng Việt đầy đủ (kể cả font), dùng tốt trên mobile.
- Codebase sạch, có kiểm tra tự động (lint, typecheck, build, test khi có), sẵn sàng deploy Vercel.

### Không nằm trong phạm vi MVP

- Nhiều người bán (multi-vendor), sàn marketplace (D-001).
- Cổng thanh toán thật (VNPay, MoMo, Stripe…), hoàn tiền tự động (D-003).
- Giá và khuyến mãi riêng cho từng biến thể, sản phẩm có hơn hai nhóm thuộc tính.
- Đánh giá sản phẩm, danh sách yêu thích, đa ngôn ngữ, mobile app. *(Mã giảm giá voucher % và bài đăng editorial — trước đây loại trừ — được bổ sung ở Phase 7, xem mục 11.)*
- Quản lý tồn kho nâng cao (lịch sử nhập/xuất kho, nhiều kho), đặt trước/backorder.
- Vận chuyển tích hợp đơn vị giao hàng, tính phí theo tỉnh/thành, theo dõi vận đơn.
- Tìm kiếm không dấu tiếng Việt / full-text search (D-018), gợi ý sản phẩm bằng AI.
- Quản lý người dùng/nâng quyền admin qua UI (admin gán bằng SQL — D-016).

## 3. Vai trò và quyền

| Vai trò | Mô tả | Quyền chính |
|---|---|---|
| **Khách (guest)** | Chưa đăng nhập | Xem trang chủ, danh mục, chi tiết sản phẩm đang bán; tìm kiếm/lọc/sắp xếp; giỏ hàng (lưu trên trình duyệt); checkout không cần tài khoản; tra cứu đơn bằng mã đơn + SĐT (D-010, D-015); đăng ký/đăng nhập |
| **Khách hàng (customer)** | Đã đăng nhập, `profiles.role = 'customer'` | Mọi quyền của khách + đơn đặt khi đăng nhập được gắn vào tài khoản; xem lịch sử đơn và chi tiết đơn của mình; xem/cập nhật họ tên, SĐT |
| **Admin (chủ shop)** | Tài khoản có `profiles.role = 'admin'` (gán thủ công bằng SQL — D-016) | Toàn quyền `/admin`: dashboard, sản phẩm, danh mục, thương hiệu, đơn hàng (trạng thái đơn + thanh toán), cài đặt site; vẫn dùng được storefront |

**Nguyên tắc phân quyền:** mọi kiểm tra quyền thực hiện ở server (server action/route handler/query) — không chỉ ẩn UI. Khách không bao giờ đọc được đơn của người khác; không ai tự nâng `role` của mình qua client. RLS của Supabase là lớp bảo vệ bổ sung.

## 4. Tính năng MVP — User stories & Acceptance criteria

> Quy ước: mỗi AC là một điều kiện kiểm chứng được (thao tác → kết quả quan sát được). Các quy tắc nghiệp vụ chi tiết ở mục 5.

### 4.1. Storefront

#### US-S01 — Trang chủ
**Là** khách, **tôi muốn** thấy ngay bản sắc thương hiệu và các sản phẩm nổi bật/mới, **để** khám phá cửa hàng nhanh.

- [ ] `/` hiển thị: hero editorial, lối tắt danh mục, khối sản phẩm nổi bật (`is_featured = true`, active), khối sản phẩm mới (active, mới nhất), khối giới thiệu ngắn về thương hiệu/cam kết, footer đầy đủ (thông tin liên hệ lấy từ `site_settings`, liên kết điều hướng chính tới `/shop`, `/cart`, `/track-order`).
- [ ] Chỉ hiển thị sản phẩm `is_active = true`; sản phẩm hết hàng vẫn hiển thị kèm nhãn "Hết hàng".
- [ ] Ảnh tối ưu qua `next/image` (có `alt`); không layout shift rõ rệt; trang không lỗi khi chưa có sản phẩm/danh mục (hiển thị trạng thái rỗng gọn).
- [ ] Điều hướng header trên mobile/desktop tới `/shop`, danh mục, `/cart`, `/account`/`/login`, `/track-order`.

#### US-S02 — Danh sách sản phẩm, lọc, tìm kiếm, sắp xếp
**Là** khách, **tôi muốn** duyệt và lọc sản phẩm theo danh mục, thương hiệu, khoảng giá, tìm theo tên và sắp xếp, **để** tìm được sản phẩm phù hợp.

- [ ] `/shop` hiển thị lưới sản phẩm đang active (mặc định 12 sản phẩm/trang, phân trang); mỗi thẻ có ảnh đại diện, tên, thương hiệu, giá bán (giá khuyến mãi nếu có), nhãn "Hết hàng" khi tồn kho = 0.
- [ ] Lọc theo danh mục (`category` slug), thương hiệu (`brand` slug), khoảng giá (`min`, `max` VND — theo giá bán thực tế), tìm kiếm theo tên (`q`, `ILIKE`, tối đa 100 ký tự), sắp xếp (`sort`: `newest` mặc định, `price_asc`, `price_desc`, `featured`).
- [ ] Các bộ lọc kết hợp được với nhau; trạng thái filter phản ánh trên URL (chia sẻ/tải lại giữ nguyên kết quả); có nút xóa bộ lọc.
- [ ] Khi không có kết quả: hiển thị trạng thái rỗng tiếng Việt ("Không tìm thấy sản phẩm phù hợp") + gợi ý xóa bộ lọc.
- [ ] Trạng thái loading có skeleton; lỗi tải dữ liệu hiển thị thông báo thân thiện + thử lại (không lộ stack trace).
- [ ] Tham số không hợp lệ (ví dụ `min > max`, trang ngoài phạm vi) được xử lý an toàn (bỏ qua/clamp, không lỗi 500).
- [ ] **Giới hạn đã biết (D-018):** tìm kiếm phân biệt dấu tiếng Việt; tên sản phẩm giữ tiếng Anh nên chấp nhận được (ví dụ gõ "chuot" không khớp "Chuột").

#### US-S03 — Chi tiết sản phẩm
**Là** khách, **tôi muốn** xem đầy đủ thông tin, ảnh, thông số và tình trạng hàng của sản phẩm, **để** quyết định mua.

- [ ] `/product/[slug]` hiển thị: gallery ảnh (ảnh chính + thumbnail, alt text), tên, thương hiệu, danh mục, giá bán (và giá gốc gạch ngang nếu có `sale_price`), trạng thái còn/hết hàng, mô tả, bảng thông số kỹ thuật dạng key-value (font mono), chọn số lượng + nút "Thêm vào giỏ", khối sản phẩm liên quan (cùng danh mục, active, tối đa 4).
- [ ] Sản phẩm `is_active = false` hoặc slug không tồn tại → trả trang 404 (hoặc thông báo "Không tìm thấy sản phẩm") không lộ dữ liệu sản phẩm đã ẩn.
- [ ] Chỉ chọn biến thể ở `/product/[slug]`. Mặc định chọn tổ hợp đang bán đầu tiên còn hàng theo thứ tự giá trị trong từng nhóm. Nhóm đầu cho chọn mọi giá trị có ít nhất một tổ hợp mua được. Khi đổi, giữ giá trị nhóm sau nếu còn hợp lệ, nếu cần thì tự chọn giá trị khả dụng đầu tiên. Vô hiệu hóa tổ hợp thiếu, đã tắt hoặc hết hàng.
- [ ] Khi đổi lựa chọn, ưu tiên ảnh tổ hợp, sau đó ảnh giá trị đầu tiên có ảnh theo thứ tự nhóm, cuối cùng là ảnh chính của sản phẩm. Hiển thị tồn và giới hạn số lượng theo tổ hợp đã chọn.
- [ ] Sản phẩm còn hàng: chọn số lượng từ 1 đến `min(99, stock)`; vượt quá bị chặn kèm thông báo; thêm giỏ thành công hiển thị phản hồi rõ ràng và cập nhật số lượng trên icon giỏ.
- [ ] Sản phẩm hết hàng (`stock = 0`): hiển thị nhãn "Hết hàng", **vô hiệu hóa/ẩn nút thêm giỏ**, không cho thêm vào giỏ (D-017).
- [ ] SEO: `generateMetadata` có title/description theo tên sản phẩm, canonical URL, ảnh Open Graph; dữ liệu có thể có structured data Product (tùy chọn, không bắt buộc).
- [ ] Hiển thị đúng tiếng Việt có dấu ở tiêu đề, nút, bảng thông số mono.

#### US-S04 — Giỏ hàng
**Là** khách, **tôi muốn** xem, sửa số lượng và xóa sản phẩm trong giỏ, **để** kiểm soát đơn trước khi thanh toán.

- [ ] Thêm sản phẩm vào giỏ (từ product detail) lưu giỏ ở trình duyệt (localStorage) — giỏ còn sau khi tải lại trang/đóng mở tab; không cần đăng nhập.
- [ ] Cùng sản phẩm nhưng khác tổ hợp thì tách dòng và sửa, xóa độc lập. Thêm lại cùng lựa chọn thì cộng số lượng. Giỏ cũ vẫn đọc được. Nếu sản phẩm đã chuyển sang bán theo biến thể, yêu cầu khách chọn lại trước khi đặt.
- [ ] `/cart` hiển thị từng dòng: ảnh, tên, đơn giá hiện tại, số lượng (tăng/giảm hoặc nhập trực tiếp 1–99), thành tiền, nút xóa; tạm tính = tổng thành tiền.
- [ ] Cập nhật số lượng vượt tồn kho hoặc > 99 bị chặn kèm thông báo; sản phẩm hết hàng/đã ẩn được đánh dấu rõ, không tính vào tạm tính và không được gửi lên khi checkout (server từ chối nếu request vẫn chứa dòng không hợp lệ — mục 5.2).
- [ ] Giỏ rỗng: trạng thái rỗng + CTA về `/shop`.
- [ ] Giá hiển thị ở giỏ được xác nhận lại từ server tại bước checkout (giá cuối cùng do server quyết định); nếu giá/sản phẩm thay đổi, người dùng được thông báo trước khi đặt.
- [ ] Nút "Tiến hành thanh toán" dẫn tới `/checkout`.

#### US-S05 — Checkout (guest & customer)
**Là** khách, **tôi muốn** nhập thông tin giao hàng, chọn phương thức thanh toán và đặt hàng, **để** hoàn tất mua sắm.

- [ ] `/checkout` hiển thị tóm tắt giỏ (sản phẩm, số lượng, tạm tính, phí vận chuyển, tổng tiền) và form: họ tên người nhận (bắt buộc), số điện thoại (bắt buộc), email (tùy chọn), địa chỉ giao hàng (bắt buộc), ghi chú (tùy chọn).
- [ ] Validation client + server theo mục 5.11; lỗi hiển thị cạnh đúng trường bằng tiếng Việt; giá trị đã nhập không mất khi lỗi.
- [ ] Phương thức thanh toán chọn một trong: **COD**, **Chuyển khoản ngân hàng**, **Mock online** (D-003, D-013). Chọn chuyển khoản → hiển thị thông tin tài khoản từ `site_settings`; mock online → hiển thị bước mô phỏng chọn "Thành công"/"Thất bại".
- [ ] Mock online "Thất bại": **không tạo đơn**, hiển thị lỗi rõ, giữ nguyên giỏ để thử lại. Mock online "Thành công": tạo đơn với `payment_status = paid`.
- [ ] Phí vận chuyển và tổng tiền do **server** tính lại từ `site_settings` + giá bán thực tế trong DB; client không thể sửa giá/phí/tổng (tampering bị bỏ qua).
- [ ] Server kiểm tra tồn kho từng lựa chọn; đủ hàng → tạo đơn + `order_items` (snapshot tên/giá/phân loại) + trừ kho trong cùng transaction (D-017); thiếu hàng → không tạo đơn, báo rõ sản phẩm nào không đủ.
- [ ] Hiện phân loại (ví dụ “Màu: Đen · Switch: Red”) từ giỏ đến checkout. Trang xác nhận, tra cứu, chi tiết đơn trong tài khoản và admin dùng nhãn lúc đặt, kể cả sau khi đổi tên. Đơn cũ và sản phẩm thường không cần nhãn.
- [ ] Đặt hàng thành công → xóa giỏ, chuyển tới trang xác nhận đơn với mã đơn; khách đã đăng nhập thì đơn có `user_id` của họ.
- [ ] Giỏ rỗng khi vào `/checkout` → hiển thị trạng thái rỗng + CTA về `/shop`, không cho submit.
- [ ] Chống double-submit: nút đặt hàng bị disabled trong lúc gửi; nhấn lặp không tạo 2 đơn.
- [ ] Không bắt buộc đăng nhập (D-010); nếu đã đăng nhập, form được điền sẵn họ tên/SĐT/email từ tài khoản (có thể sửa).

#### US-S06 — Xác nhận đơn hàng
**Là** khách vừa đặt hàng, **tôi muốn** thấy mã đơn và toàn bộ tóm tắt đơn, **để** yên tâm và lưu lại thông tin.

- [ ] Sau khi tạo đơn, chuyển tới trang xác nhận hiển thị: mã đơn (`AB-YYYYMMDD-XXXX`), trạng thái đơn, trạng thái thanh toán, phương thức thanh toán, danh sách sản phẩm (tên, đơn giá, số lượng, thành tiền), tạm tính, phí vận chuyển, tổng tiền, thông tin nhận hàng, ghi chú.
- [ ] Với `bank_transfer`: hiển thị rõ thông tin tài khoản ngân hàng từ `site_settings` + nội dung chuyển khoản gợi ý là mã đơn.
- [ ] Trang xác nhận chỉ truy cập được bởi người vừa đặt (ví dụ qua token/đường dẫn có mã đơn + SĐT hoặc cookie ngắn hạn — chi tiết ở `ARCHITECTURE.md`); không cho phép đoán mã để xem đơn người khác.
- [ ] Có hướng dẫn tra cứu lại đơn bằng mã đơn + số điện thoại.

#### US-S07 — Tra cứu đơn cho guest
**Là** khách (không cần tài khoản), **tôi muốn** tra cứu trạng thái đơn bằng mã đơn và số điện thoại, **để** biết đơn đang ở đâu.

- [ ] `/track-order` có form nhập mã đơn + số điện thoại; cả hai bắt buộc.
- [ ] Nhập đúng cặp mã đơn + SĐT (đã chuẩn hóa khoảng trắng, không phân biệt hoa/thường với mã) → hiển thị thông tin theo D-015: mã đơn, trạng thái đơn, phương thức + trạng thái thanh toán, danh sách sản phẩm (tên, đơn giá, SL, thành tiền), tạm tính, phí ship, tổng tiền, ngày đặt, họ tên người nhận, địa chỉ giao hàng, SĐT/email **che một phần**.
- [ ] Sai mã hoặc sai SĐT → cùng một thông báo chung "Không tìm thấy đơn hàng khớp thông tin" (không tiết lộ mã có tồn tại hay không).
- [ ] Không trả về `user_id`, ghi chú nội bộ, lịch sử cập nhật hay dữ liệu tài khoản khác.
- [ ] Server thực hiện xác minh và truy vấn (service role phía server); RLS không mở quyền đọc ẩn danh cho `orders`.

#### US-S08 — Đăng ký, đăng nhập, đăng xuất
**Là** khách, **tôi muốn** tạo tài khoản và đăng nhập/đăng xuất, **để** lưu lịch sử đơn hàng.

- [ ] `/register`: họ tên, email, mật khẩu (≥ 8 ký tự), xác nhận mật khẩu; validation theo mục 5.11; đăng ký thành công → tạo user Supabase Auth + bản ghi `profiles` với `role = 'customer'`, chuyển tới `/account` hoặc trang chủ kèm thông báo (tùy cơ chế xác nhận email — nếu bật xác nhận email, hiển thị hướng dẫn kiểm tra hộp thư).
- [ ] Email đã tồn tại → thông báo lỗi bằng tiếng Việt, không lộ chi tiết kỹ thuật.
- [ ] `/login`: email + mật khẩu; sai thông tin → thông báo chung "Email hoặc mật khẩu không đúng"; đăng nhập thành công → quay lại trang trước đó hoặc `/account`.
- [ ] Đăng xuất từ header/account → xóa phiên, về trạng thái khách.
- [ ] Khách đã đăng nhập truy cập `/login`, `/register` → chuyển hướng về `/account`.
- [ ] Route `/account/**` yêu cầu đăng nhập (chưa đăng nhập → chuyển `/login?next=...`); `/admin/**` yêu cầu `role = 'admin'` ở server (không phải admin → 403/404 hoặc chuyển trang chủ, không lộ dữ liệu admin).
- [ ] Mật khẩu không bao giờ lưu/không log ở dạng thô; không trả về trong thông báo lỗi.

#### US-S09 — Tài khoản & lịch sử đơn hàng
**Là** khách hàng, **tôi muốn** xem thông tin tài khoản và đơn hàng của mình, **để** theo dõi đơn đã đặt.

- [ ] `/account` hiển thị email, họ tên, SĐT; cho phép cập nhật họ tên và SĐT (validate theo mục 5.11), lưu thành công có thông báo.
- [ ] `/account/orders` liệt kê đơn của chính user (`user_id = auth.uid()`), mới nhất trước: mã đơn, ngày, tổng tiền, trạng thái đơn, trạng thái thanh toán; có phân trang hoặc giới hạn hợp lý (ví dụ 20 đơn/trang).
- [ ] `/account/orders/[id]` (hoặc theo mã đơn) hiển thị chi tiết đơn của mình: sản phẩm, số lượng, đơn giá, tổng tiền, địa chỉ, phương thức thanh toán, trạng thái; truy cập đơn của người khác → 404/không tìm thấy.
- [ ] Khách chưa có đơn: trạng thái rỗng + CTA về `/shop`.
- [ ] Đơn guest (không gắn `user_id`) không xuất hiện trong lịch sử tài khoản; tra cứu qua US-S07.

### 4.2. Admin (`/admin`)

> Mọi route `/admin/**` và mọi server action admin phải xác thực user + kiểm tra `profiles.role = 'admin'` ở server. Không phải admin → từ chối (403/404 hoặc redirect), không trả dữ liệu.

#### US-A01 — Dashboard
**Là** admin, **tôi muốn** thấy tổng quan cửa hàng, **để** nắm tình hình nhanh.

- [ ] `/admin` hiển thị: tổng số đơn, số đơn theo trạng thái chính (ít nhất: chờ xác nhận, đang giao, đã giao), doanh thu (tổng `total` của đơn **không** `cancelled`, hiển thị VND), tổng số sản phẩm (active / tổng), danh sách 5–10 đơn gần nhất kèm link tới chi tiết.
- [ ] Doanh thu tính từ DB ở server (không tính đơn `cancelled`); nếu chưa có đơn → hiển thị 0 ₫ và trạng thái rỗng gọn.
- [ ] Có điều hướng tới: sản phẩm, danh mục, thương hiệu, đơn hàng, cài đặt.

#### US-A02 — Quản lý sản phẩm (CRUD + ảnh + thông số)
**Là** admin, **tôi muốn** tạo/sửa/ẩn sản phẩm kèm ảnh và thông số kỹ thuật, **để** cập nhật hàng bán.

- [ ] `/admin/products`: danh sách sản phẩm (kể cả `is_active = false`) có tìm kiếm theo tên, lọc theo danh mục/trạng thái active, phân trang (ví dụ 20/trang); mỗi dòng có tên, ảnh đại diện, giá, tồn kho, danh mục, trạng thái, thao tác Sửa / Ẩn-Hiện.
- [ ] `/admin/products/new` và `/admin/products/[id]`: form gồm tên, slug (tự sinh từ tên, cho phép sửa; unique), mô tả, danh mục (bắt buộc, chọn từ danh mục có sẵn), thương hiệu (tùy chọn), giá gốc `price`, giá khuyến mãi `sale_price` (tùy chọn), tồn kho `stock`, nổi bật `is_featured`, hiển thị `is_active`, thông số kỹ thuật (nhiều dòng key-value), ảnh (nhiều ảnh, sắp xếp thứ tự, đặt ảnh chính).
- [ ] Có thể giữ sản phẩm thường hoặc đặt tên 1–2 nhóm thuộc tính (màu, switch, bề mặt…). Form tạo các tổ hợp để admin nhập tồn, bật/tắt và chọn ảnh từ bộ ảnh sản phẩm cho từng giá trị hoặc tổ hợp. Mọi tổ hợp dùng chung `price` và `sale_price`.
- [ ] Đổi tên giữ nguyên tổ hợp, ảnh, trạng thái và tồn. Có thể tắt tổ hợp đã có đơn, không được xóa hoặc thay tập giá trị của tổ hợp đó. Chặn chuyển sản phẩm thường sang bán theo biến thể nếu còn đơn thường `pending` hoặc `confirmed`.
- [ ] Nếu sản phẩm hoặc tồn kho đã thay đổi sau khi mở form, từ chối lưu bản cũ và yêu cầu admin tải lại trang để tránh ghi đè dữ liệu mới.
- [ ] Validation server-side theo mục 5.11 (đặc biệt `0 < sale_price < price` khi có `sale_price`); lỗi hiển thị cạnh trường; không cho lưu dữ liệu sai.
- [ ] Upload ảnh lên Supabase Storage (bucket public cho ảnh sản phẩm): chỉ nhận JPEG/PNG/WebP, tối đa 5 MB/ảnh, tối đa 8 ảnh/sản phẩm; hiển thị preview; xóa ảnh khỏi sản phẩm (DB + Storage hoặc đánh dấu không dùng); lỗi upload hiển thị thông báo rõ.
- [ ] Ẩn sản phẩm (`is_active = false`): sản phẩm biến mất khỏi storefront (kể cả `/product/[slug]` → 404) nhưng vẫn còn trong admin; không xóa cứng sản phẩm đã phát sinh đơn (giữ toàn vẹn dữ liệu đơn cũ nhờ snapshot `order_items`).
- [ ] Xóa vĩnh viễn (nếu có) chỉ áp dụng cho sản phẩm chưa từng có trong đơn; nếu đã có đơn → chỉ cho ẩn.
- [ ] Sau khi lưu thành công → quay lại danh sách hoặc trang sửa kèm thông báo thành công.

#### US-A03 — Quản lý danh mục
**Là** admin, **tôi muốn** thêm/sửa/xóa/sắp xếp danh mục, **để** tổ chức cửa hàng.

- [ ] `/admin/categories`: danh sách danh mục có số lượng sản phẩm; tạo/sửa (tên, slug unique, mô tả, ảnh tùy chọn, `sort_order`), xóa.
- [ ] Xóa danh mục còn sản phẩm → bị chặn kèm thông báo (hoặc yêu cầu chuyển sản phẩm sang danh mục khác trước); không để sản phẩm mồ côi.
- [ ] Thứ tự hiển thị trên storefront theo `sort_order` tăng dần (cùng giá trị thì theo tên).
- [ ] Thay đổi có hiệu lực trên storefront ngay sau khi lưu (không cần build lại).

#### US-A04 — Quản lý thương hiệu
**Là** admin, **tôi muốn** thêm/sửa/xóa thương hiệu, **để** gắn thương hiệu cho sản phẩm và lọc theo thương hiệu.

- [ ] `/admin/brands`: danh sách thương hiệu; tạo/sửa (tên, slug unique, logo tùy chọn — có thể dùng chung cơ chế upload ảnh), xóa.
- [ ] Xóa thương hiệu đang được sản phẩm dùng → bị chặn hoặc gỡ liên kết an toàn (sản phẩm chuyển `brand_id = null`) — chọn một hành vi cố định, ghi rõ trong UI; mặc định: chặn xóa nếu còn sản phẩm dùng.
- [ ] Thương hiệu xuất hiện trong bộ lọc `/shop` khi có ít nhất 1 sản phẩm active.

#### US-A05 — Quản lý đơn hàng
**Là** admin, **tôi muốn** xem danh sách/chi tiết đơn và cập nhật trạng thái đơn + thanh toán, **để** xử lý đơn từ lúc đặt tới khi giao xong.

- [ ] `/admin/orders`: danh sách đơn mới nhất trước (phân trang 20/trang), lọc theo `order_status`, `payment_status`, `payment_method`, tìm theo mã đơn hoặc SĐT; mỗi dòng hiển thị mã đơn, ngày, khách, tổng tiền, trạng thái đơn, trạng thái thanh toán, phương thức.
- [ ] `/admin/orders/[id]`: chi tiết đơn gồm thông tin khách (tên, SĐT, email nếu có, địa chỉ, ghi chú), danh sách sản phẩm (snapshot tên/phân loại/giá/SL/thành tiền), tạm tính, phí ship, tổng tiền, phương thức + trạng thái thanh toán, trạng thái đơn, thời gian tạo/cập nhật.
- [ ] Cập nhật trạng thái đơn: chỉ cho phép các chuyển tiếp hợp lệ theo ma trận mục 5.4; nút/option không hợp lệ bị ẩn/disable; server vẫn chặn chuyển trạng thái sai (kể cả gọi action trực tiếp).
- [ ] Khi chuyển sang `cancelled` (từ `pending`/`confirmed`) → hoàn tồn kho đúng số lượng đã trừ, trong cùng thao tác (D-017); chuyển trạng thái thành công có thông báo.
- [ ] Cập nhật trạng thái thanh toán: admin chọn `unpaid` / `paid` / `failed` theo quy tắc mục 5.5 (ví dụ COD → `paid` khi đã giao và thu tiền; chuyển khoản → `paid` sau khi đối soát); UI gợi ý quy trình chuẩn, server chỉ kiểm tra giá trị hợp lệ (không chặn cứng theo `order_status`).
- [ ] Mọi thao tác cập nhật đều kiểm tra quyền admin ở server và ghi `updated_at`; lỗi trả thông báo tiếng Việt, không mất trạng thái hiện tại.
- [ ] Đơn bị hủy vẫn xem được trong admin; không xuất hiện trong doanh thu dashboard.

#### US-A06 — Cài đặt site
**Là** admin, **tôi muốn** sửa thông tin ngân hàng, phí vận chuyển, hotline/email, **để** cập nhật thông tin hiển thị mà không cần deploy (D-019).

- [ ] `/admin/settings`: form sửa các key trong `site_settings`: `site_name`, `hotline`, `contact_email`, `bank_name`, `bank_account_number`, `bank_account_holder` (và `bank_qr_url` tùy chọn), `shipping_fee` (VND ≥ 0), `free_shipping_threshold` (VND ≥ 0).
- [ ] Validation: email đúng định dạng, phí ship/ngưỡng là số nguyên không âm; lưu thành công → thay đổi phản ánh trên footer, trang checkout (phí ship, thông tin chuyển khoản) và trang xác nhận đơn.
- [ ] Chỉ admin truy cập/sửa được; không có secret nào được hiển thị ở đây.

## 5. Quy tắc nghiệp vụ

### 5.1. Giá & khuyến mãi (D-007, D-017)

- Mỗi sản phẩm có `price` (giá gốc, số nguyên VND > 0) và `sale_price` (nullable).
- **Giá bán thực tế** = `sale_price` nếu `sale_price` khác null, ngược lại = `price`.
- `sale_price` hợp lệ khi **0 < sale_price < price**; nếu không thỏa → lỗi validation (không lưu). Không hỗ trợ giảm giá theo % hay mã giảm giá ở MVP.
- Hiển thị: khi có `sale_price` → giá bán nổi bật + giá gốc gạch ngang; khi không có → chỉ giá gốc. Định dạng VND bằng `Intl.NumberFormat("vi-VN")` (ví dụ `1.290.000 ₫`). Không hiển thị số thập phân.
- **Lưu giá tại thời điểm đặt:** `order_items.product_price` = giá bán thực tế tại lúc tạo đơn; `line_total = product_price × quantity`; `subtotal = Σ line_total`. Giá luôn đọc từ DB ở server; bỏ qua mọi giá client gửi lên.
- Sản phẩm đổi giá sau khi đặt không làm thay đổi đơn cũ (nhờ snapshot).
- Lọc `min`/`max` ở `/shop` và sắp xếp theo giá dùng **giá bán thực tế** (`COALESCE(sale_price, price)`).

### 5.2. Tồn kho (D-017)

- Sản phẩm thường dùng `products.stock` do admin nhập. Sản phẩm có biến thể dùng `product_variants.stock` cho từng tổ hợp. `products.stock` là tổng tồn các tổ hợp đang bật, chỉ đọc trên form.
- **Trừ kho** trong giao dịch tạo đơn. Kiểm tra từng lựa chọn, trừ đúng tổ hợp và tổng tồn. Nếu thiếu, sai hoặc bỏ trống biến thể bắt buộc thì từ chối toàn bộ đơn, giữ nguyên kho.
- **Hoàn kho** đúng một lần khi hủy từ `pending` hoặc `confirmed`, trong giao dịch đổi trạng thái. Hoàn về đúng tổ hợp kể cả khi đã tắt. Tổng tồn chỉ tăng cho sản phẩm thường hoặc tổ hợp đang bật.
- **Hết hàng (`stock = 0`):** sản phẩm active vẫn hiển thị với nhãn "Hết hàng"; ẩn/vô hiệu hóa nút thêm giỏ ở product detail và chặn thêm vào giỏ ở client; server kiểm tra lại khi checkout. Không hỗ trợ đặt trước/backorder.
- Giỏ hàng có thể chứa sản phẩm vừa hết hàng/đã ẩn (do thay đổi từ tab khác/admin): tại giỏ/checkout sản phẩm được đánh dấu rõ và **không tính vào tạm tính**, không gửi lên khi checkout; nếu request vẫn chứa dòng không hợp lệ (hết hàng, đã ẩn, không tồn tại, vượt tồn kho) → server từ chối toàn bộ đơn kèm thông báo yêu cầu xóa/giảm sản phẩm đó.
- Không có lịch sử nhập/xuất kho ở MVP.

### 5.3. Phí vận chuyển & tổng tiền (D-011, D-019)

- Cấu hình trong `site_settings`: `shipping_fee` (mặc định 30.000 ₫) và `free_shipping_threshold` (mặc định 500.000 ₫).
- Công thức: nếu `subtotal >= free_shipping_threshold` (và ngưỡng > 0) → `shipping_fee = 0`; ngược lại `shipping_fee = shipping_fee` cấu hình. `total = subtotal + shipping_fee`.
- Phí vận chuyển tính trên `subtotal` (tiền hàng), không tính trên `total`.
- Server tự tính lại khi tạo đơn và lưu snapshot `orders.shipping_fee`, `orders.total`; giá trị thiếu/không đọc được từ `site_settings` → fallback hằng số mặc định an toàn trong code (30.000 ₫ / 500.000 ₫).
- Storefront (giỏ hàng/checkout) hiển thị phí dự kiến theo cùng công thức và ghi chú "Miễn phí vận chuyển cho đơn từ 500.000 ₫" (lấy theo cấu hình thực tế).

### 5.4. Trạng thái đơn hàng & ma trận chuyển trạng thái (D-012)

Giá trị chính thức (lưu tiếng Anh trong DB, hiển thị tiếng Việt):

| Giá trị DB | Hiển thị | Ý nghĩa |
|---|---|---|
| `pending` | Chờ xác nhận | Đơn vừa tạo |
| `confirmed` | Đã xác nhận | Shop đã xác nhận và chuẩn bị hàng |
| `shipping` | Đang giao | Đã giao cho đơn vị vận chuyển |
| `delivered` | Đã giao | Giao thành công |
| `cancelled` | Đã hủy | Hủy đơn |

**Ma trận chuyển trạng thái hợp lệ** (trạng thái hiện tại → trạng thái được phép):

| Từ | Được chuyển sang |
|---|---|
| `pending` | `confirmed`, `cancelled` |
| `confirmed` | `shipping`, `cancelled` |
| `shipping` | `delivered` |
| `delivered` | — (trạng thái cuối) |
| `cancelled` | — (trạng thái cuối) |

- Mọi chuyển tiếp khác bị từ chối ở server (kể cả không thay đổi trạng thái hiện tại).
- Chuyển sang `cancelled` từ `pending`/`confirmed` → hoàn kho (mục 5.2). Từ `shipping` không cho hủy trên hệ thống (xử lý ngoài hệ thống nếu phát sinh).
- Khách không tự hủy đơn trên storefront ở MVP (liên hệ shop/hotline nếu cần).

### 5.5. Trạng thái thanh toán & quy tắc cập nhật (D-003, D-013)

| Giá trị DB | Hiển thị |
|---|---|
| `unpaid` | Chưa thanh toán |
| `paid` | Đã thanh toán |
| `failed` | Thất bại |

| Phương thức (`payment_method`) | Hiển thị | Trạng thái ban đầu khi tạo đơn | Cách chuyển sang `paid` |
|---|---|---|---|
| `cod` | Thanh toán khi nhận hàng (COD) | `unpaid` | Admin đánh dấu `paid` khi đơn `delivered` (thu tiền thành công); không tự động |
| `bank_transfer` | Chuyển khoản ngân hàng | `unpaid` | Admin đối soát và đánh dấu `paid`; nếu không nhận được tiền có thể đánh dấu `failed` |
| `mock_online` | Thanh toán online (mô phỏng) | `paid` nếu mô phỏng thành công | Mô phỏng thất bại → không tạo đơn, báo lỗi, giữ giỏ hàng |

- Admin được cập nhật `payment_status` sang bất kỳ giá trị nào trong 3 giá trị (có xác nhận/thông báo); không có ràng buộc chéo bắt buộc giữa `order_status` và `payment_status` ở mức chặn cứng, nhưng UI gợi ý quy trình chuẩn ở trên.
- Hủy đơn đã `paid` (ví dụ chuyển khoản xong mới hủy): **không tự động hoàn tiền** — xử lý thủ công ngoài hệ thống; `payment_status` giữ nguyên hoặc admin tự đổi, không có trạng thái `refunded` ở MVP.
- Mọi thay đổi `payment_status` chỉ admin thực hiện và phải qua kiểm tra quyền ở server.

### 5.6. Mã đơn hàng (D-014)

- Định dạng: `AB-YYYYMMDD-XXXX` (ví dụ `AB-20261222-7K9Q`).
  - `AB`: tiền tố cố định của aimbot.
  - `YYYYMMDD`: ngày đặt theo múi giờ `Asia/Ho_Chi_Minh`.
  - `XXXX`: 4 ký tự ngẫu nhiên in hoa từ bảng `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` (bỏ `0`, `O`, `1`, `I` để tránh nhầm khi đọc/nghe).
- Sinh ở server khi tạo đơn; `order_code` có ràng buộc `UNIQUE`; nếu trùng thì sinh lại (tối đa 5 lần), hết lượt → trả lỗi chung và không tạo đơn.
- Regex kiểm tra khi tra cứu/nhập tay: `^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$` (sau khi trim + uppercase; chấp nhận cả chữ thường khi người dùng nhập).
- Mã đơn không chứa thông tin cá nhân và không tuần tự.

### 5.7. Tra cứu đơn guest (D-015)

- Điều kiện tra cứu: **mã đơn + số điện thoại** (chuẩn hóa SĐT về dạng `0xxxxxxxxx`: bỏ khoảng trắng/dấu gạch/dấu chấm, `+84` → `0`; mã đơn trim + uppercase).
- So khớp chính xác cả hai; sai một trong hai → cùng thông báo "Không tìm thấy đơn hàng khớp thông tin".
- Dữ liệu trả về: mã đơn, `order_status`, `payment_method`, `payment_status`, sản phẩm (tên, đơn giá, SL, thành tiền), `subtotal`, `shipping_fee`, `total`, `created_at`, họ tên người nhận, địa chỉ giao hàng, SĐT/email đã che một phần.
- Không trả về: `user_id`, `id` nội bộ không cần thiết, ghi chú nội bộ, lịch sử cập nhật, thông tin user khác.
- Truy vấn thực hiện ở server (service role); không thêm RLS policy đọc ẩn danh cho `orders`.
- Giới hạn MVP: không có rate-limiting chuyên dụng ở tầng app (dựa vào độ khó đoán của mã + SĐT); ghi nhận làm cải tiến sau.

### 5.8. Đăng ký/đăng nhập & admin đầu tiên (D-016)

- Đăng ký công khai luôn tạo `profiles.role = 'customer'` (trigger DB khi có user mới trong `auth.users`); không có UI/route đăng ký admin.
- Đăng nhập bằng email + mật khẩu (Supabase Auth); sau đăng nhập, server đọc `profiles.role` để phân quyền.
- **Tạo admin đầu tiên:** (1) đăng ký tài khoản thường qua `/register` hoặc tạo user trong Supabase Dashboard → Auth → Users; (2) lấy `auth.users.id`; (3) chạy trong Supabase SQL Editor:
  `update public.profiles set role = 'admin' where id = '<auth-user-id>';`
  `supabase/seed.sql` kèm ví dụ dạng comment; `docs/DEPLOYMENT.md` ghi từng bước. Admin kế tiếp làm tương tự qua SQL.
- Không cho client tự cập nhật `profiles.role` (RLS chỉ cho user sửa `full_name`, `phone` của mình).
- Session được refresh bằng `@supabase/ssr` (chi tiết cơ chế ở `ARCHITECTURE.md`); logout xóa session cookie.

### 5.9. Tìm kiếm (D-018)

- `/shop?q=...`: tìm trên `products.name` bằng `ILIKE '%q%'` (escape `%`, `_`, `\`), chỉ sản phẩm active, `q` trim và tối đa 100 ký tự; rỗng → bỏ điều kiện tìm kiếm.
- Không phân biệt hoa/thường; **có phân biệt dấu tiếng Việt** (không dùng `unaccent`/full-text ở MVP). Giới hạn đã biết và chấp nhận vì tên sản phẩm/thương hiệu giữ tiếng Anh.
- Không tìm theo mô tả/thông số/thương hiệu ở MVP; lọc theo danh mục/thương hiệu dùng tham số riêng.

### 5.10. `site_settings` (D-019, D-011)

- Lưu trong bảng `site_settings` (key-value, `value jsonb`), seed mặc định trong `supabase/seed.sql`:
  `site_name`, `hotline`, `contact_email`, `bank_name`, `bank_account_number`, `bank_account_holder`, `bank_qr_url` (tùy chọn), `shipping_fee` (mặc định `30000`), `free_shipping_threshold` (mặc định `500000`).
- Đọc qua server query (có fallback hằng số mặc định trong code nếu thiếu key/hỏng dữ liệu); admin sửa ở `/admin/settings` (US-A06); ghi chỉ admin.
- Env chỉ chứa cấu hình hạ tầng/secret (Supabase URL/keys, `NEXT_PUBLIC_SITE_URL`); **không** đưa phí ship/thông tin ngân hàng/hotline vào env.

### 5.11. Quy tắc validation (Zod, dùng chung client + server; server là nơi quyết định)

| Trường | Quy tắc |
|---|---|
| Họ tên (`full_name`, `customer_name`) | Trim; bắt buộc; 2–80 ký tự; cho phép chữ cái (kể cả có dấu), khoảng trắng, `'`, `-`, `.`; không chỉ toàn khoảng trắng; không chứa ký tự điều khiển |
| Số điện thoại VN (`phone`) | Trim, bỏ khoảng trắng/dấu `-`/`.`; chấp nhận `0xxxxxxxxx` hoặc `+84xxxxxxxxx` → chuẩn hóa về `0xxxxxxxxx` (10 số); regex `^0[35789]\d{8}$`; bắt buộc khi checkout; tùy chọn khi cập nhật tài khoản (không có ở form đăng ký) |
| Email | Optional khi checkout; bắt buộc khi đăng ký/đăng nhập; đúng định dạng email, tối đa 254 ký tự, trim + lowercase |
| Mật khẩu | Bắt buộc khi đăng ký; 8–72 ký tự; xác nhận mật khẩu phải khớp; không cắt khoảng trắng |
| Địa chỉ giao hàng (`shipping_address`) | Trim; bắt buộc; 5–200 ký tự (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành) |
| Ghi chú đơn (`note`) | Optional; tối đa 500 ký tự |
| Số lượng (giỏ/đơn) | Số nguyên 1–99 sau khi gộp theo sản phẩm và biến thể, tối đa bằng tồn hiện tại của lựa chọn đó |
| Mã đơn (tra cứu) | Trim + uppercase; regex `^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$` |
| Ô tìm kiếm `q` | Optional; trim; tối đa 100 ký tự |
| Filter giá `min`, `max` | Optional; số nguyên VND ≥ 0; nếu cả hai có thì `min ≤ max` (nếu ngược → bỏ lọc/ báo lỗi thân thiện) |
| Phân trang `page` | Số nguyên ≥ 1; vượt quá tổng số trang → hiển thị trang rỗng/trang cuối an toàn |
| Sản phẩm — tên | Trim; bắt buộc; 2–120 ký tự |
| Sản phẩm — slug | Trim, lowercase; `^[a-z0-9]+(?:-[a-z0-9]+)*$`; 2–120 ký tự; unique (báo lỗi nếu trùng) |
| Sản phẩm — mô tả | Optional; tối đa 5.000 ký tự |
| Sản phẩm — `price` | Bắt buộc; số nguyên 1–999.999.999 (VND) |
| Sản phẩm — `sale_price` | Optional/null; nếu có: số nguyên và `0 < sale_price < price` |
| Sản phẩm — tồn kho | Số nguyên 0–99.999 khi nhập, áp dụng cho tồn sản phẩm thường, từng tổ hợp và tổng tồn đang bán |
| Nhóm và giá trị | 1–10 giá trị mỗi nhóm, tối đa 100 tổ hợp. Tên sau khi bỏ khoảng trắng hai đầu dài 1–50 ký tự. Tên nhóm và tên giá trị trong cùng nhóm không trùng, kể cả khác hoa thường |
| Sản phẩm — `specs` | Object key-value chuỗi; tối đa 30 dòng; key 1–60 ký tự (không trùng); value tối đa 300 ký tự |
| Sản phẩm — ảnh | Tối đa 8 ảnh/sản phẩm; file JPEG/PNG/WebP; ≤ 5 MB/ảnh; `alt` tối đa 150 ký tự |
| Danh mục / thương hiệu — tên | Trim; bắt buộc; 2–60 ký tự; slug cùng quy tắc slug sản phẩm, unique theo bảng |
| Danh mục — `sort_order` | Số nguyên ≥ 0 (mặc định 0) |
| Cài đặt — phí ship/ngưỡng | Số nguyên ≥ 0 (VND); phí ship ≤ 10.000.000, ngưỡng miễn phí ≤ 1.000.000.000 (chặn trên kỹ thuật); ngưỡng 0 = tắt miễn phí vận chuyển |
| Cài đặt — email liên hệ | Đúng định dạng email (nếu có) |

Quy ước chung: mọi form validate bằng Zod ở client để phản hồi nhanh **và bắt buộc validate lại ở server**; thông báo lỗi tiếng Việt, gắn với từng trường; không tin bất kỳ giá trị giá/phí/tổng/trạng thái nào do client gửi.

## 6. Luồng người dùng chính

### 6.1. Mua hàng (khách hoặc customer)

1. Trang chủ → chọn danh mục/sản phẩm nổi bật hoặc vào `/shop` lọc/tìm/sắp xếp.
2. Mở `/product/[slug]` → xem ảnh/thông số → chọn biến thể (nếu có) và số lượng → thêm vào giỏ.
3. `/cart` → kiểm tra, sửa số lượng/xóa → "Tiến hành thanh toán".
4. `/checkout` → nhập thông tin giao hàng → chọn COD / chuyển khoản / mock online → đặt hàng.
   - Mock online thất bại → báo lỗi, giữ giỏ, thử lại.
5. Thành công → trang xác nhận kèm mã đơn (và thông tin chuyển khoản nếu chọn chuyển khoản).
6. Có thể tra cứu lại ở `/track-order` bằng mã đơn + SĐT; hoặc xem trong `/account/orders` nếu đã đăng nhập.

### 6.2. Quản trị (admin)

1. Đăng nhập bằng tài khoản có `role = 'admin'` → vào `/admin`.
2. Tạo danh mục, thương hiệu → tạo sản phẩm kèm ảnh, thông số, giá, tồn kho.
3. Theo dõi đơn mới → `confirmed` → `shipping` → `delivered`; hủy khi còn `pending`/`confirmed`.
4. Cập nhật trạng thái thanh toán: xác nhận chuyển khoản → `paid`; COD → `paid` khi đã giao; đơn mock online đã `paid` từ lúc tạo.
5. Cập nhật `site_settings` khi cần đổi phí ship/thông tin ngân hàng/hotline.

## 7. Yêu cầu phi chức năng

- **Responsive:** mobile-first (375px trở lên), đẹp và dùng được trên mobile / tablet / desktop; không tràn ngang; menu mobile hoạt động; form/bảng admin dùng được trên tablet.
- **Accessibility:** semantic HTML (`header/nav/main/footer`, heading đúng cấp), label cho mọi input, `aria-*` cho trạng thái lỗi/loading, focus-visible rõ, contrast đủ trên palette tối/sáng, alt text cho ảnh, thao tác bàn phím được với menu/dialog/form.
- **Font tiếng Việt (D-006):** Cormorant Garamond (display) + Be Vietnam Pro (body) + JetBrains Mono (specs) qua `next/font/google`, `subsets: ["latin", "vietnamese"]`, `display: "swap"`, `<html lang="vi">`; không fallback/nhảy font; kiểm tra dấu tiếng Việt đầy đủ (Đ, ệ, ợ, ữ, ắ, ỹ, ẩ, ộ, ư, ơ…) ở heading, nút, placeholder, bảng mono.
- **Khung ảnh sản phẩm** vuông 1:1 ở cả cửa hàng và admin, gồm thẻ sản phẩm, menu, thư viện ảnh, giỏ, checkout, ảnh chờ và khung tải. Giữ tỉ lệ riêng của banner và ảnh bài viết.
- **Hiệu năng:** ảnh qua `next/image` (kích thước/quality hợp lý, `sizes`), ưu tiên Server Components, hạn chế client JS; trang chủ/shop/product tải nhanh trên mạng thường; không N+1 query rõ rệt ở danh sách.
- **SEO:** metadata cho mọi trang chính (title template, description, Open Graph cơ bản, canonical, `lang="vi"`), `generateMetadata` cho sản phẩm; `robots.txt`/`sitemap` cơ bản (sitemap tùy chọn) và noindex cho `/admin`, `/account`, `/checkout`, `/cart`.
- **Bảo mật:** validate Zod ở server; kiểm tra role admin/ownership ở server cho mọi action/query; RLS cho Supabase; service role key chỉ server-side, không log; không commit `.env*`; không lộ stack trace/chi tiết DB ra UI; giá/tồn kho/trạng thái luôn tính lại ở server.
- **Chất lượng code:** TypeScript strict (không `any` khi tránh được), ESLint sạch, `npm run lint` / `npm run typecheck` / `npm run build` PASS; unit test cho validators/tính tiền/chuyển trạng thái/mã đơn; E2E smoke test luồng mua COD + luồng admin khi có Playwright.

## 8. Tiêu chí thành công của MVP

- [ ] Một khách hoàn tất luồng xem → giỏ → checkout COD thành công; đơn có mã `AB-YYYYMMDD-XXXX`, xuất hiện trong `/admin/orders`, tra cứu được ở `/track-order` bằng mã đơn + SĐT; tồn kho giảm đúng số lượng.
- [ ] Chuyển khoản hiển thị đúng thông tin ngân hàng; mock online thành công tạo đơn `paid`, thất bại không tạo đơn.
- [ ] Admin đăng nhập được, tạo sản phẩm có ảnh + thông số, ẩn/hiện sản phẩm, cập nhật trạng thái đơn theo đúng ma trận; hủy đơn hoàn kho.
- [ ] Khách đăng ký/đăng nhập, thấy đơn của mình trong `/account/orders`, không thấy đơn người khác; khách thường không truy cập được `/admin`.
- [ ] Giao diện đạt định hướng editorial, hiển thị đúng tiếng Việt có dấu trên mobile (375px) và desktop.
- [ ] `npm run lint`, `npm run typecheck`, `npm run build` PASS; unit test logic quan trọng PASS; E2E smoke PASS (khi có Playwright).
- [ ] Deploy được lên Vercel với biến môi trường và bước tạo admin được tài liệu hóa (`docs/DEPLOYMENT.md`).

## 9. Quyết định đã chốt (thay cho mục "Câu hỏi mở" bản 0.1)

| Chủ đề | Quyết định | Mã |
|---|---|---|
| Checkout | Cho phép guest checkout; tài khoản khách hàng tùy chọn | D-010 |
| Phí vận chuyển | Cố định (mặc định 30.000 ₫), miễn phí khi subtotal ≥ ngưỡng (mặc định 500.000 ₫), cấu hình trong `site_settings` | D-011 |
| Trạng thái đơn | `pending` → `confirmed` → `shipping` → `delivered`; nhánh `cancelled`; ma trận chuyển trạng thái chặt ở server | D-012 |
| Trạng thái thanh toán | `unpaid` \| `paid` \| `failed`; COD/bank transfer admin xác nhận; mock online thành công → `paid`, thất bại → không tạo đơn | D-013 |
| Mã đơn | `AB-YYYYMMDD-XXXX` (ngày giờ VN, 4 ký tự random không nhầm lẫn), unique + retry | D-014 |
| Tra cứu đơn guest | Mã đơn + SĐT; trả thông tin tối thiểu, che SĐT/email; cùng thông báo lỗi chung | D-015 |
| Admin đầu tiên | Đăng ký thường rồi chạy SQL `update profiles set role='admin' ...` trên Supabase | D-016 |
| Tồn kho | Trừ ngay khi tạo đơn (transaction, chặn vượt tồn kho); hoàn khi hủy từ `pending`/`confirmed` | D-017 |
| Hết hàng | Vẫn hiển thị, nhãn "Hết hàng", không cho thêm giỏ/đặt; không backorder | D-017 |
| Tìm kiếm | `ILIKE` theo tên sản phẩm; không hỗ trợ không dấu tiếng Việt ở MVP | D-018 |
| `site_settings` | Lưu DB (key-value jsonb), admin sửa ở `/admin/settings`; env chỉ cho hạ tầng/secret | D-019 |

## 10. Câu hỏi cần user chốt

*(Không có câu hỏi mở — MVP đã chốt; Phase 7 đã chốt theo D-033/D-034.)*

## 11. Phase 7 — Làm mới trang chủ + storefront shell + voucher (2026-12-25, D-033/D-034)

> Yêu cầu user: làm mới trang chủ + header/footer theo tinh thần ảnh tham khảo ATK (bố cục/tương tác, không sao chép nhận diện), quản lý nội dung trong `/admin`; thêm voucher giảm % tại checkout. Chi tiết kỹ thuật (schema, contract, page map) ở `docs/ARCHITECTURE.md` §3.11–3.17, §5.8–5.9, §6.5–6.7, §7.5–7.6.

### 11.1. Nội dung trang chủ (admin quản lý)

| User story | AC |
|---|---|
| US-P7-1 Banner | Admin tạo/sửa/ẩn banner (ảnh, tiêu đề, phụ đề, link sản phẩm/URL nội bộ/URL ngoài an toàn, lịch `starts_at`/`ends_at`, thứ tự). Trang chủ hiển thị hero auto-rotate ~6s, pause khi hover/focus, dots + arrow, mobile swipe + peek; không banner → hero tĩnh. |
| US-P7-2 Sản phẩm nổi bật | Admin tạo nhóm nổi bật (tên, thứ tự, bật/tắt) chọn tối đa 12 sản phẩm + thứ tự. Trang chủ hiển thị tabs nhóm (tối đa 4), chuyển tab có animation theo chiều; chưa có nhóm → fallback sản phẩm `is_featured`. |
| US-P7-3 Editorial | Admin viết bài (slug, tiêu đề, tóm tắt, body Markdown tối giản, ảnh cover, draft/published + `published_at`). Trang chủ hiển thị strip 3 bài mới nhất; draft không lộ ở storefront. |
| US-P7-4 Header promo + footer | Admin cấu hình `promo_nav_text`/`promo_nav_href` trong site settings → thanh ưu đãi trên header; header có dropdown theo danh mục; footer dùng `site_settings` + link nội bộ cố định. |

### 11.2. Voucher giảm theo phần trăm (D-034 — Accepted 2026-12-26)

| User story | AC |
|---|---|
| US-P7-5 Dùng voucher | Guest/customer nhập mã ở checkout → preview hiển thị dòng giảm giá; tổng = subtotal − discount + phí ship (giảm trên subtotal, trước phí ship, không giảm phí ship). Lỗi `VOUCHER_*` hiển thị tiếng Việt cạnh input. |
| US-P7-6 Rule voucher | `discount_percent` 1..100; điều kiện: active, trong window, `min_subtotal`, `usage_limit` tổng (guest chỉ chịu global limit), mỗi tài khoản tối đa 1 lần/voucher; 1 đơn — 1 voucher; snapshot voucher + `discount_amount` vào đơn; hủy đơn không hoàn lượt. |
| US-P7-7 Quản trị voucher | Admin CRUD voucher tại `/admin/vouchers`: tạo/sửa (khóa trường tài chính khi đã có lượt dùng — chỉ bật/tắt, sửa thời hạn, tăng `usage_limit`), bật/tắt nhanh; đã có lượt dùng → disable-only (`VOUCHER_IN_USE`). |

**Không có câu hỏi blocking.** Mọi câu hỏi mở ở bản 0.1 đã được chốt bằng phương án đơn giản nhất đáp ứng MVP (D-010 → D-019).

Các tham số có thể đổi mà không ảnh hưởng thiết kế (admin chỉnh trong `/admin/settings`, không cần chốt trước khi code):
- Phí vận chuyển mặc định 30.000 ₫ và ngưỡng miễn phí 500.000 ₫ (D-011).
- Thông tin ngân hàng, hotline, email liên hệ (D-019).

Ghi chú cho boss: nếu user muốn khác các mặc định trên (ví dụ phí ship khác, có/không cần tìm kiếm không dấu), chỉ cần cập nhật `docs/DECISIONS.md` và seed `site_settings`, không cần sửa PRD.
