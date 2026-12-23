-- ============================================================================
-- aimbot — Dữ liệu mẫu cho development/demo (Task T-204)
-- Chạy sau hai migration trong supabase/migrations/.
-- An toàn khi chạy lại: chỉ upsert các key/slug được seed, không xóa dữ liệu.
-- Không seed ảnh; có thể tải ảnh lên qua trang admin sau khi tạo admin.
-- ============================================================================

begin;

-- Cài đặt vận hành mẫu. bank_qr_url để null tới khi shop cấu hình QR thật.
insert into public.site_settings (key, value)
values
  ('site_name', to_jsonb('aimbot'::text)),
  ('hotline', to_jsonb('0900 000 000'::text)),
  ('contact_email', to_jsonb('hello@example.com'::text)),
  ('bank_name', to_jsonb('Demo Bank'::text)),
  ('bank_account_number', to_jsonb('0000000000'::text)),
  ('bank_account_holder', to_jsonb('AIMBOT DEMO'::text)),
  ('bank_qr_url', 'null'::jsonb),
  ('shipping_fee', to_jsonb(30000)),
  ('free_shipping_threshold', to_jsonb(500000))
on conflict (key) do update
set value = excluded.value;

-- Danh mục mẫu (slug ổn định để sản phẩm có thể liên kết khi seed lại).
insert into public.categories (name, slug, description, sort_order)
values
  ('Mouse', 'mouse', 'Chuột gaming và chuột không dây hiệu năng cao.', 10),
  ('Keyboard', 'keyboard', 'Bàn phím gaming và bàn phím cơ.', 20),
  ('Headset', 'headset', 'Tai nghe gaming và tai nghe không dây.', 30),
  ('Mousepad', 'mousepad', 'Lót chuột gaming với nhiều kích thước bề mặt.', 40),
  ('Accessories', 'accessories', 'Phụ kiện bổ trợ cho góc máy gaming.', 50)
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order;

-- Thương hiệu mẫu. Các đường dẫn logo để trống cho tới khi admin tải logo lên.
insert into public.brands (name, slug)
values
  ('Logitech G', 'logitech-g'),
  ('Razer', 'razer'),
  ('SteelSeries', 'steelseries'),
  ('Keychron', 'keychron'),
  ('HyperX', 'hyperx')
on conflict (slug) do update
set name = excluded.name;

