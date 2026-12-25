import {
  test,
  expect as baseExpect,
  type Locator,
  type Page,
} from "@playwright/test";
import { loginAs } from "./helpers/auth";
import {
  createE2EServiceClient,
  newE2EId,
  requireE2EEnv,
  type E2EServiceClient,
} from "./helpers/env";
import { getOrderByCode } from "./helpers/orders";
import {
  cleanupT502Data,
  countT502Remaining,
  createT502TestProduct,
  getT502ProductStock,
  T502_PREFIX,
  type T502TestProduct,
} from "./helpers/t502";

const expect = baseExpect.configure({ timeout: 20_000 });

const SCOPE = `${T502_PREFIX}cancel-`;
const ORDER_URL_PATTERN = /\/order\/AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/;
const CUSTOMER_NAME = "Khach Thu Nghiem Huy Don";
const CUSTOMER_PHONE = "0912345678";
const INITIAL_STOCK = 10;
const PRODUCT_PRICE = 250_000;

type Customer = {
  customerName: string;
  phone: string;
  email: string;
  shippingAddress: string;
  note: string;
};

function buildCustomer(): Customer {
  const id = newE2EId();
  return {
    customerName: CUSTOMER_NAME,
    phone: CUSTOMER_PHONE,
    email: `${SCOPE}${id}@example.test`,
    shippingAddress: `T502 Huy don ${id}, 12 Duong Kiem Thu, Quan 1, TP.HCM`,
    note: `T502 don huy ${id}`,
  };
}

async function getOrderStatus(
  db: E2EServiceClient,
  orderCode: string,
): Promise<string | null> {
  const order = await getOrderByCode(db, orderCode);
  return order?.orderStatus ?? null;
}

