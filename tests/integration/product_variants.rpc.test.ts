import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  assertNoError,
  assertTestProjectSafe,
  buildProductPayload,
  callAdminUpdateOrderStatus,
  callCreateOrder,
  callUpsertProduct,
  cleanupTestData,
  createAnonClient,
  createCatalogFixtures,
  createServiceClient,
  createTestUser,
  getProductStock,
  readTestEnv,
  shortId,
  type DbClient,
  type TestUser,
} from "./helpers";

const env = readTestEnv();

describe.skipIf(env === null)("Phase 8 product variants (integration)", { timeout: 15000 }, () => {
  const prefix = `t803-variant-${shortId()}`;
  const orderIds = new Set<string>();
  const userIds: string[] = [];
  let service: DbClient;
  let customer: DbClient;
  let admin: TestUser;
  let categoryId: string;
  let brandId: string;

  beforeAll(async () => {
    if (!env) throw new Error("Missing Supabase test configuration");
    assertTestProjectSafe(env);
    service = createServiceClient(env);
    const anon = createAnonClient(env);
    if (!anon) throw new Error("Missing Supabase test anon configuration");
    customer = anon;
    admin = await createTestUser(env, service, `${prefix}-admin`, "admin");
    userIds.push(admin.id);
    ({ categoryId, brandId } = await createCatalogFixtures(service, prefix));
  });

  afterAll(async () => {
    if (service) await cleanupTestData(service, { prefix, userIds, orderIds: [...orderIds] });
  });

  function fixture(slug: string) {
    const red = randomUUID();
    const black = randomUUID();
    const white = randomUUID();
    const brown = randomUUID();
    const imagePath = `products/${prefix}-${slug}-white.png`;
    const optionGroups = [
      { name: "Màu", values: [{ id: black, name: "Đen", imagePath: null }, { id: white, name: "Trắng", imagePath }] },
      { name: "Switch", values: [{ id: red, name: "Red", imagePath: null }, { id: brown, name: "Brown", imagePath: null }] },
    ];
    const variants = [
      { id: randomUUID(), valueIds: [black, red], stock: 1, isActive: true, imagePath: null },
      { id: randomUUID(), valueIds: [white, brown], stock: 4, isActive: true, imagePath },
      { id: randomUUID(), valueIds: [white, red], stock: 5, isActive: false, imagePath: null },
    ];
    const base = buildProductPayload({
      name: "T803 Keyboard",
      slug: `${prefix}-${slug}`,
      categoryId,
      brandId,
      price: 300000,
      salePrice: 250000,
      stock: 0,
      images: [{ storagePath: imagePath, alt: "Trắng", sortOrder: 0 }],
    });
    if (typeof base !== "object" || base === null || Array.isArray(base)) {
      throw new Error("Invalid test product payload");
    }
    return { ...base, optionGroups, variants };
  }

  async function order(items: Parameters<typeof callCreateOrder>[1]["items"], clientToken = randomUUID()) {
    const result = await callCreateOrder(customer, { items, clientToken });
    if (result.ok) orderIds.add(result.order_id);
    return result;
  }

  async function readVersion(productId: string) {
    const result = await service.from("products").select("updated_at").eq("id", productId).single();
    assertNoError(result.error, "read product version");
    if (!result.data) throw new Error("Missing product version");
    return result.data.updated_at;
  }

  it("validates options, filters inactive variants and rejects absent or wrong variant IDs", async () => {
    const payload = fixture("validation");
    const [first, second, inactive] = payload.variants;
    const wrongPath = { ...second, imagePath: "products/not-in-gallery.png" };
    const duplicate = { ...second, valueIds: first.valueIds };

    expect(await callUpsertProduct(admin.client, { ...payload, variants: [first, wrongPath] }))
      .toMatchObject({ ok: false, code: "VALIDATION_ERROR" });
    expect(await callUpsertProduct(admin.client, { ...payload, variants: [first, duplicate] }))
      .toMatchObject({ ok: false, code: "VALIDATION_ERROR" });

    const product = await callUpsertProduct(admin.client, payload);
    if (!product.ok) throw new Error(product.message);
    const productId = product.product_id;
    expect(await getProductStock(service, productId)).toBe(5);

    const publicRows = await customer.from("product_variants").select("id").eq("product_id", productId);
    assertNoError(publicRows.error, "read public variants");
    expect(publicRows.data?.map((row) => row.id).sort()).toEqual([first.id, second.id].sort());
    const adminRows = await admin.client.from("product_variants").select("id").eq("product_id", productId);
    assertNoError(adminRows.error, "read admin variants");
    expect(adminRows.data).toHaveLength(3);
    const publicWrite = await customer.from("product_variants").update({ stock: 90 }).eq("id", first.id);
    expect(publicWrite.error).not.toBeNull();

    for (const variantId of [undefined, randomUUID(), inactive.id]) {
      expect(await order([{ productId, variantId, quantity: 1 }]))
        .toMatchObject({ ok: false, code: "PRODUCT_UNAVAILABLE" });
    }

    expect(await callUpsertProduct(admin.client, { ...payload, id: productId, expectedUpdatedAt: await readVersion(productId), isActive: false }))
      .toMatchObject({ ok: true });
    const hiddenPublicRows = await customer.from("product_variants").select("id").eq("product_id", productId);
    assertNoError(hiddenPublicRows.error, "read hidden variants as public");
    expect(hiddenPublicRows.data).toHaveLength(0);
    const hiddenAdminRows = await admin.client.from("product_variants").select("id").eq("product_id", productId);
    assertNoError(hiddenAdminRows.error, "read hidden variants as admin");
    expect(hiddenAdminRows.data).toHaveLength(3);
  });

  it("serializes the last unit, keeps distinct variants and restores disabled variant stock on cancellation", async () => {
    const payload = fixture("inventory");
    const [first, second, inactive] = payload.variants;
    const product = await callUpsertProduct(admin.client, payload);
    if (!product.ok) throw new Error(product.message);
    const productId = product.product_id;
    const items = [{ productId, variantId: first.id, quantity: 1 }, { productId, variantId: second.id, quantity: 2 }];
    const token = randomUUID();
    const concurrentToken = randomUUID();
    const [ordered, concurrent] = await Promise.all([
      order(items, token),
      order(items, concurrentToken),
    ]);
    const winner = ordered.ok ? ordered : concurrent;
    const loser = ordered.ok ? concurrent : ordered;
    if (!winner.ok) throw new Error(winner.message);
    expect(loser).toMatchObject({ ok: false, code: "OUT_OF_STOCK", variant_id: first.id });
    expect(await getProductStock(service, productId)).toBe(2);

    expect(await order(items, ordered.ok ? token : concurrentToken))
      .toMatchObject({ ok: true, idempotent: true, order_id: winner.order_id });

    const snapshot = await service.from("order_items")
      .select("variant_id, variant_label, product_price, quantity")
      .eq("order_id", winner.order_id);
    assertNoError(snapshot.error, "read variant snapshots");
    expect(snapshot.data).toHaveLength(2);
    expect(snapshot.data).toEqual(expect.arrayContaining([
      { variant_id: first.id, variant_label: "Màu: Đen · Switch: Red", product_price: 250000, quantity: 1 },
      { variant_id: second.id, variant_label: "Màu: Trắng · Switch: Brown", product_price: 250000, quantity: 2 },
    ]));

    const edit = { ...payload, id: productId };
    expect(await callUpsertProduct(admin.client, edit))
      .toMatchObject({ ok: false, code: "VALIDATION_ERROR", message: expect.stringContaining("tải lại") });
    expect(await callUpsertProduct(admin.client, { ...edit, expectedUpdatedAt: await readVersion(productId), variants: [second, inactive] }))
      .toMatchObject({ ok: false, code: "VALIDATION_ERROR" });

    expect(await callUpsertProduct(admin.client, {
      ...edit,
      expectedUpdatedAt: await readVersion(productId),
      variants: [{ ...first, stock: 0, isActive: false }, { ...second, stock: 2 }, inactive],
    })).toMatchObject({ ok: true });
    expect(await callAdminUpdateOrderStatus(admin.client, winner.order_id, "cancelled")).toMatchObject({ ok: true });
    expect(await callAdminUpdateOrderStatus(admin.client, winner.order_id, "cancelled"))
      .toMatchObject({ ok: false, code: "INVALID_TRANSITION" });
    expect(await getProductStock(service, productId)).toBe(4);
    const restored = await service.from("product_variants").select("stock, is_active").eq("id", first.id).single();
    assertNoError(restored.error, "read restored disabled stock");
    expect(restored.data).toEqual({ stock: 1, is_active: false });
  });

  it("protects existing standard orders during conversion and rejects edits from old clients afterwards", async () => {
    const payload = fixture("convert");
    const base = { ...payload };
    const product = await callUpsertProduct(admin.client, { ...base, optionGroups: [], variants: [], stock: 2 });
    if (!product.ok) throw new Error(product.message);
    const productId = product.product_id;
    const standardOrder = await order([{ productId, quantity: 1 }]);
    if (!standardOrder.ok) throw new Error(standardOrder.message);
    expect(await getProductStock(service, productId)).toBe(1);

    const convert = { ...payload, id: productId };
    expect(await callUpsertProduct(admin.client, convert)).toMatchObject({ ok: false, code: "VALIDATION_ERROR" });
    expect(await callAdminUpdateOrderStatus(admin.client, standardOrder.order_id, "cancelled"))
      .toMatchObject({ ok: true });
    expect(await getProductStock(service, productId)).toBe(2);
    expect(await callUpsertProduct(admin.client, { ...convert, expectedUpdatedAt: await readVersion(productId) }))
      .toMatchObject({ ok: true });
    expect(await callUpsertProduct(admin.client, { ...convert, optionGroups: undefined, variants: undefined }))
      .toMatchObject({ ok: false, code: "VALIDATION_ERROR" });
    expect(await getProductStock(service, productId)).toBe(5);
  });

  it("rejects stale edits after purchase or cancellation of a disabled variant", async () => {
    const payload = fixture("version");
    const [first, second, inactive] = payload.variants;
    const product = await callUpsertProduct(admin.client, payload);
    if (!product.ok) throw new Error(product.message);
    const productId = product.product_id;
    const edit = { ...payload, id: productId };
    const beforePurchase = await readVersion(productId);
    const purchased = await order([{ productId, variantId: first.id, quantity: 1 }]);
    if (!purchased.ok) throw new Error(purchased.message);

    expect(await callUpsertProduct(admin.client, { ...edit, expectedUpdatedAt: beforePurchase }))
      .toMatchObject({ ok: false, code: "VALIDATION_ERROR", message: expect.stringContaining("tải lại") });
    expect(await getProductStock(service, productId)).toBe(4);

    const disabledEdit = { ...edit, variants: [{ ...first, stock: 0, isActive: false }, second, inactive] };
    expect(await callUpsertProduct(admin.client, { ...disabledEdit, expectedUpdatedAt: await readVersion(productId) }))
      .toMatchObject({ ok: true });
    const beforeCancellation = await readVersion(productId);
    expect(await callAdminUpdateOrderStatus(admin.client, purchased.order_id, "cancelled"))
      .toMatchObject({ ok: true });
    expect(await getProductStock(service, productId)).toBe(4);
    expect(await callUpsertProduct(admin.client, { ...disabledEdit, expectedUpdatedAt: beforeCancellation }))
      .toMatchObject({ ok: false, code: "VALIDATION_ERROR", message: expect.stringContaining("tải lại") });
    const stock = await service.from("product_variants").select("stock").eq("id", first.id).single();
    assertNoError(stock.error, "read stock after stale edit");
    expect(stock.data?.stock).toBe(1);
  });

  it("validates direct RPC names and UUIDs and restricts catalog table writes", async () => {
    const payload = fixture("permissions");
    const [color, switches] = payload.optionGroups;
    const [first, second, inactive] = payload.variants;
    const malformedId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
    const invalidInputs = [
      { ...payload, optionGroups: [color, { ...switches, name: " \tMÀU\u00a0" }] },
      { ...payload, optionGroups: [{ ...color, name: "\u00a0\n" }, switches] },
      { ...payload, optionGroups: [
        { ...color, values: [color.values[0], { ...color.values[1], name: " ĐEN " }] },
        switches,
      ] },
      { ...payload, variants: [{ ...first, id: malformedId }, second, inactive] },
    ];
    for (const invalid of invalidInputs) {
      expect(await callUpsertProduct(admin.client, invalid)).toMatchObject({ ok: false, code: "VALIDATION_ERROR" });
    }

    const product = await callUpsertProduct(admin.client, payload);
    if (!product.ok) throw new Error(product.message);
    const { product_id: productId } = product;
    const stockWrite = await admin.client.from("products").update({ stock: 1 }).eq("id", productId);
    const groupWrite = await admin.client.from("products").update({ option_groups: [] }).eq("id", productId);
    const imageWrite = await admin.client.from("product_images").delete().eq("product_id", productId);
    expect(stockWrite.error?.code).toBe("42501");
    expect(groupWrite.error?.code).toBe("42501");
    expect(imageWrite.error?.code).toBe("42501");
    const visibilityWrite = await admin.client.from("products").update({ is_active: false }).eq("id", productId);
    assertNoError(visibilityWrite.error, "update product visibility");
  });
});
