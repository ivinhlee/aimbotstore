import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  adminActionResultSchema,
  assertNoError,
  assertTestProjectSafe,
  callAdminUpdateOrderStatus,
  callAdminUpdatePaymentStatus,
  callCreateOrder,
  cleanupTestData,
  createAnonClient,
  createCatalogFixtures,
  createProductViaAdminRpc,
  createServiceClient,
  createTestUser,
  getProductStock,
  readTestEnv,
  restoreSettings,
  setSetting,
  shortId,
  snapshotSettings,
  type DbClient,
  type SettingSnapshot,
  type TestEnv,
  type TestUser,
} from "./helpers";

const env = readTestEnv();

describe.skipIf(env === null)("create_order RPC + RLS (integration)", () => {
  const testEnv = env as TestEnv;
  const prefix = `t503-order-${shortId()}`;

  let service: DbClient;
  let adminUser: TestUser;
  let customerA: TestUser;
  let customerB: TestUser;
  let categoryId: string;
  let brandId: string;
  let productAId: string;
  let productBId: string;
  let productCId: string;
  let productInactiveId: string;
  let originalSettings: SettingSnapshot;

  const userIds: string[] = [];
  const orderIds: string[] = [];

  beforeAll(async () => {
    assertTestProjectSafe(testEnv);
    service = createServiceClient(testEnv);

    adminUser = await createTestUser(testEnv, service, `${prefix}-admin`, "admin");
    customerA = await createTestUser(testEnv, service, `${prefix}-a`, "customer");
    customerB = await createTestUser(testEnv, service, `${prefix}-b`, "customer");
    userIds.push(adminUser.id, customerA.id, customerB.id);

    const fixtures = await createCatalogFixtures(service, prefix);
    categoryId = fixtures.categoryId;
    brandId = fixtures.brandId;

    const productA = await createProductViaAdminRpc(adminUser.client, {
      name: "T503 Order Product A",
      slug: `${prefix}-a`,
      categoryId,
      brandId,
      price: 200000,
      salePrice: 150000,
      stock: 20,
    });
    productAId = productA.id;

    const productB = await createProductViaAdminRpc(adminUser.client, {
      name: "T503 Order Product B",
      slug: `${prefix}-b`,
      categoryId,
      brandId,
      price: 200000,
      salePrice: null,
      stock: 20,
    });
    productBId = productB.id;

    const productC = await createProductViaAdminRpc(adminUser.client, {
      name: "T503 Order Product C",
      slug: `${prefix}-c`,
      categoryId,
      brandId,
      price: 600000,
      salePrice: null,
      stock: 5,
    });
    productCId = productC.id;

    const productInactive = await createProductViaAdminRpc(adminUser.client, {
      name: "T503 Order Product Inactive",
      slug: `${prefix}-inactive`,
      categoryId,
      brandId,
      price: 100000,
      salePrice: null,
      stock: 10,
      isActive: false,
    });
    productInactiveId = productInactive.id;

    originalSettings = await snapshotSettings(service, ["shipping_fee", "free_shipping_threshold"]);
  });

  beforeEach(async () => {
    await setSetting(service, "shipping_fee", 30000);
    await setSetting(service, "free_shipping_threshold", 500000);
  });

  afterEach(async () => {
    await restoreSettings(service, originalSettings);
  });

  afterAll(async () => {
    await cleanupTestData(service, { prefix, userIds, orderIds });
  });

  it("COD happy path: snapshots sale price, decrements stock, computes shipping and total", async () => {
    const stockABefore = await getProductStock(service, productAId);
    const stockBBefore = await getProductStock(service, productBId);
    const token = randomUUID();

    const result = await callCreateOrder(customerA.client, {
      items: [
        { productId: productAId, quantity: 1 },
        { productId: productBId, quantity: 1 },
      ],
      clientToken: token,
      paymentMethod: "cod",
    });

    if (!result.ok) {
      throw new Error(`Expected ok create_order, got ${result.code}: ${result.message}`);
    }
    orderIds.push(result.order_id);
    expect(result.order_code).toMatch(/^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/);
    expect(result.idempotent).toBeUndefined();

    const { data: order, error: orderError } = await service
      .from("orders")
      .select("*")
      .eq("id", result.order_id)
      .single();
    assertNoError(orderError, "read created order");
    expect(order).not.toBeNull();
    if (!order) return;

    // 150000 + 200000 = 350000 < 500000 threshold -> shipping 30000, total 380000.
    expect(order.subtotal).toBe(350000);
    expect(order.shipping_fee).toBe(30000);
    expect(order.total).toBe(380000);
    expect(order.payment_method).toBe("cod");
    expect(order.payment_status).toBe("unpaid");
    expect(order.order_status).toBe("pending");
    expect(order.user_id).toBe(customerA.id);
    expect(order.client_token).toBe(token);

    const { data: items, error: itemsError } = await service
      .from("order_items")
      .select("product_id, product_name, product_price, quantity, line_total")
      .eq("order_id", result.order_id)
      .order("product_id");
    assertNoError(itemsError, "read order items");
    expect(items).toHaveLength(2);

    const itemA = (items ?? []).find((item) => item.product_id === productAId);
    const itemB = (items ?? []).find((item) => item.product_id === productBId);
    expect(itemA).toMatchObject({
      product_name: "T503 Order Product A",
      product_price: 150000,
      quantity: 1,
      line_total: 150000,
    });
    expect(itemB).toMatchObject({
      product_name: "T503 Order Product B",
      product_price: 200000,
      quantity: 1,
      line_total: 200000,
    });

    expect(await getProductStock(service, productAId)).toBe(stockABefore - 1);
    expect(await getProductStock(service, productBId)).toBe(stockBBefore - 1);
  });

  it("mock_online creates a paid order and free shipping applies at the threshold", async () => {
    const stockBefore = await getProductStock(service, productCId);

    const result = await callCreateOrder(customerA.client, {
      items: [{ productId: productCId, quantity: 1 }],
      clientToken: randomUUID(),
      paymentMethod: "mock_online",
    });

    if (!result.ok) {
      throw new Error(`Expected ok create_order, got ${result.code}: ${result.message}`);
    }
    orderIds.push(result.order_id);

    const { data: order, error } = await service
      .from("orders")
      .select("subtotal, shipping_fee, total, payment_status, payment_method")
      .eq("id", result.order_id)
      .single();
    assertNoError(error, "read mock_online order");
    expect(order).toMatchObject({
      subtotal: 600000,
      shipping_fee: 0,
      total: 600000,
      payment_status: "paid",
      payment_method: "mock_online",
    });
    expect(await getProductStock(service, productCId)).toBe(stockBefore - 1);
  });

  it("same client_token and owner is idempotent: same order, stock decremented once", async () => {
    const token = randomUUID();
    const stockBefore = await getProductStock(service, productBId);

    const first = await callCreateOrder(customerA.client, {
      items: [{ productId: productBId, quantity: 2 }],
      clientToken: token,
    });
    if (!first.ok) {
      throw new Error(`Expected first create_order ok, got ${first.code}: ${first.message}`);
    }
    orderIds.push(first.order_id);

    const second = await callCreateOrder(customerA.client, {
      items: [{ productId: productBId, quantity: 2 }],
      clientToken: token,
    });
    expect(second.ok).toBe(true);
    if (!second.ok) return;

    expect(second.idempotent).toBe(true);
    expect(second.order_id).toBe(first.order_id);
    expect(second.order_code).toBe(first.order_code);
    expect(await getProductStock(service, productBId)).toBe(stockBefore - 2);

    const { count, error } = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("client_token", token);
    assertNoError(error, "count orders by token");
    expect(count).toBe(1);
  });

  it("TOKEN_CONFLICT when a different owner reuses the same client_token", async () => {
    const token = randomUUID();

    const first = await callCreateOrder(customerA.client, {
      items: [{ productId: productBId, quantity: 1 }],
      clientToken: token,
    });
    if (!first.ok) {
      throw new Error(`Expected owner A create_order ok, got ${first.code}: ${first.message}`);
    }
    orderIds.push(first.order_id);

    const stockAfterFirst = await getProductStock(service, productBId);

    const conflict = await callCreateOrder(customerB.client, {
      items: [{ productId: productBId, quantity: 1 }],
      clientToken: token,
    });
    expect(conflict.ok).toBe(false);
    if (conflict.ok) return;
    expect(conflict.code).toBe("TOKEN_CONFLICT");

    expect(await getProductStock(service, productBId)).toBe(stockAfterFirst);

    const { data: orders, error } = await service
      .from("orders")
      .select("id, user_id")
      .eq("client_token", token);
    assertNoError(error, "read orders by token");
    expect(orders).toHaveLength(1);
    expect(orders?.[0]?.id).toBe(first.order_id);
    expect(orders?.[0]?.user_id).toBe(customerA.id);
  });

  it("OUT_OF_STOCK returns details and does not decrement any product or create an order", async () => {
    const token = randomUUID();
    const stockABefore = await getProductStock(service, productAId);
    const stockBBefore = await getProductStock(service, productBId);

    const result = await callCreateOrder(customerA.client, {
      items: [
        { productId: productAId, quantity: 1 },
        { productId: productBId, quantity: 99 },
      ],
      clientToken: token,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("OUT_OF_STOCK");
    expect(result.product_id).toBe(productBId);
    expect(result.available).toBe(stockBBefore);
    expect(result.requested).toBe(99);

    expect(await getProductStock(service, productAId)).toBe(stockABefore);
    expect(await getProductStock(service, productBId)).toBe(stockBBefore);

    const { count, error } = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("client_token", token);
    assertNoError(error, "count orders by token");
    expect(count).toBe(0);
  });

  it("PRODUCT_UNAVAILABLE when a product is inactive", async () => {
    const result = await callCreateOrder(customerA.client, {
      items: [{ productId: productInactiveId, quantity: 1 }],
      clientToken: randomUUID(),
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("PRODUCT_UNAVAILABLE");
    expect(result.product_id).toBe(productInactiveId);
  });

  it("falls back to 30000 / 500000 when site_settings values are malformed JSON types", async () => {
    await setSetting(service, "shipping_fee", "broken-value");
    await setSetting(service, "free_shipping_threshold", true);

    const result = await callCreateOrder(customerA.client, {
      items: [{ productId: productBId, quantity: 1 }],
      clientToken: randomUUID(),
    });
    if (!result.ok) {
      throw new Error(`Expected ok create_order with fallback settings, got ${result.code}: ${result.message}`);
    }
    orderIds.push(result.order_id);

    const { data: order, error } = await service
      .from("orders")
      .select("subtotal, shipping_fee, total")
      .eq("id", result.order_id)
      .single();
    assertNoError(error, "read fallback order");
    expect(order).toMatchObject({ subtotal: 200000, shipping_fee: 30000, total: 230000 });
  });

  it("falls back to 30000 / 500000 when site_settings keys are missing", async () => {
    const { error: deleteError } = await service
      .from("site_settings")
      .delete()
      .in("key", ["shipping_fee", "free_shipping_threshold"]);
    assertNoError(deleteError, "delete settings keys");

    const result = await callCreateOrder(customerA.client, {
      items: [{ productId: productBId, quantity: 1 }],
      clientToken: randomUUID(),
    });
    if (!result.ok) {
      throw new Error(`Expected ok create_order with missing settings, got ${result.code}: ${result.message}`);
    }
    orderIds.push(result.order_id);

    const { data: order, error } = await service
      .from("orders")
      .select("subtotal, shipping_fee, total")
      .eq("id", result.order_id)
      .single();
    assertNoError(error, "read missing-settings order");
    expect(order).toMatchObject({ subtotal: 200000, shipping_fee: 30000, total: 230000 });
  });

  it("cancelling a pending order restores stock; invalid transitions are rejected and no double refund", async () => {
    const stockBefore = await getProductStock(service, productAId);

    const created = await callCreateOrder(customerA.client, {
      items: [{ productId: productAId, quantity: 2 }],
      clientToken: randomUUID(),
    });
    if (!created.ok) {
      throw new Error(`Expected create_order ok, got ${created.code}: ${created.message}`);
    }
    orderIds.push(created.order_id);
    expect(await getProductStock(service, productAId)).toBe(stockBefore - 2);

    const invalid = await callAdminUpdateOrderStatus(adminUser.client, created.order_id, "shipping");
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.code).toBe("INVALID_TRANSITION");
    }

    const cancelled = await callAdminUpdateOrderStatus(adminUser.client, created.order_id, "cancelled");
    expect(cancelled.ok).toBe(true);
    expect(await getProductStock(service, productAId)).toBe(stockBefore);

    const cancelAgain = await callAdminUpdateOrderStatus(adminUser.client, created.order_id, "cancelled");
    expect(cancelAgain.ok).toBe(false);
    if (!cancelAgain.ok) {
      expect(cancelAgain.code).toBe("INVALID_TRANSITION");
    }
    expect(await getProductStock(service, productAId)).toBe(stockBefore);

    const { data: order, error } = await service
      .from("orders")
      .select("order_status")
      .eq("id", created.order_id)
      .single();
    assertNoError(error, "read cancelled order");
    expect(order?.order_status).toBe("cancelled");
  });

  it("FORBIDDEN when a customer calls admin RPCs", async () => {
    const statusResult = await callAdminUpdateOrderStatus(
      customerA.client,
      randomUUID(),
      "cancelled",
    );
    expect(statusResult.ok).toBe(false);
    if (!statusResult.ok) expect(statusResult.code).toBe("FORBIDDEN");

    const paymentResult = await callAdminUpdatePaymentStatus(
      customerA.client,
      randomUUID(),
      "paid",
    );
    expect(paymentResult.ok).toBe(false);
    if (!paymentResult.ok) expect(paymentResult.code).toBe("FORBIDDEN");

    const { data: statsData, error: statsError } = await customerA.client.rpc("admin_dashboard_stats");
    if (statsError) {
      throw new Error(`admin_dashboard_stats call failed unexpectedly: ${statsError.message}`);
    }
    const statsResult = adminActionResultSchema.parse(statsData);
    expect(statsResult.ok).toBe(false);
    if (!statsResult.ok) expect(statsResult.code).toBe("FORBIDDEN");
  });

  it("RLS: user A cannot read user B's order; anon cannot read orders", async () => {
    const created = await callCreateOrder(customerB.client, {
      items: [{ productId: productBId, quantity: 1 }],
      clientToken: randomUUID(),
    });
    if (!created.ok) {
      throw new Error(`Expected customer B create_order ok, got ${created.code}: ${created.message}`);
    }
    orderIds.push(created.order_id);

    const { data: aSeesB, error: aError } = await customerA.client
      .from("orders")
      .select("id")
      .eq("id", created.order_id);
    assertNoError(aError, "customer A reads order");
    expect(aSeesB).toEqual([]);

    const { data: bSeesOwn, error: bError } = await customerB.client
      .from("orders")
      .select("id")
      .eq("id", created.order_id);
    assertNoError(bError, "customer B reads own order");
    expect(bSeesOwn).toHaveLength(1);
  });

  it("RLS: customer cannot insert products or update orders directly", async () => {
    const directSlug = `${prefix}-direct`;
    const { error: insertError } = await customerA.client.from("products").insert({
      name: "T503 Direct Product",
      slug: directSlug,
      category_id: categoryId,
      price: 100000,
      stock: 1,
    });
    expect(insertError).not.toBeNull();

    const { count, error: countError } = await service
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("slug", directSlug);
    assertNoError(countError, "count direct product");
    expect(count).toBe(0);

    const created = await callCreateOrder(customerA.client, {
      items: [{ productId: productBId, quantity: 1 }],
      clientToken: randomUUID(),
    });
    if (!created.ok) {
      throw new Error(`Expected create_order ok, got ${created.code}: ${created.message}`);
    }
    orderIds.push(created.order_id);

    const { error: updateError } = await customerA.client
      .from("orders")
      .update({ order_status: "delivered" })
      .eq("id", created.order_id);
    expect(updateError).not.toBeNull();

    const { data: order, error: readError } = await service
      .from("orders")
      .select("order_status")
      .eq("id", created.order_id)
      .single();
    assertNoError(readError, "verify order status unchanged");
    expect(order?.order_status).toBe("pending");
  });

  it("RLS: customer cannot update profiles.role", async () => {
    const { error: updateError } = await customerA.client
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", customerA.id);

    // Column-level privilege must reject the write (or leave the row unchanged).
    const { data: profile, error: readError } = await service
      .from("profiles")
      .select("role")
      .eq("id", customerA.id)
      .single();
    assertNoError(readError, "read customer profile");
    expect(profile?.role).toBe("customer");

    if (updateError === null) {
      // Even if the request did not error, the role must remain customer; also verify
      // a normal profile field update still works through the allowed columns.
      const { error: allowedError } = await customerA.client
        .from("profiles")
        .update({ full_name: "T503 Updated Name" })
        .eq("id", customerA.id);
      expect(allowedError).toBeNull();
    }
  });

  it.skipIf(env?.anonKey == null)("RLS: anon cannot read orders or insert products", async () => {
    const anon = createAnonClient(testEnv);
    if (!anon) return;

    const { data: orders, error: readError } = await anon.from("orders").select("id").limit(1);
    if (readError === null) {
      expect(orders).toEqual([]);
    }

    const { error: insertError } = await anon.from("products").insert({
      name: "T503 Anon Product",
      slug: `${prefix}-anon`,
      category_id: categoryId,
      price: 100000,
      stock: 1,
    });
    expect(insertError).not.toBeNull();
  });
});