async function placeCodOrder(
  page: Page,
  product: T502TestProduct,
  quantity: number,
  customer: Customer,
): Promise<string> {
  await page.goto(`/product/${product.slug}`);
  await expect(
    page.getByRole("heading", { level: 1, name: product.name, exact: true }),
  ).toBeVisible();

  const addForm = page.locator(`form[aria-label="Thêm ${product.name} vào giỏ hàng"]`);
  await expect(addForm).toBeVisible();
  for (let index = 1; index < quantity; index += 1) {
    await addForm.getByRole("button", { name: "Tăng số lượng" }).click();
  }
  await expect(addForm.locator(`#product-quantity-${product.id}`)).toHaveValue(
    String(quantity),
  );

  const addButton = addForm.getByRole("button", { name: "Thêm vào giỏ hàng", exact: true });
  await expect(addButton).toBeEnabled();
  await addButton.click();
  const cartLink = addForm.getByRole("link", { name: /Xem giỏ hàng/ });
  await expect(cartLink).toBeVisible();
  await cartLink.click();

  await page.waitForURL((url) => url.pathname === "/cart");
  await expect(page.getByRole("heading", { level: 1, name: "Giỏ hàng" })).toBeVisible();
  const cartList = page.locator('ul[aria-label="Sản phẩm trong giỏ hàng"]');
  await expect(
    cartList.getByRole("link", { name: `Xem ${product.name}`, exact: true }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Tiến hành thanh toán", exact: true }).click();
  await page.waitForURL((url) => url.pathname === "/checkout");
  await expect(page.getByRole("heading", { level: 1, name: "Thanh toán" })).toBeVisible();

  const previewList = page.locator('ul[aria-label="Sản phẩm trong đơn hàng"]');
  await expect(previewList).toBeVisible();
  await expect(previewList.getByText(product.name, { exact: true })).toBeVisible();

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

  await placeOrderButton.click();
  await page.waitForURL(ORDER_URL_PATTERN);
  const orderCode = decodeURIComponent(new URL(page.url()).pathname.split("/").pop() ?? "");
  expect(orderCode).toMatch(/^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/);

  await expect(
    page.getByRole("heading", { level: 1, name: "Đơn hàng đã được tiếp nhận" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: orderCode })).toBeVisible();

  return orderCode;
}

async function openAdminOrder(
  page: Page,
  orderId: string,
  orderCode: string,
): Promise<Locator> {
  await loginAs(page, "admin", { next: "/admin/orders" });
  await expect(page.getByRole("heading", { level: 1, name: "Đơn hàng" })).toBeVisible();

  await page.locator("#order-query").fill(orderCode);
  await page.getByRole("button", { name: /^Lọc đơn hàng$/ }).click();
  await expect(page).toHaveURL(
    (url) => url.pathname === "/admin/orders" && url.searchParams.get("q") === orderCode,
  );

  const orderLink = page.locator(`a[href="/admin/orders/${orderId}"]:visible`).first();
  await expect(orderLink).toBeVisible();
  await expect(orderLink).toHaveText(orderCode);
  await orderLink.click();
  await page.waitForURL((url) => url.pathname === `/admin/orders/${orderId}`);

  await expect(page.getByRole("heading", { level: 1, name: "Chi tiết đơn hàng" })).toBeVisible();
  const statusSection = page.locator('section[aria-labelledby="order-actions-heading"]');
  await expect(statusSection).toBeVisible();
  return statusSection;
}

test.describe("T-502 — hủy đơn COD hoàn tồn kho, đơn shipping không hủy được", () => {
  test.describe.configure({ mode: "serial" });
  test.use({ navigationTimeout: 60_000, actionTimeout: 20_000 });

  let service: E2EServiceClient | null = null;
  let product: T502TestProduct | null = null;

  function requireService(): E2EServiceClient {
    if (!service) {
      throw new Error("E2E service client chưa được khởi tạo (beforeAll chưa chạy).");
    }
    return service;
  }

  function requireProduct(): T502TestProduct {
    if (!product) {
      throw new Error("Sản phẩm test T-502 chưa được tạo (beforeAll chưa chạy).");
    }
    return product;
  }

  test.beforeEach(() => {
    test.setTimeout(180_000);
  });

  test.beforeAll(async () => {
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);
    // Dọn dữ liệu còn sót từ lần chạy trước của chính spec này (chỉ prefix t502-cancel-).
    await cleanupT502Data(service, SCOPE);

    product = await createT502TestProduct(service, {
      scope: SCOPE,
      id: newE2EId(),
      price: PRODUCT_PRICE,
      stock: INITIAL_STOCK,
    });
    expect(await getT502ProductStock(service, product.id)).toBe(INITIAL_STOCK);
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupT502Data(service, SCOPE);
    const remaining = await countT502Remaining(service, SCOPE);
    expect(remaining).toEqual({
      orders: 0,
      products: 0,
      categories: 0,
      brands: 0,
      authUsers: 0,
    });
  });

  test("1) đặt COD (SL 2) → tồn kho giảm; admin hủy từ pending → tồn kho hoàn", async ({
    page,
  }) => {
    const db = requireService();
    const testProduct = requireProduct();
    const customer = buildCustomer();

    const orderCode = await placeCodOrder(page, testProduct, 2, customer);
    const order = await getOrderByCode(db, orderCode);
    if (!order) throw new Error(`Đơn ${orderCode} không được tạo trong DB.`);

    expect(order).toMatchObject({
      email: customer.email,
      orderStatus: "pending",
      paymentMethod: "cod",
      paymentStatus: "unpaid",
    });
    expect(order.items).toHaveLength(1);
    expect(order.items[0]).toMatchObject({
      productId: testProduct.id,
      quantity: 2,
    });
    await expect
      .poll(async () => getT502ProductStock(db, testProduct.id), { timeout: 25_000 })
      .toBe(INITIAL_STOCK - 2);

    const statusSection = await openAdminOrder(page, order.id, orderCode);
    await expect(statusSection.getByText("Chờ xác nhận", { exact: true })).toBeVisible();
    const cancelButton = statusSection.getByRole("button", {
      name: "Hủy đơn",
      exact: true,
    });
    await expect(cancelButton).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await cancelButton.click();

    await expect
      .poll(async () => getOrderStatus(db, orderCode), { timeout: 25_000 })
      .toBe("cancelled");
    await expect
      .poll(async () => getT502ProductStock(db, testProduct.id), { timeout: 25_000 })
      .toBe(INITIAL_STOCK);

    await expect(statusSection.getByText("Đã hủy", { exact: true })).toBeVisible();
    await expect(
      statusSection.getByRole("button", { name: "Hủy đơn", exact: true }),
    ).toHaveCount(0);
    await expect(statusSection.getByText(/không thể chuyển tiếp/)).toBeVisible();
  });

  test("2) đặt COD (SL 3) → admin xác nhận (pending→confirmed) rồi hủy từ confirmed → tồn kho hoàn", async ({
    page,
  }) => {
    const db = requireService();
    const testProduct = requireProduct();
    const customer = buildCustomer();

    const orderCode = await placeCodOrder(page, testProduct, 3, customer);
    const order = await getOrderByCode(db, orderCode);
    if (!order) throw new Error(`Đơn ${orderCode} không được tạo trong DB.`);
    expect(order.orderStatus).toBe("pending");
    expect(order.items[0]).toMatchObject({ productId: testProduct.id, quantity: 3 });
    await expect
      .poll(async () => getT502ProductStock(db, testProduct.id), { timeout: 25_000 })
      .toBe(INITIAL_STOCK - 3);

    const statusSection = await openAdminOrder(page, order.id, orderCode);
    await expect(statusSection.getByText("Chờ xác nhận", { exact: true })).toBeVisible();

    // pending → confirmed
    const confirmButton = statusSection.getByRole("button", {
      name: "Xác nhận đơn",
      exact: true,
    });
    await expect(confirmButton).toBeVisible();
    await confirmButton.click();
    await expect
      .poll(async () => getOrderStatus(db, orderCode), { timeout: 25_000 })
      .toBe("confirmed");
    await expect(statusSection.getByText("Đã xác nhận", { exact: true })).toBeVisible();
    await expect
      .poll(async () => getT502ProductStock(db, testProduct.id), { timeout: 25_000 })
      .toBe(INITIAL_STOCK - 3);

    // confirmed → cancelled (hoàn kho)
    const cancelButton = statusSection.getByRole("button", {
      name: "Hủy đơn",
      exact: true,
    });
    await expect(cancelButton).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await cancelButton.click();

    await expect
      .poll(async () => getOrderStatus(db, orderCode), { timeout: 25_000 })
      .toBe("cancelled");
    await expect
      .poll(async () => getT502ProductStock(db, testProduct.id), { timeout: 25_000 })
      .toBe(INITIAL_STOCK);
    await expect(statusSection.getByText("Đã hủy", { exact: true })).toBeVisible();
  });

  test("3) đơn ở shipping không có nút Hủy đơn và trạng thái/tồn kho giữ nguyên", async ({
    page,
  }) => {
    const db = requireService();
    const testProduct = requireProduct();
    const customer = buildCustomer();

    const orderCode = await placeCodOrder(page, testProduct, 1, customer);
    const order = await getOrderByCode(db, orderCode);
    if (!order) throw new Error(`Đơn ${orderCode} không được tạo trong DB.`);
    expect(order.orderStatus).toBe("pending");
    expect(order.items[0]).toMatchObject({ productId: testProduct.id, quantity: 1 });
    await expect
      .poll(async () => getT502ProductStock(db, testProduct.id), { timeout: 25_000 })
      .toBe(INITIAL_STOCK - 1);

    const statusSection = await openAdminOrder(page, order.id, orderCode);

    // pending → confirmed
    const confirmButton = statusSection.getByRole("button", {
      name: "Xác nhận đơn",
      exact: true,
    });
    await expect(confirmButton).toBeVisible();
    await confirmButton.click();
    await expect
      .poll(async () => getOrderStatus(db, orderCode), { timeout: 25_000 })
      .toBe("confirmed");

    // confirmed → shipping
    const shipButton = statusSection.getByRole("button", {
      name: "Bắt đầu giao hàng",
      exact: true,
    });
    await expect(shipButton).toBeVisible();
    await shipButton.click();
    await expect
      .poll(async () => getOrderStatus(db, orderCode), { timeout: 25_000 })
      .toBe("shipping");

    await expect(statusSection.getByText("Đang giao", { exact: true })).toBeVisible();
    await expect(
      statusSection.getByRole("button", { name: "Đánh dấu đã giao", exact: true }),
    ).toBeVisible();
    // Không có nút hủy ở trạng thái shipping.
    await expect(
      statusSection.getByRole("button", { name: "Hủy đơn", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Hủy đơn", exact: true }),
    ).toHaveCount(0);

    // Trạng thái đơn và tồn kho giữ nguyên (hàng đang đi giao).
    const latest = await getOrderByCode(db, orderCode);
    expect(latest?.orderStatus).toBe("shipping");
    expect(await getT502ProductStock(db, testProduct.id)).toBe(INITIAL_STOCK - 1);
  });
});