-- Sản phẩm demo; specs là object JSONB có các giá trị chuỗi.
-- Ảnh không được seed (product_images rỗng); admin có thể tải ảnh lên sau.
with seed_products (
  name,
  slug,
  description,
  category_slug,
  brand_slug,
  price,
  sale_price,
  stock,
  specs,
  is_featured,
  is_active
) as (
  values
    (
      'Logitech G Pro X Superlight 2',
      'logitech-g-pro-x-superlight-2',
      'Chuột không dây siêu nhẹ dành cho thi đấu và sử dụng hằng ngày.',
      'mouse', 'logitech-g', 3790000, null, 18,
      jsonb_build_object('Trọng lượng', '60 g', 'Kết nối', 'LIGHTSPEED 2.4 GHz', 'DPI', '100–32000'),
      true, true
    ),
    (
      'Razer Viper V3 Pro',
      'razer-viper-v3-pro',
      'Chuột gaming không dây với thiết kế đối xứng và cảm biến độ phân giải cao.',
      'mouse', 'razer', 4290000, 3990000, 12,
      jsonb_build_object('Trọng lượng', '54 g', 'Kết nối', 'HyperSpeed Wireless', 'DPI', '35K'),
      true, true
    ),
    (
      'SteelSeries Aerox 3 Wireless',
      'steelseries-aerox-3-wireless',
      'Chuột không dây nhẹ với vỏ thoáng khí và khả năng chống nước.',
      'mouse', 'steelseries', 2490000, null, 9,
      jsonb_build_object('Trọng lượng', '68 g', 'Kết nối', '2.4 GHz / Bluetooth', 'DPI', '18000'),
      false, true
    ),
    (
      'Keychron Q1 Pro',
      'keychron-q1-pro',
      'Bàn phím cơ không dây layout 75%, vỏ nhôm và hỗ trợ hot-swap.',
      'keyboard', 'keychron', 4990000, null, 7,
      jsonb_build_object('Layout', '75%', 'Kết nối', 'Bluetooth / USB-C', 'Switch', 'Hot-swappable mechanical'),
      true, true
    ),
    (
      'Logitech G Pro X TKL Lightspeed',
      'logitech-g-pro-x-tkl-lightspeed',
      'Bàn phím không dây tenkeyless tối ưu cho không gian thi đấu.',
      'keyboard', 'logitech-g', 4490000, null, 5,
      jsonb_build_object('Layout', 'Tenkeyless', 'Kết nối', 'LIGHTSPEED / Bluetooth / USB-C', 'Pin', 'Tối đa 50 giờ'),
      false, true
    ),
    (
      'Razer BlackWidow V4 75%',
      'razer-blackwidow-v4-75',
      'Bàn phím cơ 75% có thể tùy chỉnh với cấu trúc gasket mount.',
      'keyboard', 'razer', 5290000, null, 0,
      jsonb_build_object('Layout', '75%', 'Kết nối', 'USB-C', 'Switch', 'Razer Mechanical, hot-swappable'),
      false, true
    ),
    (
      'HyperX Cloud III Wireless',
      'hyperx-cloud-iii-wireless',
      'Tai nghe gaming không dây thoải mái với thời lượng pin dài.',
      'headset', 'hyperx', 3290000, null, 11,
      jsonb_build_object('Kết nối', '2.4 GHz wireless', 'Thời lượng pin', 'Tối đa 120 giờ', 'Âm thanh', 'DTS Headphone:X'),
      true, true
    ),
    (
      'SteelSeries Arctis Nova 7',
      'steelseries-arctis-nova-7',
      'Tai nghe gaming không dây hỗ trợ kết nối đồng thời nhiều thiết bị.',
      'headset', 'steelseries', 4590000, null, 6,
      jsonb_build_object('Kết nối', '2.4 GHz / Bluetooth', 'Micro', 'Khử ồn AI', 'Thời lượng pin', 'Tối đa 38 giờ'),
      false, true
    ),
    (
      'Logitech G840 XL',
      'logitech-g840-xl',
      'Lót chuột bề mặt vải kích thước lớn cho bàn phím và chuột.',
      'mousepad', 'logitech-g', 990000, null, 20,
      jsonb_build_object('Kích thước', '900 × 400 mm', 'Bề mặt', 'Vải', 'Đế', 'Cao su chống trượt'),
      false, true
    ),
    (
      'Razer Gigantus V2 Large',
      'razer-gigantus-v2-large',
      'Lót chuột mềm với bề mặt vải dệt vi mô cho chuyển động ổn định.',
      'mousepad', 'razer', 590000, null, 14,
      jsonb_build_object('Kích thước', '450 × 400 mm', 'Bề mặt', 'Vải dệt vi mô', 'Đế', 'Cao su chống trượt'),
      false, true
    ),
    (
      'Keychron Coiled USB-C Cable',
      'keychron-coiled-usb-c-cable',
      'Cáp USB-C cuộn lò xo để hoàn thiện góc máy và kết nối bàn phím.',
      'accessories', 'keychron', 690000, null, 25,
      jsonb_build_object('Kết nối', 'USB-C', 'Chiều dài', 'Khoảng 1.5 m', 'Tương thích', 'Bàn phím USB-C'),
      false, true
    ),
    (
      'HyperX Wrist Rest Compact',
      'hyperx-wrist-rest-compact',
      'Kê tay nhỏ gọn với lớp đệm mềm cho bàn phím compact.',
      'accessories', 'hyperx', 490000, null, 16,
      jsonb_build_object('Tương thích', 'Bàn phím compact', 'Bề mặt', 'Vải dệt', 'Đệm', 'Mút memory foam'),
      false, true
    )
)
insert into public.products (
  name,
  slug,
  description,
  category_id,
  brand_id,
  price,
  sale_price,
  stock,
  specs,
  is_featured,
  is_active
)
select
  seed_products.name,
  seed_products.slug,
  seed_products.description,
  categories.id,
  brands.id,
  seed_products.price,
  seed_products.sale_price,
  seed_products.stock,
  seed_products.specs,
  seed_products.is_featured,
  seed_products.is_active
from seed_products
join public.categories on categories.slug = seed_products.category_slug
left join public.brands on brands.slug = seed_products.brand_slug
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  category_id = excluded.category_id,
  brand_id = excluded.brand_id,
  price = excluded.price,
  sale_price = excluded.sale_price,
  stock = excluded.stock,
  specs = excluded.specs,
  is_featured = excluded.is_featured,
  is_active = excluded.is_active;

-- Tạo admin đầu tiên sau khi đăng ký user qua /register hoặc Supabase Auth:
-- 1) Thay <auth-user-id> bằng UUID của user trong Authentication → Users.
-- 2) Chạy thủ công trong Supabase SQL Editor (không nâng quyền qua client):
-- update public.profiles set role = 'admin' where id = '<auth-user-id>';

commit;
