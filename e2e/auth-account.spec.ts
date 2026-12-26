import { test, expect as baseExpect, type Page } from "@playwright/test";
import { ensureE2EAccount, getAccountSpec } from "./helpers/auth";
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
  findT502AuthUserByEmail,
  T502_PREFIX,
  type T502TestProduct,
} from "./helpers/t502";

const expect = baseExpect.configure({ timeout: 20_000 });

test.use({ navigationTimeout: 60_000, actionTimeout: 20_000 });
test.beforeEach(() => {
  test.setTimeout(180_000);
});

const ORDER_URL_PATTERN = /\/order\/AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/;
const FULL_NAME = "Nguyễn Văn A";
const PASSWORD = "T502Auth!Pass123";
const PHONE = "0912345678";
const PRODUCT_PRICE = 199_000;
const INITIAL_STOCK = 5;

/**
 * Email đăng ký/đăng nhập test. Supabase Auth từ chối TLD/domain minh họa
 * (`.test`, `example.com` → `email_address_invalid`); dùng domain công khai
 * mailinator.com nhưng tài khoản luôn bị xoá ở cleanup (prefix `t502-`).
 * Lưu ý: test project phải tắt "Confirm email" (D-022) để signUp trả session.
 */
function buildEmail(scope: string, id: string): string {
  return `${scope}${id}@mailinator.com`;
}

async function loginWithCredentials(
  page: Page,
  email: string,
  password: string,
  nextPath: string = "/account",
): Promise<void> {
  const loginUrl =
    nextPath === "/account" ? "/login" : `/login?next=${encodeURIComponent(nextPath)}`;

  await page.goto(loginUrl);
  await expect(page).toHaveURL((url) => url.pathname === "/login");
  const loginForm = page.locator("form:has(#login-email)").filter({ visible: true });
  await expect(loginForm).toHaveCount(1);
  await loginForm.locator("#login-email").fill(email);
  await loginForm.locator("#login-password").fill(password);
  await loginForm.getByRole("button", { name: /^ĐĂNG NHẬP$/i }).click();
  await page.waitForURL((url) => url.pathname === nextPath);
  await expect(page.getByRole("heading", { level: 1, name: "Không gian cá nhân" })).toBeVisible();
}

async function expectRootNotFound(page: Page): Promise<void> {
  await expect(page.getByText(/404\s*\/\s*KHÔNG TÌM THẤY/).first()).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: "Trang này chưa được tìm thấy.", exact: true }),
  ).toBeVisible();
}

async function expectEmptyScope(service: E2EServiceClient, scope: string): Promise<void> {
  const remaining = await countT502Remaining(service, scope);
  expect(remaining).toEqual({
    orders: 0,
    products: 0,
    categories: 0,
    brands: 0,
    authUsers: 0,
  });
}

/**
 * Tạo tài khoản khách đã xác nhận email bằng service role (chỉ dùng cho test
 * cô lập đơn/guard — test đăng ký qua UI nằm riêng ở describe đầu).
 */
async function createConfirmedCustomer(
  service: E2EServiceClient,
  scope: string,
  id: string,
): Promise<{ id: string; email: string }> {
  const email = buildEmail(scope, id);
  const { data, error } = await service.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: FULL_NAME },
  });
  if (error || !data.user) {
    throw new Error(`Không tạo được tài khoản khách test T-502: ${error?.message ?? "missing user"}`);
  }

  const { data: updatedProfile, error: profileError } = await service
    .from("profiles")
    .update({ full_name: FULL_NAME, role: "customer" })
    .eq("id", data.user.id)
    .select("id")
    .maybeSingle();
  if (profileError) {
    throw new Error(`Không đồng bộ được profile khách test T-502: ${profileError.message}`);
  }
  if (!updatedProfile) {
    const { error: upsertError } = await service.from("profiles").upsert(
      { id: data.user.id, full_name: FULL_NAME, role: "customer" },
      { onConflict: "id" },
    );
    if (upsertError) {
      throw new Error(`Không tạo được profile khách test T-502: ${upsertError.message}`);
    }
  }

  return { id: data.user.id, email };
}

