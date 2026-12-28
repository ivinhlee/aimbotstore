import path from "node:path";
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { createE2EServiceClient, newE2EId, requireE2EEnv } from "./helpers/env";

test.use({ actionTimeout: 15_000 });

test("T-804 — lưu, mua và lưu lại hai biến thể cùng sản phẩm", async ({ page, browser, baseURL }) => {
  test.setTimeout(180_000);
  const db = createE2EServiceClient(requireE2EEnv());
  const slug = `t804-variants-${newE2EId()}`;
  const name = `Bàn phím ${slug}`;
  const email = `${slug}@example.test`;
  const imageAlt = `Ảnh ${name}`;
  const whiteImageAlt = `Ảnh trắng ${name}`;
  const uploadedPaths = new Set<string>();
  const category = await db.from("categories").insert({ name, slug }).select("id").single();
  if (category.error) throw category.error;

  try {
    await loginAs(page, "admin", { next: "/admin/products/new" });
    const form = page.locator("form:has(#product-name)");
    await form.locator("#product-name").fill(name);
    await form.locator("#product-slug").fill(slug);
    await form.locator("#product-category").selectOption(category.data.id);
    await form.locator("#product-price").fill("800000");
    await form.locator("#specs-add").click();
    await form.locator("#spec-key-spec-1").fill("Kết nối");
    await form.locator("#spec-value-spec-1").fill("USB-C");
    await form.getByRole("button", { name: /Thêm nhóm/ }).click();
    await form.getByLabel("Tên nhóm 1", { exact: true }).fill("Màu");
    await form.getByLabel("Giá trị 1 nhóm 1", { exact: true }).fill("Đen");
    await form.getByRole("button", { name: /Thêm giá trị/ }).click();
    await form.getByLabel("Giá trị 2 nhóm 1", { exact: true }).fill("Trắng");
    await form.getByRole("button", { name: /Thêm nhóm/ }).click();
    await form.getByLabel("Tên nhóm 2", { exact: true }).fill("Switch");
    await form.getByLabel("Giá trị 1 nhóm 2", { exact: true }).fill("Red");
    await form.getByRole("group", { name: "NHÓM 2" }).getByRole("button", { name: /Thêm giá trị/ }).click();
    await form.getByLabel("Giá trị 2 nhóm 2", { exact: true }).fill("Brown");
    await form.getByLabel("Tồn kho Đen · Red", { exact: true }).fill("5");
    await form.getByLabel("Tồn kho Trắng · Brown", { exact: true }).fill("4");
    const imageFixture = path.join(process.cwd(), "e2e", "fixtures", "sample-product.png");
    await form.locator("#product-images-input").setInputFiles([imageFixture, imageFixture]);
    await form.locator("#product-image-alt-0").fill(imageAlt);
    await form.locator("#product-image-alt-1").fill(whiteImageAlt);
    const whiteImage = form.getByLabel("Ảnh của Trắng nhóm 1", { exact: true });
    for (const option of await whiteImage.locator("option").all()) {
      const value = await option.getAttribute("value");
      if (value?.startsWith("products/")) uploadedPaths.add(value);
    }
    await whiteImage.selectOption({ label: `Ảnh 2 · ${whiteImageAlt}` });
    await form.getByRole("button", { name: /^Tạo sản phẩm$/i }).click();
    await page.waitForURL((url) => url.pathname === "/admin/products");

    const saved = await db.from("products").select("id, stock").eq("slug", slug).single();
    if (saved.error) throw saved.error;
    expect(saved.data.stock).toBe(9);
    await page.goto(`/admin/products/${saved.data.id}`);
    await expect(form.getByLabel("Tên nhóm 2", { exact: true })).toHaveValue("Switch");
    await expect(form.getByLabel("Tồn kho Trắng · Brown", { exact: true })).toHaveValue("4");

    const shopper = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 } });
    try {
      const shop = await shopper.newPage();
      await shop.goto(`/product/${slug}`);
      const mainGalleryImage = shop.locator("img:not(ul img)");
      const image = shop.getByAltText(imageAlt, { exact: true }).and(mainGalleryImage);
      await expect(image).toBeVisible();
      const expectSquare = async () => {
        await expect.poll(async () => {
          const box = await image.boundingBox();
          return box ? Math.abs(box.width - box.height) : Infinity;
        }).toBeLessThan(2);
        await expect.poll(() => shop.evaluate(() =>
          document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )).toBeLessThan(2);
      };
      await expectSquare();
      await shop.setViewportSize({ width: 1440, height: 960 });
      await expectSquare();

      const colors = shop.getByRole("group", { name: "Màu" });
      const switches = shop.getByRole("group", { name: "Switch" });
      const add = shop.getByRole("button", { name: "Thêm vào giỏ hàng" });
      await expect(colors.getByRole("button", { name: "Đen", exact: true })).toHaveAttribute("aria-pressed", "true");
      await expect(switches.getByRole("button", { name: "Red", exact: true })).toHaveAttribute("aria-pressed", "true");
      await expect(switches.getByRole("button", { name: "Brown", exact: true })).toBeDisabled();
      await add.click();
      await expect(shop.getByText("Đã thêm 1 sản phẩm vào giỏ hàng.")).toBeVisible();
      await colors.getByRole("button", { name: "Trắng", exact: true }).click();
      await expect(shop.getByAltText(whiteImageAlt, { exact: true }).and(mainGalleryImage)).toBeVisible();
      await expect(switches.getByRole("button", { name: "Brown", exact: true })).toHaveAttribute("aria-pressed", "true");
      await expect(switches.getByRole("button", { name: "Red", exact: true })).toBeDisabled();
      await shop.getByRole("button", { name: "Tăng số lượng", exact: true }).click();
      await add.click();
      await expect(shop.getByText("Đã thêm 2 sản phẩm vào giỏ hàng.")).toBeVisible();
      await shop.goto("/cart");
      await shop.reload();

      const blackLabel = "Màu: Đen · Switch: Red";
      const whiteLabel = "Màu: Trắng · Switch: Brown";
      const cart = shop.getByRole("list", { name: "Sản phẩm trong giỏ hàng" });
      await expect(cart.getByRole("listitem")).toHaveCount(2);
      await expect(cart.getByRole("listitem").filter({ hasText: blackLabel }).getByRole("spinbutton")).toHaveValue("1");
      await expect(cart.getByRole("listitem").filter({ hasText: whiteLabel }).getByRole("spinbutton")).toHaveValue("2");
      await shop.getByRole("link", { name: "Tiến hành thanh toán" }).click();
      const checkout = shop.getByRole("list", { name: "Sản phẩm trong đơn hàng" });
      await expect(checkout.getByText(blackLabel, { exact: true })).toBeVisible();
      await expect(checkout.getByText(whiteLabel, { exact: true })).toBeVisible();
      await shop.locator("#checkout-customer-name").fill("Khách kiểm thử");
      await shop.locator("#checkout-phone").fill("0912345678");
      await shop.locator("#checkout-email").fill(email);
      await shop.locator("#checkout-shipping-address").fill("12 Nguyễn Huệ, Quận 1, TP.HCM");
      await shop.locator('input[name="paymentMethod"][value="cod"]').check();
      await shop.getByRole("button", { name: "Đặt hàng", exact: true }).click();
      const confirmation = shop.getByRole("article");
      await expect(confirmation.getByText(blackLabel, { exact: true })).toBeVisible();
      await expect(confirmation.getByText(whiteLabel, { exact: true })).toBeVisible();

      const order = await db.from("orders")
        .select("subtotal, order_items(variant_id, variant_label, quantity, product_price)")
        .eq("email", email).single();
      if (order.error) throw order.error;
      expect(order.data.subtotal).toBe(2_400_000);
      expect(order.data.order_items).toEqual(expect.arrayContaining([
        expect.objectContaining({ variant_id: expect.any(String), variant_label: blackLabel, quantity: 1, product_price: 800_000 }),
        expect.objectContaining({ variant_id: expect.any(String), variant_label: whiteLabel, quantity: 2, product_price: 800_000 }),
      ]));
      expect(order.data.order_items).toHaveLength(2);
    } finally {
      await shopper.close();
    }
  } finally {
    const orders = await db.from("orders").delete().eq("email", email);
    if (orders.error) throw orders.error;
    const product = await db.from("products").select("id, product_images(storage_path)").eq("slug", slug).maybeSingle();
    if (product.error) throw product.error;
    if (product.data) {
      const removed = await db.from("products").delete().eq("id", product.data.id);
      if (removed.error) throw removed.error;
      for (const image of product.data.product_images) uploadedPaths.add(image.storage_path);
    }
    if (uploadedPaths.size > 0) {
      const media = await db.storage.from("media").remove([...uploadedPaths]);
      if (media.error) throw media.error;
    }
    const removedCategory = await db.from("categories").delete().eq("id", category.data.id);
    if (removedCategory.error) throw removedCategory.error;
  }
});
