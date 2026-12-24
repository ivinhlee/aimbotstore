import { test, expect as baseExpect } from "@playwright/test";
import { ensureE2EAccount, loginAs } from "./helpers/auth";
import {
  createE2EServiceClient,
  newE2EId,
  requireE2EEnv,
  type E2EServiceClient,
} from "./helpers/env";
import {
  COD_MARKER,
  COD_PRODUCT_NAME,
  COD_PRODUCT_SLUG,
  WRONG_PHONE,
  buildTestCustomer,
  cleanupTestOrders,
  getOrderByCode,
  getSeedProductBySlug,
  type TestCustomer,
} from "./helpers/orders";

const expect = baseExpect.configure({ timeout: 20_000 });

const ORDER_URL_PATTERN = /\/order\/AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/;

test.describe("T-501 — luồng mua hàng COD, tra cứu đơn và admin xử lý đơn", () => {
  test.describe.configure({ mode: "serial" });
  test.use({ navigationTimeout: 60_000, actionTimeout: 20_000 });

  let service: E2EServiceClient | null = null;

  const state: {
    orderCode?: string;
    orderId?: string;
    customer?: TestCustomer;
    userId?: string;
  } = {};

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
    // Guard D-031 chạy trước khi chạm dữ liệu: sai project → throw rõ ràng.
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);

    // Tài khoản admin/user idempotent bằng service role (không xóatài khoản khi cleanup).
    const adminAccount = await ensureE2EAccount("admin");
    const userAccount = await ensureE2EAccount("user");
    expect(adminAccount.role).toBe("admin");
    expect(userAccount.role).toBe("user");
    state.userId = userAccount.id;

    // Dọn đơn test còn sót từ lần chạy trước của chính spec này (chỉ prefix t501-cod).
    await cleanupTestOrders(service, COD_MARKER);
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupTestOrders(service, COD_MARKER);
  });

  test("1) home → /shop lọc/tìm → product → giỏ → checkout COD → /order/[code] (cookie)", async ({
    page,
  }) => {
    const db = requireService();

    const product = await getSeedProductBySlug(db, COD_PRODUCT_SLUG);
    const customer = buildTestCustomer("cod", newE2EId());
    state.customer = customer;

    // Đăng nhập tài khoản E2E user qua helper (prefill form checkout).
    await loginAs(page, "user", { next: "/" });

    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Chính xác trong\s+từng chuyển động\./ }),
    ).toBeVisible();
    await page
      .locator('section[aria-labelledby="home-title"]')
      .getByRole("link", { name: /Khám phá cửa hàng/ })
      .click();

    await page.waitForURL("**/shop");
    await expect(page.getByRole("heading", { level: 1, name: "Cửa hàng" })).toBeVisible();

    // Lọc/tìm trên /shop.
    await page.locator("#shop-q").fill("Logitech");
    await page.locator("#shop-category").selectOption("mouse");
    await page.locator("#shop-brand").selectOption("logitech-g");
    await page.getByRole("button", { name: /^Áp dụng$/ }).click();
    await page.waitForURL(
      (url) =>
        url.pathname === "/shop" &&
        url.searchParams.get("q") === "Logitech" &&
        url.searchParams.get("category") === "mouse" &&
        url.searchParams.get("brand") === "logitech-g",
    );

    const productLink = page.locator(`a[href="/product/${COD_PRODUCT_SLUG}"]`).first();
    await expect(productLink).toBeVisible();
    await expect(productLink.getByRole("heading", { name: COD_PRODUCT_NAME })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Razer Viper V3 Pro" })).toHaveCount(0);

    await productLink.click();
    await page.waitForURL((url) => url.pathname === `/product/${COD_PRODUCT_SLUG}`);
    await expect(page.getByRole("heading", { level: 1, name: COD_PRODUCT_NAME })).toBeVisible();

    // Thêm 2 sản phẩm vào giỏ.
    const addForm = page.locator(`form[aria-label="Thêm ${COD_PRODUCT_NAME} vào giỏ hàng"]`);
    await expect(addForm).toBeVisible();
    await addForm.getByRole("button", { name: "Tăng số lượng" }).click();
    await expect(addForm.locator(`#product-quantity-${product.id}`)).toHaveValue("2");
    const addButton = addForm.getByRole("button", { name: "Thêm vào giỏ hàng" });
    await expect(addButton).toBeEnabled();
    await addButton.click();
    await expect(addForm.getByText("Đã thêm 2 sản phẩm vào giỏ hàng.")).toBeVisible();
    await addForm.getByRole("link", { name: /Xem giỏ hàng/ }).click();

    await page.waitForURL("**/cart");
    await expect(page.getByRole("heading", { level: 1, name: "Giỏ hàng" })).toBeVisible();
    const cartList = page.locator('ul[aria-label="Sản phẩm trong giỏ hàng"]');
    await expect(
      cartList.getByRole("link", { name: `Xem ${COD_PRODUCT_NAME}`, exact: true }),
    ).toBeVisible();

    // Sửa số lượng trong giỏ: 2 → 3.
    const cartQuantity = page.getByRole("spinbutton", {
      name: `Số lượng ${COD_PRODUCT_NAME}`,
      exact: true,
    });
    await expect(cartQuantity).toHaveValue("2");
    await page.getByRole("button", { name: `Tăng số lượng ${COD_PRODUCT_NAME}` }).click();
    await expect(cartQuantity).toHaveValue("3");

    await page.getByRole("link", { name: "Tiến hành thanh toán" }).click();
    await page.waitForURL("**/checkout");
    await expect(page.getByRole("heading", { level: 1, name: "Thanh toán" })).toBeVisible();

    // Chờ preview giỏ hàng sẵn sàng (nút Đặt hàng chỉ bật khi preview ready + không dòng lỗi).
    const previewList = page.locator('ul[aria-label="Sản phẩm trong đơn hàng"]');
    await expect(previewList).toBeVisible();
    await expect(previewList.getByText(COD_PRODUCT_NAME)).toBeVisible();
    await expect(previewList.getByText(/3\s*×/)).toBeVisible();
    const placeOrderButton = page.getByRole("button", { name: /^Đặt hàng$/ });
    await expect(placeOrderButton).toBeEnabled();

    await page.locator("#checkout-customer-name").fill(customer.customerName);
    await page.locator("#checkout-phone").fill(customer.phone);
    await page.locator("#checkout-email").fill(customer.email);
    await page.locator("#checkout-shipping-address").fill(customer.shippingAddress);
    await page.locator("#checkout-note").fill(customer.note);

    const codRadio = page.locator('input[name="paymentMethod"][value="cod"]');
    await codRadio.check();
    await expect(codRadio).toBeChecked();
    await expect(page.locator('input[name="mock-online-outcome"]')).toHaveCount(0);

    await placeOrderButton.click();
    await page.waitForURL(ORDER_URL_PATTERN);

    const orderCode = decodeURIComponent(new URL(page.url()).pathname.split("/").pop() ?? "");
    expect(orderCode).toMatch(/^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/);
    state.orderCode = orderCode;

    // Trang xác nhận đơn (cookie ab_order_access cùng browser context).
    await expect(
      page.getByRole("heading", { level: 1, name: "Đơn hàng đã được tiếp nhận" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: orderCode })).toBeVisible();
    await expect(page.getByText("Chờ xác nhận", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Chưa thanh toán", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "SẢN PHẨM ĐÃ ĐẶT" })).toBeVisible();
    const orderSummary = page.getByRole("article");
    await expect(orderSummary.getByText(COD_PRODUCT_NAME, { exact: true })).toBeVisible();
    await expect(orderSummary.getByText(customer.customerName, { exact: true })).toBeVisible();
    await expect(orderSummary.getByText(customer.shippingAddress, { exact: true })).toBeVisible();
    await expect(
      orderSummary.getByText("Thanh toán khi nhận hàng (COD)", { exact: true }),
    ).toBeVisible();

    // Đối chiếu DB.
    const order = await getOrderByCode(db, orderCode);
    expect(order).not.toBeNull();
    if (!order) throw new Error(`Đơn hàng ${orderCode} không được tạo trong DB.`);
    state.orderId = order.id;

    const expectedSubtotal = 3 * product.price; // seed Logitech không có sale_price
    const formattedTotal = `${new Intl.NumberFormat("vi-VN", {
      maximumFractionDigits: 0,
    }).format(expectedSubtotal)} ₫`;
    await expect(page.getByText(formattedTotal).first()).toBeVisible();

    expect(order.paymentMethod).toBe("cod");
    expect(order.paymentStatus).toBe("unpaid");
    expect(order.orderStatus).toBe("pending");
    expect(order.customerName).toBe(customer.customerName);
    expect(order.phone).toBe(customer.phone);
    expect(order.email).toBe(customer.email);
    expect(order.shippingAddress).toBe(customer.shippingAddress);
    expect(order.note).toBe(customer.note);
    expect(order.userId).toBe(state.userId);
    expect(order.items).toHaveLength(1);
    expect(order.items[0]).toMatchObject({
      productId: product.id,
      productName: COD_PRODUCT_NAME,
      productPrice: product.price,
      quantity: 3,
      lineTotal: expectedSubtotal,
    });
    expect(order.subtotal).toBe(expectedSubtotal);
    expect(order.shippingFee).toBe(0);
    expect(order.total).toBe(expectedSubtotal);
  });

  test("2) /track-order: sai SĐT báo lỗi chung, đúng SĐT hiện đơn (SĐT/email được che)", async ({
    page,
  }) => {
    const orderCode = state.orderCode;
    const customer = state.customer;
    if (!orderCode || !customer) {
      throw new Error("Test 1 chưa tạo đơn hàng — không thể chạy bước tra cứu.");
    }

    await page.goto("/track-order");
    await expect(page.getByRole("heading", { level: 1, name: "Tra cứu đơn hàng" })).toBeVisible();

    const codeInput = page.locator("#lookup-order-code");
    const phoneInput = page.locator("#lookup-order-phone");
    const lookupButton = page.getByRole("button", { name: /^Tra cứu đơn hàng$/ });
    const resultSection = page.locator('section[aria-label="Kết quả tra cứu đơn hàng"]');

    await codeInput.fill(orderCode);
    await phoneInput.fill(WRONG_PHONE);
    await lookupButton.click();
    // Scope trong form để bỏ qua `#__next-route-announcer__` (role="alert") của Next App Router.
    const lookupAlert = page
      .locator('form [role="alert"]')
      .filter({ hasText: "Không tìm thấy đơn hàng khớp thông tin." });
    await expect(lookupAlert).toHaveCount(1);
    await expect(lookupAlert).toHaveText("Không tìm thấy đơn hàng khớp thông tin.");
    await expect(resultSection).toHaveCount(0);

    await phoneInput.fill(customer.phone);
    await lookupButton.click();
    await expect(resultSection).toBeVisible();
    await expect(resultSection.getByText("Thông tin đơn hàng đã được xác minh.")).toBeVisible();
    await expect(resultSection.getByRole("heading", { name: orderCode })).toBeVisible();

    const maskedPhone = `${customer.phone.slice(0, 3)}***${customer.phone.slice(-3)}`;
    const maskedEmail = `${customer.email[0]}***${customer.email.slice(customer.email.indexOf("@"))}`;
    await expect(resultSection.getByText(maskedPhone, { exact: true })).toBeVisible();
    await expect(resultSection.getByText(maskedEmail, { exact: true })).toBeVisible();

    // Khu vực công khai không được lộ SĐT/email gốc.
    await expect(resultSection).not.toContainText(customer.phone);
    await expect(resultSection).not.toContainText(customer.email);

    await expect(resultSection.getByText("Chờ xác nhận", { exact: true })).toBeVisible();
    await expect(resultSection.getByText("Chưa thanh toán", { exact: true })).toBeVisible();

    const db = requireService();
    const order = await getOrderByCode(db, orderCode);
    expect(order).toMatchObject({
      orderStatus: "pending",
      paymentStatus: "unpaid",
      paymentMethod: "cod",
    });
  });

  test("3) admin thấy đơn, chuyển pending→confirmed→shipping→delivered và đánh dấu paid", async ({
    page,
  }) => {
    const db = requireService();
    const orderCode = state.orderCode;
    const orderId = state.orderId;
    const customer = state.customer;
    if (!orderCode || !orderId || !customer) {
      throw new Error("Test 1 chưa tạo đơn hàng — không thể chạy bước admin.");
    }

    // Đăng nhập admin qua helper (env E2E_ADMIN_EMAIL/PASSWORD).
    await loginAs(page, "admin", { next: "/admin/orders" });
    await expect(page.getByRole("heading", { level: 1, name: "Đơn hàng" })).toBeVisible();

    // Tìm đơn theo mã trong danh sách admin.
    await page.locator("#order-query").fill(orderCode);
    await page.getByRole("button", { name: /^Lọc đơn hàng$/ }).click();
    await expect(page).toHaveURL(
      (url) => url.pathname === "/admin/orders" && url.searchParams.get("q") === orderCode,
    );

    // Bảng desktop và danh sách mobile cùng render — chỉ click link đang hiển thị.
    const orderLink = page.locator(`a[href="/admin/orders/${orderId}"]:visible`).first();
    await expect(orderLink).toBeVisible();
    await expect(orderLink).toHaveText(orderCode);
    await orderLink.click();
    await page.waitForURL((url) => url.pathname === `/admin/orders/${orderId}`);

    await expect(page.getByRole("heading", { level: 1, name: "Chi tiết đơn hàng" })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Khách hàng & giao hàng" }),
    ).toBeVisible();
    await expect(page.getByText(customer.customerName, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(customer.phone, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(customer.email, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(customer.shippingAddress, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(customer.note, { exact: true }).first()).toBeVisible();

    const statusSection = page.locator('section[aria-labelledby="order-actions-heading"]');
    const paymentSection = page.locator('section[aria-labelledby="payment-actions-heading"]');
    await expect(
      page.getByRole("heading", { level: 2, name: "Trạng thái đơn hàng" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Trạng thái thanh toán" }),
    ).toBeVisible();
    await expect(statusSection.getByText("Chờ xác nhận", { exact: true })).toBeVisible();
    await expect(paymentSection.getByText("Chưa thanh toán", { exact: true }).first()).toBeVisible();

    const pollOrderStatus = async (expectedStatus: string) => {
      await expect
        .poll(async () => (await getOrderByCode(db, orderCode))?.orderStatus, { timeout: 25_000 })
        .toBe(expectedStatus);
    };
    const pollPaymentStatus = async (expectedStatus: string) => {
      await expect
        .poll(async () => (await getOrderByCode(db, orderCode))?.paymentStatus, { timeout: 25_000 })
        .toBe(expectedStatus);
    };

    // pending → confirmed
    await page.getByRole("button", { name: "Xác nhận đơn" }).click();
    await pollOrderStatus("confirmed");
    await expect(statusSection.getByText("Đã xác nhận", { exact: true })).toBeVisible();
    const shippingButton = page.getByRole("button", { name: "Bắt đầu giao hàng" });
    await expect(shippingButton).toBeVisible();

    // confirmed → shipping
    await shippingButton.click();
    await pollOrderStatus("shipping");
    await expect(statusSection.getByText("Đang giao", { exact: true })).toBeVisible();
    const deliveredButton = page.getByRole("button", { name: "Đánh dấu đã giao" });
    await expect(deliveredButton).toBeVisible();

    // shipping → delivered
    await deliveredButton.click();
    await pollOrderStatus("delivered");
    await expect(statusSection.getByText("Đã giao", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Hủy đơn" })).toHaveCount(0);
    await expect(statusSection.getByText(/không thể chuyển tiếp/)).toBeVisible();

    // unpaid → paid
    await page.locator("#payment-status-select").selectOption("paid");
    const savePaymentButton = page.getByRole("button", {
      name: /^LƯU TRẠNG THÁI THANH TOÁN$/,
    });
    await expect(savePaymentButton).toBeEnabled();
    await savePaymentButton.click();
    await pollPaymentStatus("paid");
    await expect(paymentSection.getByText("Đã thanh toán", { exact: true }).first()).toBeVisible();

    const finalOrder = await getOrderByCode(db, orderCode);
    expect(finalOrder).not.toBeNull();
    expect(finalOrder).toMatchObject({
      orderStatus: "delivered",
      paymentStatus: "paid",
      paymentMethod: "cod",
    });
  });
});
