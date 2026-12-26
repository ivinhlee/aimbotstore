import type { E2EServiceClient } from "./env";

/**
 * Marker nhận diện dữ liệu test T-501. Cleanup chỉ đụng tới đơn có email/tên
 * bắt đầu bằng các prefix này — không bao giờ xóa dữ liệu seed hay đơn khác.
 * Mỗi spec dùng marker riêng để chạy song song an toàn.
 */
export type OrderMarker = {
  emailPrefix: string;
  namePrefix: string;
};

export const COD_MARKER: OrderMarker = {
  emailPrefix: "t501-cod-",
  namePrefix: "Khach Thu Nghiem COD",
};

export const MOCK_MARKER: OrderMarker = {
  emailPrefix: "t501-mock-",
  namePrefix: "Khach Thu Nghiem MOCK",
};

/** Sản phẩm seed (supabase/seed.sql) dùng cho từng spec. */
export const COD_PRODUCT_SLUG = "logitech-g-pro-x-superlight-2";
export const COD_PRODUCT_NAME = "Logitech G Pro X Superlight 2";
export const MOCK_PRODUCT_SLUG = "razer-viper-v3-pro";
export const MOCK_PRODUCT_NAME = "Razer Viper V3 Pro";

/** Số điện thoại hợp lệ theo phoneSchema (^0[35789]\d{8}$). */
export const COD_PHONE = "0912345678";
export const MOCK_PHONE = "0987654321";
/** SĐT hợp lệ nhưng cố ý không khớp đơn — dùng cho kịch bản tra cứu sai SĐT. */
export const WRONG_PHONE = "0999999999";

export type TestCustomer = {
  customerName: string;
  phone: string;
  email: string;
  shippingAddress: string;
  note: string;
};

/**
 * Tạo thông tin khách test hợp lệ với validator:
 * - fullNameSchema chỉ cho chữ cái/dấu/space/.'- (không có chữ số);
 * - email dùng đuôi @example.test + prefix test để cleanup;
 * - phone đúng định dạng VN.
 */
export function buildTestCustomer(kind: "cod" | "mock", id: string): TestCustomer {
  if (kind === "cod") {
    return {
      customerName: "Khach Thu Nghiem COD",
      phone: COD_PHONE,
      email: `t501-cod-${id}@example.test`,
      shippingAddress: `T501 COD ${id}, 123 Duong Kiem Thu, Quan 1, TP.HCM`,
      note: `T501 COD note ${id}`,
    };
  }

  return {
    customerName: "Khach Thu Nghiem MOCK",
    phone: MOCK_PHONE,
    email: `t501-mock-${id}@example.test`,
    shippingAddress: `T501 MOCK ${id}, 456 Duong Kiem Thu, Quan 3, TP.HCM`,
    note: `T501 MOCK note ${id}`,
  };
}

function assertNoError(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

export type SeedProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  stock: number;
};

export async function getSeedProductBySlug(
  service: E2EServiceClient,
  slug: string,
): Promise<SeedProduct> {
  const { data, error } = await service
    .from("products")
    .select("id, name, slug, price, sale_price, stock")
    .eq("slug", slug)
    .maybeSingle();
  assertNoError(error, `Đọc sản phẩm seed "${slug}"`);

  if (!data) {
    throw new Error(
      `Không tìm thấy sản phẩm seed "${slug}" trên Supabase test project — kiểm tra đã push supabase/seed.sql chưa.`,
    );
  }

  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    price: data.price,
    salePrice: data.sale_price,
    stock: data.stock,
  };
}

export type OrderItemRecord = {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  lineTotal: number;
};

export type OrderRecord = {
  id: string;
  orderCode: string;
  userId: string | null;
  customerName: string;
  phone: string;
  email: string | null;
  shippingAddress: string;
  note: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  discountAmount: number;
  voucherCode: string | null;
  voucherDiscountPercent: number | null;
  shippingFee: number;
  total: number;
  items: OrderItemRecord[];
};

const ORDER_COLUMNS =
  "id, order_code, user_id, customer_name, phone, email, shipping_address, note, payment_method, payment_status, order_status, subtotal, discount_amount, voucher_code, voucher_discount_percent, shipping_fee, total" as const;

async function loadOrderItems(
  service: E2EServiceClient,
  orderId: string,
): Promise<OrderItemRecord[]> {
  const { data, error } = await service
    .from("order_items")
    .select("id, product_id, product_name, product_price, quantity, line_total")
    .eq("order_id", orderId)
    .order("id", { ascending: true });
  assertNoError(error, "Đọc order_items của đơn hàng");

  return (data ?? []).map((item) => ({
    id: item.id,
    productId: item.product_id,
    productName: item.product_name,
    productPrice: item.product_price,
    quantity: item.quantity,
    lineTotal: item.line_total,
  }));
}

