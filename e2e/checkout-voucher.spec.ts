import { test, expect as baseExpect } from "@playwright/test";
import {
  createE2EServiceClient,
  newE2EId,
  requireE2EEnv,
  type E2EServiceClient,
} from "./helpers/env";
import {
  MOCK_PRODUCT_NAME,
  MOCK_PRODUCT_SLUG,
  cleanupTestOrders,
  getOrderByCode,
  getSeedProductBySlug,
} from "./helpers/orders";
import { formatVND } from "@/lib/format/money";

const expect = baseExpect.configure({ timeout: 20_000 });
const ORDER_URL_PATTERN = /\/order\/AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/;
const ORDER_MARKER = {
  emailPrefix: "t705-voucher-",
  namePrefix: "Khach Thu Nghiem Voucher",
};

test.describe("T-705 — checkout với voucher", () => {
  test.use({ navigationTimeout: 60_000, actionTimeout: 20_000 });

  let service: E2EServiceClient | null = null;
  let voucherCode = "";

  test.beforeEach(() => {
    test.setTimeout(180_000);
  });

  test.beforeAll(async () => {
    // Guard validates both app and service-role clients point to the test project.
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);
    await cleanupTestOrders(service, ORDER_MARKER);
    voucherCode = `T705E2E${newE2EId().toUpperCase()}`;
    const { error: cleanupError } = await service
      .from("vouchers")
      .delete()
      .eq("code", voucherCode);
    if (cleanupError) throw new Error(`T-705 stale voucher cleanup failed: ${cleanupError.message}`);

    const { error } = await service.from("vouchers").insert({
      code: voucherCode,
      discount_percent: 10,
      min_subtotal: 0,
      max_discount: null,
      usage_limit: 5,
      is_active: true,
    });
    if (error) throw new Error(`T-705 voucher fixture creation failed: ${error.message}`);
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupTestOrders(service, ORDER_MARKER);
    const { error } = await service
      .from("vouchers")
      .delete()
      .eq("code", voucherCode);
    if (error) throw new Error(`T-705 voucher cleanup failed: ${error.message}`);
  });

  test("applies voucher, creates order with discount snapshot, and shows it on order detail", async ({
    page,
  }) => {
    if (!service) throw new Error("T-705 E2E service client chưa được khởi tạo.");
    const product = await getSeedProductBySlug(service, MOCK_PRODUCT_SLUG);
    const customerId = newE2EId();
    const customer = {
      customerName: ORDER_MARKER.namePrefix,
      phone: "0987654321",
      email: `${ORDER_MARKER.emailPrefix}${customerId}@example.test`,
      shippingAddress: `T705 ${customerId}, 456 Duong Kiem Thu, Quan 3, TP.HCM`,
      note: `T705 ${customerId}`,
    };
    const ordersBefore = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .ilike("email", `${ORDER_MARKER.emailPrefix}%`);
    if (ordersBefore.error) throw new Error(`T-705 order count failed: ${ordersBefore.error.message}`);

    await page.goto(`/product/${MOCK_PRODUCT_SLUG}`);
    await expect(page.getByRole("heading", { level: 1, name: MOCK_PRODUCT_NAME })).toBeVisible();
    const addForm = page.locator(`form[aria-label="Thêm ${MOCK_PRODUCT_NAME} vào giỏ hàng"]`);
    await addForm.getByRole("button", { name: "Thêm vào giỏ hàng" }).click();
    await addForm.getByRole("link", { name: /Xem giỏ hàng/ }).click();
    await page.waitForURL("**/cart");
    await page.getByRole("link", { name: "Tiến hành thanh toán" }).click();
    await page.waitForURL("**/checkout");

    await expect(page.locator('ul[aria-label="Sản phẩm trong đơn hàng"]')).toContainText(
      MOCK_PRODUCT_NAME,
    );
    const unitPrice = product.salePrice ?? product.price;
    const expectedDiscount = Math.floor(unitPrice / 10);
    await page.locator("#checkout-voucher").fill("T705NOPE");
    await page.getByRole("button", { name: "Áp dụng" }).click();
    await expect(page.locator("#checkout-voucher-error")).toHaveText("Mã giảm giá không tồn tại.");

    await page.locator("#checkout-voucher").fill(voucherCode);
    await page.getByRole("button", { name: "Áp dụng" }).click();
    await expect(page.getByText(`Đã áp dụng ${voucherCode} · giảm 10%`)).toBeVisible();
    await expect(
      page.getByText(`−${new Intl.NumberFormat("vi-VN").format(expectedDiscount)} ₫`),
    ).toBeVisible();

    await page.locator("#checkout-customer-name").fill(customer.customerName);
    await page.locator("#checkout-phone").fill(customer.phone);
    await page.locator("#checkout-email").fill(customer.email);
    await page.locator("#checkout-shipping-address").fill(customer.shippingAddress);
    await page.locator("#checkout-note").fill(customer.note);
    await page.getByRole("button", { name: /^Đặt hàng$/ }).click();
    await expect(page).toHaveURL(ORDER_URL_PATTERN, { timeout: 60_000 });

    const orderCode = decodeURIComponent(new URL(page.url()).pathname.split("/").pop() ?? "");
    await expect(page.getByRole("heading", { level: 2, name: orderCode })).toBeVisible();
    // T-719/T-720: OrderSummary hiển thị dòng "Giảm giá (MÃ · 10%)" + "−amount"; note giảm giá cũ đã bỏ.
    const discountLabel = page.getByText(`Giảm giá (${voucherCode} · 10%)`, { exact: true });
    await expect(discountLabel).toBeVisible();
    await expect(discountLabel.locator("xpath=..").locator("dd")).toHaveText(
      `−${formatVND(expectedDiscount)}`,
    );
    await expect(page.getByText(`Mã giảm giá ${voucherCode}`)).toHaveCount(0);

    const order = await getOrderByCode(service, orderCode);
    expect(order).not.toBeNull();
    if (!order) throw new Error(`T-705 order ${orderCode} missing from test project.`);
    expect(order).toMatchObject({
      customerName: customer.customerName,
      email: customer.email,
      subtotal: unitPrice,
      discountAmount: expectedDiscount,
      voucherCode,
      voucherDiscountPercent: 10,
      total: unitPrice - expectedDiscount + order.shippingFee,
    });
    expect(order.items).toHaveLength(1);

    const { data: voucher, error } = await service
      .from("vouchers")
      .select("usage_count")
      .eq("code", voucherCode)
      .single();
    if (error) throw new Error(`T-705 voucher usage read failed: ${error.message}`);
    expect(voucher.usage_count).toBe(1);
    expect(ordersBefore.count).toBe(0);
  });
});
