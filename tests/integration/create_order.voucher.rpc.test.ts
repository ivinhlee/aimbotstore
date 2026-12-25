import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  assertTestProjectSafe,
  callAdminUpdateOrderStatus,
  callCreateOrder,
  cleanupTestData,
  createAnonClient,
  createCatalogFixtures,
  createProductViaAdminRpc,
  createServiceClient,
  createTestUser,
  readTestEnv,
  shortId,
  type DbClient,
  type TestEnv,
  type TestUser,
} from "./helpers";

const env = readTestEnv();

type VoucherRow = {
  code: string;
  usage_count: number;
};

async function createVoucher(
  service: DbClient,
  input: {
    code: string;
    discountPercent: number;
    minSubtotal?: number;
    maxDiscount?: number | null;
    usageLimit?: number | null;
    isActive?: boolean;
    startsAt?: string | null;
    endsAt?: string | null;
  },
): Promise<void> {
  const { error } = await service.from("vouchers").insert({
    code: input.code,
    discount_percent: input.discountPercent,
    min_subtotal: input.minSubtotal ?? 0,
    max_discount: input.maxDiscount ?? null,
    usage_limit: input.usageLimit ?? null,
    is_active: input.isActive ?? true,
    starts_at: input.startsAt ?? null,
    ends_at: input.endsAt ?? null,
  });
  if (error) {
    throw new Error(`create voucher fixture failed: ${error.message}`);
  }
}

async function readVoucher(service: DbClient, code: string): Promise<VoucherRow> {
  const { data, error } = await service
    .from("vouchers")
    .select("code, usage_count")
    .eq("code", code)
    .single();
  if (error) {
    throw new Error(`read voucher failed: ${error.message}`);
  }
  return data;
}