test.describe("T-502 — auth-account: đăng ký tài khoản mới, đăng xuất và đăng nhập lại", () => {
  const scope = `${T502_PREFIX}auth-reg-`;
  const runId = newE2EId();
  const email = buildEmail(scope, runId);

  let service: E2EServiceClient | null = null;

  function requireService(): E2EServiceClient {
    if (!service) {
      throw new Error("E2E service client chưa được khởi tạo (beforeAll chưa chạy).");
    }
    return service;
  }

  test.beforeAll(async () => {
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);
    // Dọn dữ liệu còn sót từ lần chạy trước của chính spec này (chỉ prefix scope).
    await cleanupT502Data(service, scope);
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupT502Data(service, scope);
    await expectEmptyScope(service, scope);
  });

  test("1) đăng ký tài khoản mới → vào /account → đăng xuất → đăng nhập lại", async ({
    page,
  }) => {
    const db = requireService();

    await page.goto("/register");
    const registerForm = page.locator("form:has(#register-email)").filter({ visible: true });
    await expect(registerForm).toHaveCount(1);
    await registerForm.locator("#register-full-name").fill(FULL_NAME);
    await registerForm.locator("#register-email").fill(email);
    await registerForm.locator("#register-password").fill(PASSWORD);
    await registerForm.locator("#register-confirm-password").fill(PASSWORD);
    await registerForm.getByRole("button", { name: "TẠO TÀI KHOẢN", exact: true }).click();

    // Chờ hoặc điều hướng sang /account hoặc alert lỗi trong form (giống loginAs)
    // để báo lỗi cấu hình env rõ ràng thay vì timeout chung chung.
    const registerAlert = registerForm.locator('[role="alert"]').first();
    const registerOutcome = await Promise.race([
      page
        .waitForURL((url) => url.pathname === "/account", { timeout: 25_000 })
        .then(() => "navigated" as const),
      registerAlert
        .waitFor({ state: "visible", timeout: 25_000 })
        .then(() => "alert" as const),
    ]).catch(() => "timeout" as const);

    if (registerOutcome === "alert") {
      const alertText = (await registerAlert.innerText()).trim();
      throw new Error(
        `Đăng ký không chuyển tới /account: "${alertText}" — kiểm tra Supabase test project đã tắt "Confirm email" (D-022) chưa.`,
      );
    }
    if (registerOutcome === "timeout") {
      throw new Error(
        "Đăng ký không chuyển tới /account sau 25 giây — kiểm tra env test (D-031) / Confirm email OFF (D-022).",
      );
    }

    await expect(page.getByRole("heading", { level: 1, name: "Không gian cá nhân" })).toBeVisible();
    await expect(page.locator("#profile-email")).toHaveValue(email);
    await expect(page.locator("#profile-full-name")).toHaveValue(FULL_NAME);

    await expect
      .poll(async () => (await findT502AuthUserByEmail(db, email))?.id ?? null, {
        timeout: 25_000,
      })
      .not.toBeNull();

    // Đăng xuất qua UI → về trang chủ; /account phải yêu cầu đăng nhập lại.
    await page
      .getByRole("button", { name: "ĐĂNG XUẤT", exact: true })
      .filter({ visible: true })
      .click();
    await page.waitForURL((url) => url.pathname === "/");
    // Route trước có thể còn trong DOM (ẩn) — chỉ chắc chắn nút không còn hiển thị.
    await expect(
      page
        .getByRole("button", { name: "ĐĂNG XUẤT", exact: true })
        .filter({ visible: true }),
    ).toHaveCount(0);

    await page.goto("/account");
    await page.waitForURL(
      (url) => url.pathname === "/login" && url.searchParams.get("next") === "/account",
    );

    // Đăng nhập lại bằng tài khoản vừa đăng ký.
    const loginForm = page.locator("form:has(#login-email)").filter({ visible: true });
    await expect(loginForm).toHaveCount(1);
    await loginForm.locator("#login-email").fill(email);
    await loginForm.locator("#login-password").fill(PASSWORD);
    await loginForm.getByRole("button", { name: /^ĐĂNG NHẬP$/i }).click();
    await page.waitForURL((url) => url.pathname === "/account");
    await expect(page.getByRole("heading", { level: 1, name: "Không gian cá nhân" })).toBeVisible();
    await expect(page.locator("#profile-email")).toHaveValue(email);
    await expect(page.locator("#profile-full-name")).toHaveValue(FULL_NAME);
  });
});

