import path from "node:path";
import { test, expect as baseExpect } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import {
  createE2EServiceClient,
  newE2EId,
  requireE2EEnv,
  type E2EServiceClient,
} from "./helpers/env";
import {
  cleanupT502Data,
  countT502Remaining,
  findT502ProductBySlug,
  getT502ProductActive,
  T502_PREFIX,
} from "./helpers/t502";

const expect = baseExpect.configure({ timeout: 20_000 });

const SCOPE = `${T502_PREFIX}prod-`;
const FIXTURE_PNG = path.join(
  process.cwd(),
  "e2e",
  "fixtures",
  "sample-product.png",
);
const IMAGE_ALT = "Ảnh sản phẩm T502";
const T502_DESCRIPTION = "Sản phẩm kiểm thử T-502 cho luồng quản trị.";

const runId = newE2EId();

const state = {
  categoryName: `T502 Danh mục ${runId}`,
  categorySlug: `${SCOPE}cat-${runId}`,
  brandName: `T502 Thương hiệu ${runId}`,
  brandSlug: `${SCOPE}brand-${runId}`,
  productName: `T502 Sản phẩm ${runId}`,
  productSlug: `${SCOPE}product-${runId}`,
  invalidName: `T502 Sản phẩm lỗi giá ${runId}`,
  invalidSlug: `${SCOPE}invalid-${runId}`,
  productId: "",
};