describe.skipIf(env === null)("create_order voucher RPC (integration)", () => {
  const testEnv = env as TestEnv;
  const prefix = `t702-voucher-${shortId()}`;
  const voucherPrefix = `V${shortId().toUpperCase().slice(0, 10)}`;
  // Voucher codes must match ^[A-Z0-9]{3,20}$ (DB CHECK).
  const vcode = (suffix: string) => `${voucherPrefix}${suffix}`.slice(0, 20);

  let service: DbClient;
  let adminUser: TestUser;
  let customerA: TestUser;
  let categoryId: string;
  let brandId: string;
  let productId: string;
  let userIds: string[];
  let orderIds: string[];

  beforeAll(async () => {
    assertTestProjectSafe(testEnv);
    service = createServiceClient(testEnv);

    adminUser = await createTestUser(testEnv, service, `${prefix}-admin`, "admin");
    customerA = await createTestUser(testEnv, service, `${prefix}-a`, "customer");
    userIds = [adminUser.id, customerA.id];
    orderIds = [];

    const fixtures = await createCatalogFixtures(service, prefix);
    categoryId = fixtures.categoryId;
    brandId = fixtures.brandId;

    const product = await createProductViaAdminRpc(adminUser.client, {
      name: "T702 Voucher Product",
      slug: `${prefix}-p`,
      categoryId,
      brandId,
      price: 300000,
      salePrice: null,
      stock: 50,
    });
    productId = product.id;
  });

  afterAll(async () => {
    await cleanupTestData(service, { prefix, userIds, orderIds });
    const { error } = await service
      .from("vouchers")
      .delete()
      .like("code", `${voucherPrefix}%`);
    if (error) {
      throw new Error(`cleanup vouchers failed: ${error.message}`);
    }
  });

  it("happy path: percent discount, snapshot columns, redemption, usage_count +1", async () => {
    const code = vcode("HAPPY");
    await createVoucher(service, { code, discountPercent: 10, maxDiscount: 50000 });

    const result = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code.toLowerCase(),
    });
    if (!result.ok) {
      throw new Error(`expected ok, got ${result.code}: ${result.message}`);
    }
    orderIds.push(result.order_id);

    const { data: order, error } = await service
      .from("orders")
      .select("subtotal, discount_amount, voucher_code, voucher_discount_percent, shipping_fee, total")
      .eq("id", result.order_id)
      .single();
    if (error) throw new Error(error.message);

    expect(order.subtotal).toBe(300000);
    expect(order.discount_amount).toBe(30000); // floor(300000*10/100), dưới trần 50000
    expect(order.voucher_code).toBe(code);
    expect(order.voucher_discount_percent).toBe(10);
    expect(order.total).toBe(300000 - 30000 + 30000);

    const { data: redemption } = await service
      .from("voucher_redemptions")
      .select("voucher_id, user_id, discount_amount")
      .eq("order_id", result.order_id)
      .single();
    expect(redemption).not.toBeNull();
    expect(redemption?.discount_amount).toBe(30000);

    const voucher = await readVoucher(service, code);
    expect(voucher.usage_count).toBe(1);
  });

  it("VOUCHER_MIN_SUBTOTAL when subtotal below threshold", async () => {
    const code = vcode("MIN");
    await createVoucher(service, { code, discountPercent: 5, minSubtotal: 500000 });

    const result = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("VOUCHER_MIN_SUBTOTAL");
  });

  it("max_discount caps the discount", async () => {
    const code = vcode("CAP");
    await createVoucher(service, { code, discountPercent: 50, maxDiscount: 10000 });

    const result = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
    });
    if (!result.ok) {
      throw new Error(`expected ok, got ${result.code}: ${result.message}`);
    }
    orderIds.push(result.order_id);

    const { data: order } = await service
      .from("orders")
      .select("discount_amount, total")
      .eq("id", result.order_id)
      .single();
    expect(order?.discount_amount).toBe(10000);
    expect(order?.total).toBe(300000 - 10000 + 30000);
  });

  it("VOUCHER_EXHAUSTED when usage_limit reached", async () => {
    const code = vcode("EXH");
    await createVoucher(service, { code, discountPercent: 5, usageLimit: 1 });

    const first = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
    });
    if (!first.ok) {
      throw new Error(`expected first ok, got ${first.code}: ${first.message}`);
    }
    orderIds.push(first.order_id);

    const second = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
    });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.code).toBe("VOUCHER_EXHAUSTED");
  });

  it("VOUCHER_ALREADY_USED for the same user; guest can reuse while limit allows", async () => {
    const code = vcode("USED");
    await createVoucher(service, { code, discountPercent: 5, usageLimit: 3 });

    const first = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
    });
    if (!first.ok) {
      throw new Error(`expected first ok, got ${first.code}: ${first.message}`);
    }
    orderIds.push(first.order_id);

    const second = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
    });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.code).toBe("VOUCHER_ALREADY_USED");

    const guestUser = await createTestUser(testEnv, service, `${prefix}-g`, "customer");
    userIds.push(guestUser.id);
    const guest = await callCreateOrder(guestUser.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
      customerName: "T702 Guest B",
      phone: "0901234568",
    });
    if (!guest.ok) {
      throw new Error(`expected guest ok, got ${guest.code}: ${guest.message}`);
    }
    orderIds.push(guest.order_id);
  });

  it("VOUCHER_INACTIVE and VOUCHER_EXPIRED and VOUCHER_NOT_FOUND", async () => {
    const inactiveCode = vcode("OFF");
    await createVoucher(service, { code: inactiveCode, discountPercent: 5, isActive: false });
    const inactive = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: inactiveCode,
    });
    expect(inactive.ok).toBe(false);
    if (!inactive.ok) expect(inactive.code).toBe("VOUCHER_INACTIVE");

    const expiredCode = vcode("EXP");
    await createVoucher(service, {
      code: expiredCode,
      discountPercent: 5,
      endsAt: new Date(Date.now() - 60_000).toISOString(),
    });
    const expired = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: expiredCode,
    });
    expect(expired.ok).toBe(false);
    if (!expired.ok) expect(expired.code).toBe("VOUCHER_EXPIRED");

    const missing = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: vcode("NOPE"),
    });
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.code).toBe("VOUCHER_NOT_FOUND");
  });

  it("idempotent retry with same client_token does not increase usage_count", async () => {
    const code = vcode("IDEM");
    await createVoucher(service, { code, discountPercent: 5 });
    const token = randomUUID();

    const first = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: token,
      voucherCode: code,
    });
    if (!first.ok) {
      throw new Error(`expected first ok, got ${first.code}: ${first.message}`);
    }
    orderIds.push(first.order_id);

    const second = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: token,
      voucherCode: code,
    });
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.idempotent).toBe(true);

    const voucher = await readVoucher(service, code);
    expect(voucher.usage_count).toBe(1);
  });

  it("concurrency on the last remaining use: exactly one request succeeds", async () => {
    const code = vcode("RACE");
    await createVoucher(service, { code, discountPercent: 5, usageLimit: 1 });

    const [a, b] = await Promise.allSettled([
      callCreateOrder(customerA.client, {
        items: [{ productId, quantity: 1 }],
        clientToken: randomUUID(),
        voucherCode: code,
      }),
      callCreateOrder(adminUser.client, {
        items: [{ productId, quantity: 1 }],
        clientToken: randomUUID(),
        voucherCode: code,
        customerName: "T702 Racer B",
        phone: "0901234569",
      }),
    ]);

    const results = [a, b].map((entry) =>
      entry.status === "fulfilled" ? entry.value : { ok: false, code: "RPC_ERROR" },
    );
    const succeeded = results.filter((entry) => entry.ok);
    const failed = results.filter((entry) => !entry.ok);
    expect(succeeded).toHaveLength(1);
    expect(failed).toHaveLength(1);
    expect(succeeded[0]).toMatchObject({ ok: true });
    orderIds.push((succeeded[0] as { order_id?: string }).order_id ?? "");
    expect(failed[0]).toMatchObject({ code: "VOUCHER_EXHAUSTED" });

    const voucher = await readVoucher(service, code);
    expect(voucher.usage_count).toBe(1);
  });

  it("cancelling a voucher order does not restore usage_count", async () => {
    const code = vcode("CANCEL");
    await createVoucher(service, { code, discountPercent: 5, usageLimit: 5 });

    const created = await callCreateOrder(customerA.client, {
      items: [{ productId, quantity: 1 }],
      clientToken: randomUUID(),
      voucherCode: code,
    });
    if (!created.ok) {
      throw new Error(`expected ok, got ${created.code}: ${created.message}`);
    }
    orderIds.push(created.order_id);

    const cancelled = await callAdminUpdateOrderStatus(adminUser.client, created.order_id, "cancelled");
    expect(cancelled.ok).toBe(true);

    const voucher = await readVoucher(service, code);
    expect(voucher.usage_count).toBe(1);
  });

  it("RLS: anon cannot read vouchers or voucher_redemptions; customer cannot either", async () => {
    const code = vcode("RLS");
    await createVoucher(service, { code, discountPercent: 5 });

    const anon = createAnonClient(testEnv);
    if (anon) {
      const { data: anonVouchers, error: anonError } = await anon.from("vouchers").select("code");
      // Anon has no SELECT grant: either an error (permission denied) or no rows.
      expect(anonError !== null || (anonVouchers ?? []).length === 0).toBe(true);
    }

    const { data: customerVouchers, error: customerError } = await customerA.client
      .from("vouchers")
      .select("code");
    // RLS admin-only: customer sees no rows (or is denied entirely).
    expect(customerError !== null || (customerVouchers ?? []).length === 0).toBe(true);

    const { data: customerRedemptions, error: redemptionError } = await customerA.client
      .from("voucher_redemptions")
      .select("id");
    expect(redemptionError !== null || (customerRedemptions ?? []).length === 0).toBe(true);
  });
});
