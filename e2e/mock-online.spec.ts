import { test, expect as baseExpect } from "@playwright/test";
import {
  createE2EServiceClient,
  newE2EId,
  requireE2EEnv,
  type E2EServiceClient,
} from "./helpers/env";
import {
  MOCK_MARKER,
  MOCK_PRODUCT_NAME,
  MOCK_PRODUCT_SLUG,
  buildTestCustomer,
  cleanupTestOrders,
  countTestOrdersByMarker,
  getOrderByCode,
  getSeedProductBySlug,
} from "./helpers/orders";

const expect = baseExpect.configure({ timeout: 20_000 });

const ORDER_URL_PATTERN = /\/order\/AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/;
const MOCK_FAILURE_MESSAGE =
  "Thanh toán online mô phỏng thất bại. Đơn hàng chưa được tạo và giỏ hàng vẫn được giữ nguyên — vui lòng thử lại.";

test.describe("T-501 — mock online: thất bại giữ giỏ & không tạo đơn, thành công ghi nhận đã thanh toán", () => {
  test.use({ navigationTimeout: 60_000, actionTimeout: 20_000 });

  let service: E2EServiceClient | null = null;

  function requireService(): E2EServiceClient {
    if (!service) {
      throw new Error("E2E service client chưa được khởi tạo (beforeAll chưa chạy).");
    }
    return service;
  }

  test.beforeEach(() => {
    test.setTimeout(180_000);
  });

  test.beforeAll(async () => {
    // Guard D-031: chỉ chạy trên Supabase test project.
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);
    // Dọn đơn test còn sót của spec này (chỉ prefix t501-mock).
    await cleanupTestOrders(service, MOCK_MARKER);
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupTestOrders(service, MOCK_MARKER);
  });

  test("chọn 'Thất bại' → báo lỗi, giỏ còn, không đơn mới; chọn 'Thành công' → đơn payment_status = paid", async ({
    page,
  }) => {
    const db = requireService();
    const product = await getSeedProductBySlug(db, MOCK_PRODUCT_SLUG);
    const customer = buildTestCustomer("mock", newE2EId());
    const ordersBefore = await countTestOrdersByMarker(db, MOCK_MARKER);
    expect(ordersBefore).toBe(0);

    // Thêm 1 sản phẩm seed vào giỏ (guest, chưa đăng nhập).
    await page.goto(`/product/${MOCK_PRODUCT_SLUG}`);
    await expect(page.getByRole("heading", { level: 1, name: MOCK_PRODUCT_NAME })).toBeVisible();
    const addForm = page.locator(`form[aria-label="Thêm ${MOCK_PRODUCT_NAME} vào giỏ hàng"]`);
    const addButton = addForm.getByRole("button", { name: "Thêm vào giỏ hàng" });
    await expect(addButton).toBeEnabled();
    await addButton.click();
    await expect(addForm.getByText("Đã thêm 1 sản phẩm vào giỏ hàng.")).toBeVisible();
    await addForm.getByRole("link", { name: /Xem giỏ hàng/ }).click();

    await page.waitForURL("**/cart");
    await expect(page.getByRole("heading", { level: 1, name: "Giỏ hàng" })).toBeVisible();
    await page.getByRole("link", { name: "Tiến hành thanh toán" }).click();
    await page.waitForURL("**/checkout");
    await expect(page.getByRole("heading", { level: 1, name: "Thanh toán" })).toBeVisible();

    const previewList = page.locator('ul[aria-label="Sản phẩm trong đơn hàng"]');
    await expect(previewList).toBeVisible();
    await expect(previewList.getByText(MOCK_PRODUCT_NAME)).toBeVisible();
    const placeOrderButton = page.getByRole("button", { name: /^Đặt hàng$/ });
    await expect(placeOrderButton).toBeEnabled();

    await page.locator("#checkout-customer-name").fill(customer.customerName);
    await page.locator("#checkout-phone").fill(customer.phone);
    await page.locator("#checkout-email").fill(customer.email);
    await page.locator("#checkout-shipping-address").fill(customer.shippingAddress);
    await page.locator("#checkout-note").fill(customer.note);

    await page.locator('input[name="paymentMethod"][value="mock_online"]').check();
    await expect(page.getByText("KẾT QUẢ THANH TOÁN MÔ PHỎNG")).toBeVisible();
    const failureRadio = page.locator('input[name="mock-online-outcome"][value="failure"]');
    await failureRadio.check();
    await expect(failureRadio).toBeChecked();

    // --- "Thất bại": lỗi phía client, không gọi tạo đơn, giữ nguyên giỏ ---
    await placeOrderButton.click();
    const failureAlert = page
      .locator('form [role="alert"]')
      .filter({ hasText: MOCK_FAILURE_MESSAGE });
    await expect(failureAlert).toBeVisible();
    await expect(page).toHaveURL(/\/checkout$/);

    // Không có đơn mới nào được tạo.
    expect(await countTestOrdersByMarker(db, MOCK_MARKER)).toBe(ordersBefore);

    // Giỏ vẫn còn: kiểm tra localStorage (key aimbot_cart_v1) và trang /cart ở tab mới cùng context.
    const cartSnapshot = await page.evaluate(() => window.localStorage.getItem("aimbot_cart_v1"));
    expect(cartSnapshot).not.toBeNull();
    expect(cartSnapshot ?? "").toContain(MOCK_PRODUCT_NAME);

    const cartPage = await page.context().newPage();
    try {
      await cartPage.goto(new URL("/cart", page.url()).toString());
      await expect(cartPage.getByRole("heading", { level: 1, name: "Giỏ hàng" })).toBeVisible();
      await expect(
        cartPage
          .locator('ul[aria-label="Sản phẩm trong giỏ hàng"]')
          .getByRole("link", { name: `Xem ${MOCK_PRODUCT_NAME}`, exact: true }),
      ).toBeVisible();
    } finally {
      await cartPage.close();
    }

    // --- "Thành công": tạo đơn và ghi nhận đã thanh toán ---
    const successRadio = page.locator('input[name="mock-online-outcome"][value="success"]');
    await successRadio.check();
    await expect(successRadio).toBeChecked();
    await expect(placeOrderButton).toBeEnabled();
    await placeOrderButton.click();
    await page.waitForURL(ORDER_URL_PATTERN);

    const orderCode = decodeURIComponent(new URL(page.url()).pathname.split("/").pop() ?? "");
    expect(orderCode).toMatch(/^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/);

    await expect(
      page.getByRole("heading", { level: 1, name: "Đơn hàng đã được tiếp nhận" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: orderCode })).toBeVisible();
    await expect(page.getByText("Chờ xác nhận", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Đã thanh toán", { exact: true }).first()).toBeVisible();

    const order = await getOrderByCode(db, orderCode);
    expect(order).not.toBeNull();
    if (!order) throw new Error(`Đơn hàng ${orderCode} không được tạo trong DB.`);

    const unitPrice = product.salePrice ?? product.price; // Razer seed có sale_price
    expect(order.paymentMethod).toBe("mock_online");
    expect(order.paymentStatus).toBe("paid");
    expect(order.orderStatus).toBe("pending");
    expect(order.customerName).toBe(customer.customerName);
    expect(order.phone).toBe(customer.phone);
    expect(order.email).toBe(customer.email);
    expect(order.shippingAddress).toBe(customer.shippingAddress);
    expect(order.note).toBe(customer.note);
    expect(order.items).toHaveLength(1);
    expect(order.items[0]).toMatchObject({
      productId: product.id,
      productName: MOCK_PRODUCT_NAME,
      productPrice: unitPrice,
      quantity: 1,
      lineTotal: unitPrice,
    });
    expect(order.subtotal).toBe(unitPrice);
    expect(order.shippingFee).toBe(0);
    expect(order.total).toBe(unitPrice);

    expect(await countTestOrdersByMarker(db, MOCK_MARKER)).toBe(ordersBefore + 1);
  });
});