/** Đọc đơn hàng theo mã bằng service role (bỏ qua RLS, chỉ dùng trong test runner). */
export async function getOrderByCode(
  service: E2EServiceClient,
  orderCode: string,
): Promise<OrderRecord | null> {
  const { data, error } = await service
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("order_code", orderCode)
    .maybeSingle();
  assertNoError(error, "Đọc đơn hàng theo mã");

  if (!data) return null;

  return {
    id: data.id,
    orderCode: data.order_code,
    userId: data.user_id,
    customerName: data.customer_name,
    phone: data.phone,
    email: data.email,
    shippingAddress: data.shipping_address,
    note: data.note,
    paymentMethod: data.payment_method,
    paymentStatus: data.payment_status,
    orderStatus: data.order_status,
    subtotal: data.subtotal,
    discountAmount: data.discount_amount,
    voucherCode: data.voucher_code,
    voucherDiscountPercent: data.voucher_discount_percent,
    shippingFee: data.shipping_fee,
    total: data.total,
    items: await loadOrderItems(service, data.id),
  };
}

type TestOrderRef = {
  id: string;
  orderStatus: string;
};

/**
 * Tìm các đơn test khớp marker (email HOẶC customer_name prefix) kèm trạng thái.
 * Không bao giờ trả về đơn seed / đơn khác.
 */
async function findTestOrderRefs(
  service: E2EServiceClient,
  marker: OrderMarker,
): Promise<TestOrderRef[]> {
  const orders = new Map<string, string>();

  const { data: byEmail, error: emailError } = await service
    .from("orders")
    .select("id, order_status")
    .ilike("email", `${marker.emailPrefix}%`);
  assertNoError(emailError, "Tìm đơn test theo email prefix");
  for (const row of byEmail ?? []) orders.set(row.id, row.order_status);

  const { data: byName, error: nameError } = await service
    .from("orders")
    .select("id, order_status")
    .ilike("customer_name", `${marker.namePrefix}%`);
  assertNoError(nameError, "Tìm đơn test theo tên prefix");
  for (const row of byName ?? []) orders.set(row.id, row.order_status);

  return Array.from(orders, ([id, orderStatus]) => ({ id, orderStatus }));
}

/**
 * Tìm id các đơn test khớp marker (email HOẶC customer_name prefix).
 * Không bao giờ trả về đơn seed / đơn khác.
 */
export async function findTestOrderIds(
  service: E2EServiceClient,
  marker: OrderMarker,
): Promise<string[]> {
  const refs = await findTestOrderRefs(service, marker);
  return refs.map((ref) => ref.id);
}

export async function countTestOrdersByMarker(
  service: E2EServiceClient,
  marker: OrderMarker,
): Promise<number> {
  const ids = await findTestOrderIds(service, marker);
  return ids.length;
}

export type CleanupSummary = {
  deletedOrders: number;
  /** productId -> số lượng tồn kho đã hoàn lại. */
  restoredStock: Record<string, number>;
};

/**
 * Dọn dữ liệu đơn test bằng service role:
 * 1. Chỉ chọn đơn khớp marker prefix của spec hiện tại.
 * 2. Cộng lại tồn kho cho các sản phẩm đã bị trừ khi tạo đơn (vì xóa order
 *    cascade order_items nhưng không tự hoàn kho) để test idempotent qua nhiều lần chạy.
 *    Đơn `cancelled` đã được hoàn kho lúc hủy nên bỏ qua để không hoàn 2 lần.
 * 3. Xóa đơn (order_items cascade theo FK).
 * Không xóa sản phẩm/seed/tài khoản E2E.
 */
export async function cleanupTestOrders(
  service: E2EServiceClient,
  marker: OrderMarker,
): Promise<CleanupSummary> {
  const orderRefs = await findTestOrderRefs(service, marker);
  if (orderRefs.length === 0) {
    return { deletedOrders: 0, restoredStock: {} };
  }

  const orderIds = orderRefs.map((ref) => ref.id);
  // Chỉ hoàn kho cho đơn chưa hủy — đơn cancelled đã hoàn kho lúc hủy.
  const restockOrderIds = orderRefs
    .filter((ref) => ref.orderStatus !== "cancelled")
    .map((ref) => ref.id);

  const quantityByProduct = new Map<string, number>();
  if (restockOrderIds.length > 0) {
    const { data: items, error: itemsError } = await service
      .from("order_items")
      .select("order_id, product_id, quantity")
      .in("order_id", restockOrderIds);
    assertNoError(itemsError, "Đọc order_items của đơn test để hoàn tồn kho");

    for (const item of items ?? []) {
      quantityByProduct.set(
        item.product_id,
        (quantityByProduct.get(item.product_id) ?? 0) + item.quantity,
      );
    }
  }

  const { error: deleteError } = await service.from("orders").delete().in("id", orderIds);
  assertNoError(deleteError, "Xóa đơn hàng test");

  const restoredStock: Record<string, number> = {};
  for (const [productId, quantity] of quantityByProduct) {
    const { data: product, error: productError } = await service
      .from("products")
      .select("stock")
      .eq("id", productId)
      .maybeSingle();
    assertNoError(productError, "Đọc tồn kho sản phẩm để hoàn trả");
    if (!product) continue;

    const nextStock = Math.min(99999, product.stock + quantity);
    const { error: updateError } = await service
      .from("products")
      .update({ stock: nextStock })
      .eq("id", productId);
    assertNoError(updateError, "Hoàn tồn kho sản phẩm sau khi xóa đơn test");
    restoredStock[productId] = quantity;
  }

  return { deletedOrders: orderIds.length, restoredStock };
}