test.describe("T-502 — admin tạo danh mục/thương hiệu/sản phẩm, chặn sale ≥ giá, ẩn sản phẩm", () => {
  test.describe.configure({ mode: "serial" });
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
    const env = requireE2EEnv();
    service = createE2EServiceClient(env);
    // Dọn dữ liệu còn sót từ lần chạy trước của chính spec này (chỉ prefix t502-prod-).
    await cleanupT502Data(service, SCOPE);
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

  test("1) admin tạo danh mục/thương hiệu/sản phẩm qua UI kèm ảnh + specs + giá/sale; hiện trên /shop và /product/[slug]", async ({
    page,
  }) => {
    const db = requireService();

    // --- Danh mục ---
    await loginAs(page, "admin", { next: "/admin/categories" });
    await expect(page.getByRole("heading", { level: 1, name: "Danh mục" })).toBeVisible();
    await page.getByRole("button", { name: "THÊM DANH MỤC", exact: true }).click();

    const categoryDialog = page.getByRole("dialog");
    await expect(categoryDialog).toBeVisible();
    await categoryDialog.locator("#category-name").fill(state.categoryName);
    await categoryDialog.locator("#category-slug").fill(state.categorySlug);
    await categoryDialog
      .getByRole("button", { name: "TẠO DANH MỤC", exact: true })
      .click();
    await expect(categoryDialog).toBeHidden();

    const categoryList = page.locator('ul[aria-label="Danh sách danh mục"]');
    const categoryItem = categoryList.locator("li").filter({ hasText: state.categoryName });
    await expect(categoryItem).toBeVisible();
    await expect(
      categoryItem.getByRole("heading", { level: 3, name: state.categoryName, exact: true }),
    ).toBeVisible();
    await expect(categoryItem.getByText(`/${state.categorySlug}`, { exact: true })).toBeVisible();

    // --- Thương hiệu ---
    await page.goto("/admin/brands");
    await expect(page.getByRole("heading", { level: 1, name: "Thương hiệu" })).toBeVisible();
    await page.getByRole("button", { name: "THÊM THƯƠNG HIỆU", exact: true }).click();

    const brandDialog = page.getByRole("dialog");
    await expect(brandDialog).toBeVisible();
    await brandDialog.locator("#brand-name").fill(state.brandName);
    await brandDialog.locator("#brand-slug").fill(state.brandSlug);
    await brandDialog
      .getByRole("button", { name: "TẠO THƯƠNG HIỆU", exact: true })
      .click();
    await expect(brandDialog).toBeHidden();

    const brandList = page.locator('ul[aria-label="Danh sách thương hiệu"]');
    const brandItem = brandList.locator("li").filter({ hasText: state.brandName });
    await expect(brandItem).toBeVisible();
    await expect(
      brandItem.getByRole("heading", { level: 3, name: state.brandName, exact: true }),
    ).toBeVisible();
    await expect(brandItem.getByText(`/${state.brandSlug}`, { exact: true })).toBeVisible();

    // --- Sản phẩm ---
    await page.goto("/admin/products");
    await expect(page.getByRole("heading", { level: 1, name: "Sản phẩm" })).toBeVisible();
    await page.locator('a[href="/admin/products/new"]').first().click();
    await page.waitForURL((url) => url.pathname === "/admin/products/new");
    await expect(page.getByRole("heading", { level: 1, name: "Thêm sản phẩm" })).toBeVisible();

    // Scope mọi trường vào form sản phẩm: Next 16 giữ DOM route trước (đã ẩn)
    // nên `#product-category` của bộ lọc `/admin/products` vẫn có thể còn trong DOM.
    const productForm = page.locator("form:has(#product-name)");
    await expect(productForm).toBeVisible();

    await productForm.locator("#product-name").fill(state.productName);
    await productForm.locator("#product-slug").fill(state.productSlug);
    await productForm.locator("#product-description").fill(T502_DESCRIPTION);
    await productForm.locator("#product-category").selectOption({ label: state.categoryName });
    await productForm.locator("#product-brand").selectOption({ label: state.brandName });
    await productForm.locator("#product-price").fill("1250000");
    await productForm.locator("#product-sale-price").fill("990000");
    await productForm.locator("#product-stock").fill("12");

    // Thông số kỹ thuật: 2 dòng.
    await productForm.locator("#specs-add").click();
    await expect(productForm.locator("#spec-key-spec-1")).toBeVisible();
    await productForm.locator("#spec-key-spec-1").fill("Kết nối");
    await productForm.locator("#spec-value-spec-1").fill("USB-C");
    await productForm.locator("#specs-add").click();
    await expect(productForm.locator("#spec-key-spec-2")).toBeVisible();
    await productForm.locator("#spec-key-spec-2").fill("Trọng lượng");
    await productForm.locator("#spec-value-spec-2").fill("58 g");

    // Ảnh sản phẩm từ fixture PNG.
    await productForm.locator("#product-images-input").setInputFiles(FIXTURE_PNG);
    await expect(productForm.locator("#product-image-alt-0")).toBeVisible();
    await expect(
      productForm.locator('ul[aria-label="Danh sách ảnh sản phẩm"] li'),
    ).toHaveCount(1);
    await productForm.locator("#product-image-alt-0").fill(IMAGE_ALT);

    const submitProduct = productForm.getByRole("button", {
      name: "TẠO SẢN PHẨM",
      exact: true,
    });
    await expect(submitProduct).toBeEnabled();
    await submitProduct.click();
    await page.waitForURL((url) => url.pathname === "/admin/products");

    // Đối chiếu DB: sản phẩm, ảnh, specs, giá/sale, danh mục/thương hiệu đã lưu.
    await expect
      .poll(async () => (await findT502ProductBySlug(db, state.productSlug))?.id ?? null, {
        timeout: 25_000,
      })
      .not.toBeNull();
    const saved = await findT502ProductBySlug(db, state.productSlug);
    if (!saved) {
      throw new Error(`Không tìm thấy sản phẩm "${state.productSlug}" trong DB sau khi lưu.`);
    }
    state.productId = saved.id;

    const { data: categoryRow, error: categoryError } = await db
      .from("categories")
      .select("id")
      .eq("slug", state.categorySlug)
      .maybeSingle();
    expect(categoryError).toBeNull();
    const { data: brandRow, error: brandError } = await db
      .from("brands")
      .select("id")
      .eq("slug", state.brandSlug)
      .maybeSingle();
    expect(brandError).toBeNull();

    expect(saved).toMatchObject({
      name: state.productName,
      slug: state.productSlug,
      description: T502_DESCRIPTION,
      categoryId: categoryRow?.id ?? "",
      brandId: brandRow?.id ?? null,
      price: 1_250_000,
      salePrice: 990_000,
      stock: 12,
      isActive: true,
      specs: { "Kết nối": "USB-C", "Trọng lượng": "58 g" },
    });
    expect(saved.images).toHaveLength(1);
    expect(saved.images[0]).toMatchObject({ alt: IMAGE_ALT, sortOrder: 0 });
    expect(saved.images[0]?.storagePath.startsWith("products/")).toBe(true);

    const adminRow = page.locator("table tbody tr").filter({ hasText: state.productName });
    await expect(adminRow).toBeVisible();
    await expect(adminRow.getByText("Đang hiển thị", { exact: true })).toBeVisible();

    // Hiện trên /shop qua bộ lọc tìm kiếm.
    await page.goto("/shop");
    await expect(page.getByRole("heading", { level: 1, name: "Cửa hàng" })).toBeVisible();
    await page.locator("#shop-q:visible").fill(state.productName);
    await page.getByRole("button", { name: /^Áp dụng$/ }).click();
    await page.waitForURL(
      (url) => url.pathname === "/shop" && url.searchParams.get("q") === state.productName,
    );
    const shopLink = page.locator(`a[href="/product/${state.productSlug}"]`).first();
    await expect(shopLink).toBeVisible();
    await expect(
      shopLink.getByRole("heading", { name: state.productName, exact: true }),
    ).toBeVisible();

    // Trang chi tiết sản phẩm.
    await shopLink.click();
    await page.waitForURL((url) => url.pathname === `/product/${state.productSlug}`);
    await expect(
      page.getByRole("heading", { level: 1, name: state.productName, exact: true }),
    ).toBeVisible();
    await expect(page.getByText(/990\.000 ₫/).first()).toBeVisible();
    await expect(page.getByText(/1\.250\.000 ₫/).first()).toBeVisible();
    await expect(page.getByAltText(IMAGE_ALT).first()).toBeVisible();

    const specsSection = page.locator('section[aria-labelledby="product-specs-heading"]');
    await expect(specsSection).toBeVisible();
    await expect(specsSection.getByText("Kết nối", { exact: true })).toBeVisible();
    await expect(specsSection.getByText("USB-C", { exact: true })).toBeVisible();
    await expect(specsSection.getByText("Trọng lượng", { exact: true })).toBeVisible();
    await expect(specsSection.getByText("58 g", { exact: true })).toBeVisible();
  });

  test("2) sale_price ≥ price bị chặn: lỗi UI, vẫn ở form, không lưu DB", async ({ page }) => {
    const db = requireService();

    await loginAs(page, "admin", { next: "/admin/products/new" });
    await expect(page.getByRole("heading", { level: 1, name: "Thêm sản phẩm" })).toBeVisible();

    const productForm = page.locator("form:has(#product-name)");
    await expect(productForm).toBeVisible();

    await productForm.locator("#product-name").fill(state.invalidName);
    await productForm.locator("#product-slug").fill(state.invalidSlug);
    await productForm.locator("#product-category").selectOption({ label: state.categoryName });
    await productForm.locator("#product-price").fill("1500000");
    await productForm.locator("#product-stock").fill("5");
    await productForm.locator("#specs-add").click();
    await expect(productForm.locator("#spec-key-spec-1")).toBeVisible();
    await productForm.locator("#spec-key-spec-1").fill("Kết nối");
    await productForm.locator("#spec-value-spec-1").fill("USB-C");

    const saleInput = productForm.locator("#product-sale-price");
    const saleError = productForm.locator("#product-sale-price-error");
    const formAlert = productForm
      .locator('p[role="alert"]')
      .filter({ hasText: "Vui lòng kiểm tra lại các trường được đánh dấu." });
    const submit = productForm.getByRole("button", { name: "TẠO SẢN PHẨM", exact: true });

    // sale_price = price (bằng giá gốc).
    await saleInput.fill("1500000");
    await submit.click();
    await expect(saleError).toBeVisible();
    await expect(saleError).toContainText("Giá khuyến mãi");
    await expect(formAlert).toHaveCount(1);
    await expect(formAlert).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/products/new");

    // sale_price > price (lớn hơn giá gốc).
    await saleInput.fill("1500001");
    await submit.click();
    await expect(saleError).toBeVisible();
    await expect(saleError).toContainText("Giá khuyến mãi");
    await expect(formAlert).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === "/admin/products/new");

    const invalid = await findT502ProductBySlug(db, state.invalidSlug);
    expect(invalid).toBeNull();
  });

  test("3) ẩn sản phẩm qua UI → /product/[slug] hiện UI 404 sản phẩm", async ({ page }) => {
    const db = requireService();
    if (!state.productId) {
      throw new Error("Test 1 chưa tạo sản phẩm — không thể chạy bước ẩn sản phẩm.");
    }

    await loginAs(page, "admin", { next: "/admin/products" });
    const row = page.locator("table tbody tr").filter({ hasText: state.productName });
    await expect(row).toBeVisible();
    await expect(row.getByText("Đang hiển thị", { exact: true })).toBeVisible();

    const hideButton = row.getByRole("button", {
      name: `Ẩn ${state.productName}`,
      exact: true,
    });
    await expect(hideButton).toBeVisible();
    await hideButton.click();

    await expect
      .poll(async () => getT502ProductActive(db, state.productId), { timeout: 25_000 })
      .toBe(false);
    await expect(row.getByText("Đang ẩn", { exact: true })).toBeVisible();

    await page.goto(`/product/${state.productSlug}`);
    await expect(
      page.getByRole("heading", { level: 1, name: "Không tìm thấy sản phẩm.", exact: true }),
    ).toBeVisible();
    await expect(page.getByText(/404\s*\/\s*KHÔNG TÌM THẤY SẢN PHẨM/)).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: state.productName, exact: true }),
    ).toHaveCount(0);
  });
});