test.describe("T-502 — auth-account: user B không xem được đơn của user A", () => {
  const scope = `${T502_PREFIX}auth-order-`;
  const runId = newE2EId();
  const address = `T502 Dia chi ${runId}, 123 Duong Kiem Thu, Quan 1, TP.HCM`;

  let service: E2EServiceClient | null = null;
  let product: T502TestProduct | null = null;
  let userA: { id: string; email: string } | null = null;

  function requireService(): E2EServiceClient {
    if (!service) {
      throw new Error("E2E service client chưa được khởi tạo (beforeAll chưa chạy).");
    }
    return service;
  }

  test.beforeAll(async () => {
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);

    // Tài khoản E2E user (dùng làm user B) idempotent — không xóa khi cleanup.
    const userB = await ensureE2EAccount("user");
    expect(userB.role).toBe("user");

    await cleanupT502Data(service, scope);

    product = await createT502TestProduct(service, {
      scope,
      id: newE2EId(),
      price: PRODUCT_PRICE,
      stock: INITIAL_STOCK,
    });
    userA = await createConfirmedCustomer(service, scope, newE2EId());
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupT502Data(service, scope);
    await expectEmptyScope(service, scope);
  });

  test("2) user A thấy đơn của mình trong /account/orders; user B không xem được /account/orders/[id] (UI 404)", async ({
    page,
  }) => {
    const db = requireService();
    if (!product || !userA) {
      throw new Error("beforeAll chưa tạo đủ dữ liệu test T-502.");
    }

    await loginWithCredentials(page, userA.email, PASSWORD);

    // User A đặt đơn COD qua UI (đã đăng nhập → đơn gắn user_id của A).
    await page.goto(`/product/${product.slug}`);
    await expect(
      page.getByRole("heading", { level: 1, name: product.name, exact: true }),
    ).toBeVisible();
    const addForm = page.locator(`form[aria-label="Thêm ${product.name} vào giỏ hàng"]:visible`);
    await expect(addForm).toBeVisible();
    await addForm.getByRole("button", { name: "Thêm vào giỏ hàng", exact: true }).click();
    const cartLink = addForm.getByRole("link", { name: /Xem giỏ hàng/ });
    await expect(cartLink).toBeVisible();
    await cartLink.click();

    await page.waitForURL((url) => url.pathname === "/cart");
    await expect(page.getByRole("heading", { level: 1, name: "Giỏ hàng" })).toBeVisible();
    await page.getByRole("link", { name: "Tiến hành thanh toán", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/checkout");
    await expect(page.getByRole("heading", { level: 1, name: "Thanh toán" })).toBeVisible();

    const previewList = page.locator('ul[aria-label="Sản phẩm trong đơn hàng"]');
    await expect(previewList).toBeVisible();
    await expect(previewList.getByText(product.name, { exact: true })).toBeVisible();
    const placeOrderButton = page.getByRole("button", { name: /^Đặt hàng$/ });
    await expect(placeOrderButton).toBeEnabled();

    await page.locator("#checkout-customer-name").fill(FULL_NAME);
    await page.locator("#checkout-phone").fill(PHONE);
    await page.locator("#checkout-email").fill(userA.email);
    await page.locator("#checkout-shipping-address").fill(address);
    const codRadio = page.locator('input[name="paymentMethod"][value="cod"]');
    await codRadio.check();
    await placeOrderButton.click();

    await page.waitForURL(ORDER_URL_PATTERN);
    const orderCode = decodeURIComponent(new URL(page.url()).pathname.split("/").pop() ?? "");
    expect(orderCode).toMatch(/^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/);
    const order = await getOrderByCode(db, orderCode);
    if (!order) throw new Error(`Đơn ${orderCode} của user A không được tạo trong DB.`);

    expect(order).toMatchObject({
      userId: userA.id,
      email: userA.email,
      orderStatus: "pending",
      paymentMethod: "cod",
    });
    expect(order.items).toHaveLength(1);
    expect(order.items[0]).toMatchObject({ productId: product.id, quantity: 1 });

    // User A xem được đơn của mình.
    await page.goto("/account/orders");
    await expect(page.getByRole("heading", { level: 2, name: "Đơn hàng của tôi" })).toBeVisible();
    const myOrderLink = page.locator(`a[href="/account/orders/${order.id}"]`).filter({
      visible: true,
    });
    await expect(myOrderLink).toHaveCount(1);
    await expect(myOrderLink).toHaveText(orderCode);
    await myOrderLink.click();
    await page.waitForURL((url) => url.pathname === `/account/orders/${order.id}`);
    await expect(page.getByRole("heading", { level: 2, name: "Thông tin đơn hàng" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: orderCode })).toBeVisible();
    await expect(page.getByText(product.name, { exact: true }).first()).toBeVisible();

    // Đăng xuất A, xác nhận đã thoát phiên.
    await page
      .getByRole("button", { name: "ĐĂNG XUẤT", exact: true })
      .filter({ visible: true })
      .click();
    await page.waitForURL((url) => url.pathname === "/");
    await page.goto("/account");
    await page.waitForURL(
      (url) => url.pathname === "/login" && url.searchParams.get("next") === "/account",
    );

    // User B (tài khoản E2E user) không xem được đơn của A.
    const userB = getAccountSpec("user");
    await loginWithCredentials(page, userB.email, userB.password, "/account/orders");
    await expect(page.getByRole("heading", { level: 2, name: "Đơn hàng của tôi" })).toBeVisible();
    await expect(
      page.locator(`a[href="/account/orders/${order.id}"]`).filter({ visible: true }),
    ).toHaveCount(0);
    await expect(page.getByText(orderCode, { exact: true })).toHaveCount(0);

    await page.goto(`/account/orders/${order.id}`);
    await expectRootNotFound(page);
    await expect(page).toHaveURL((url) => url.pathname === `/account/orders/${order.id}`);
    await expect(
      page.getByRole("heading", { level: 2, name: "Thông tin đơn hàng" }),
    ).toHaveCount(0);
    await expect(page.getByText(orderCode, { exact: true })).toHaveCount(0);
  });
});

test.describe("T-502 — auth-account: customer vào /admin bị chặn (UI 404)", () => {
  const scope = `${T502_PREFIX}auth-guard-`;

  let service: E2EServiceClient | null = null;
  let customer: { id: string; email: string } | null = null;

  function requireService(): E2EServiceClient {
    if (!service) {
      throw new Error("E2E service client chưa được khởi tạo (beforeAll chưa chạy).");
    }
    return service;
  }

  test.beforeAll(async () => {
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);
    await cleanupT502Data(service, scope);
    customer = await createConfirmedCustomer(service, scope, newE2EId());
  });

  test.afterAll(async () => {
    if (!service) return;
    await cleanupT502Data(service, scope);
    await expectEmptyScope(service, scope);
  });

  test("3) customer vào /admin → UI 404 (không vào khu quản trị)", async ({ page }) => {
    requireService();
    if (!customer) {
      throw new Error("beforeAll chưa tạo tài khoản khách test T-502.");
    }

    await loginWithCredentials(page, customer.email, PASSWORD);

    await page.goto("/admin");
    await expectRootNotFound(page);
    await expect(page).toHaveURL((url) => url.pathname === "/admin");
    await expect(page.getByRole("link", { name: "Về trang chủ", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toHaveCount(0);
  });
});
