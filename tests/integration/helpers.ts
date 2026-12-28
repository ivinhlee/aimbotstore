import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database, Json } from "@/types/database.types";

export type DbClient = SupabaseClient<Database>;

export type TestEnv = {
  url: string;
  serviceKey: string;
  anonKey: string | null;
  hostedRef: string | null;
};

export type TestUser = {
  id: string;
  email: string;
  password: string;
  accessToken: string;
  client: DbClient;
};

const HOSTED_REF = "zsafhyhuqikbmozsvvhz";
const AUTH_OPTIONS = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
} as const;

export function readTestEnv(): TestEnv | null {
  const url = (process.env.SUPABASE_TEST_URL ?? "").trim();
  const serviceKey = (process.env.SUPABASE_TEST_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !serviceKey) {
    return null;
  }

  const anonKey =
    (process.env.SUPABASE_TEST_ANON_KEY ?? process.env.SUPABASE_TEST_PUBLISHABLE_KEY ?? "").trim() ||
    null;

  let hostedRef: string | null = null;
  const hostedUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  if (hostedUrl) {
    try {
      hostedRef = new URL(hostedUrl).hostname.split(".")[0] ?? null;
    } catch {
      hostedRef = null;
    }
  }

  return { url, serviceKey, anonKey, hostedRef };
}

export function getProjectRef(url: string): string {
  try {
    return new URL(url).hostname.split(".")[0] ?? "";
  } catch {
    return "";
  }
}

/** D-032 guard: never run write tests against the hosted production project. */
export function assertTestProjectSafe(env: TestEnv): void {
  const ref = getProjectRef(env.url);
  if (!ref) {
    throw new Error("SUPABASE_TEST_URL is not a valid Supabase project URL.");
  }
  if (ref === HOSTED_REF || (env.hostedRef !== null && ref === env.hostedRef)) {
    throw new Error(`Refusing to run integration tests against hosted/production project ref "${ref}".`);
  }
}

export function createServiceClient(env: TestEnv): DbClient {
  return createClient<Database>(env.url, env.serviceKey, AUTH_OPTIONS);
}

export function createAnonClient(env: TestEnv): DbClient | null {
  if (!env.anonKey) {
    return null;
  }
  return createClient<Database>(env.url, env.anonKey, AUTH_OPTIONS);
}

export function shortId(): string {
  return randomUUID().replace(/-/g, "").slice(0, 12);
}

export function assertNoError(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

export async function createTestUser(
  env: TestEnv,
  service: DbClient,
  label: string,
  role: "customer" | "admin",
): Promise<TestUser> {
  const email = `${label}-${shortId()}@example.test`;
  const password = `T503-${randomUUID()}`;

  const { data: created, error: createError } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "T503 Test User" },
  });
  assertNoError(createError, "auth.admin.createUser");
  if (!created.user) {
    throw new Error("auth.admin.createUser returned no user.");
  }

  if (role === "admin") {
    const { error: roleError } = await service
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", created.user.id);
    assertNoError(roleError, "set admin role");
  }

  const apiKey = env.anonKey ?? env.serviceKey;
  const authClient = createClient<Database>(env.url, apiKey, AUTH_OPTIONS);
  const { data: signedIn, error: signInError } = await authClient.auth.signInWithPassword({
    email,
    password,
  });
  assertNoError(signInError, "auth.signInWithPassword");
  if (!signedIn.session) {
    throw new Error("auth.signInWithPassword returned no session.");
  }

  const accessToken = signedIn.session.access_token;
  const client = createClient<Database>(env.url, apiKey, {
    ...AUTH_OPTIONS,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });

  return { id: created.user.id, email, password, accessToken, client };
}

export async function cleanupTestData(
  service: DbClient,
  options: { prefix: string; userIds?: string[]; orderIds?: string[] },
): Promise<void> {
  const orderIds = new Set(options.orderIds ?? []);

  if (options.userIds && options.userIds.length > 0) {
    const { data: userOrders, error: userOrdersError } = await service
      .from("orders")
      .select("id")
      .in("user_id", options.userIds);
    assertNoError(userOrdersError, "select orders for cleanup");
    for (const row of userOrders ?? []) {
      orderIds.add(row.id);
    }
  }

  if (orderIds.size > 0) {
    const { error } = await service.from("orders").delete().in("id", Array.from(orderIds));
    assertNoError(error, "delete test orders");
  }

  const { error: productsError } = await service
    .from("products")
    .delete()
    .like("slug", `${options.prefix}%`);
  assertNoError(productsError, "delete test products");

  const { error: brandsError } = await service.from("brands").delete().like("slug", `${options.prefix}%`);
  assertNoError(brandsError, "delete test brands");

  const { error: categoriesError } = await service
    .from("categories")
    .delete()
    .like("slug", `${options.prefix}%`);
  assertNoError(categoriesError, "delete test categories");

  for (const userId of options.userIds ?? []) {
    const { error } = await service.auth.admin.deleteUser(userId);
    if (error && !/not found/i.test(error.message)) {
      throw new Error(`auth.admin.deleteUser: ${error.message}`);
    }
  }
}

export async function createCatalogFixtures(
  service: DbClient,
  prefix: string,
): Promise<{ categoryId: string; brandId: string }> {
  const { data: category, error: categoryError } = await service
    .from("categories")
    .insert({
      name: `T503 Category ${prefix}`,
      slug: `${prefix}-cat`,
      description: "Integration test category",
      sort_order: 90,
    })
    .select("id")
    .single();
  assertNoError(categoryError, "insert test category");
  if (!category) {
    throw new Error("insert test category returned no row.");
  }

  const { data: brand, error: brandError } = await service
    .from("brands")
    .insert({ name: `T503 Brand ${prefix}`, slug: `${prefix}-brand` })
    .select("id")
    .single();
  assertNoError(brandError, "insert test brand");
  if (!brand) {
    throw new Error("insert test brand returned no row.");
  }

  return { categoryId: category.id, brandId: brand.id };
}

export type ProductImageInput = {
  storagePath: string;
  alt: string;
  sortOrder: number;
};

export type ProductPayloadInput = {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  categoryId: string;
  brandId: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  specs?: Record<string, string>;
  isFeatured?: boolean;
  isActive?: boolean;
  images?: ProductImageInput[];
};

export function buildProductPayload(input: ProductPayloadInput): Json {
  const images = (input.images ?? []).map((image) => ({
    storagePath: image.storagePath,
    alt: image.alt,
    sortOrder: image.sortOrder,
  }));

  const payload: Json = {
    name: input.name,
    slug: input.slug,
    description: input.description ?? null,
    categoryId: input.categoryId,
    brandId: input.brandId,
    price: input.price,
    salePrice: input.salePrice,
    stock: input.stock,
    specs: input.specs ?? { "Thông số": "Giá trị" },
    isFeatured: input.isFeatured ?? false,
    isActive: input.isActive ?? true,
    images,
  };

  if (input.id) {
    payload.id = input.id;
  }

  return payload;
}

export const upsertProductResultSchema = z.discriminatedUnion("ok", [
  z
    .object({
      ok: z.literal(true),
      product_id: z.string().uuid(),
      slug: z.string(),
      previous_slug: z.string().nullable(),
      removed_storage_paths: z.array(z.string()),
    })
    .passthrough(),
  z
    .object({
      ok: z.literal(false),
      code: z.string(),
      message: z.string(),
    })
    .passthrough(),
]);

export type UpsertProductResult = z.infer<typeof upsertProductResultSchema>;

export async function callUpsertProduct(
  client: DbClient,
  payload: Json,
): Promise<UpsertProductResult> {
  const { data, error } = await client.rpc("admin_upsert_product", { p_product: payload });
  if (error) {
    throw new Error(`admin_upsert_product RPC failed: ${error.message} (${error.code ?? "no-code"})`);
  }
  return upsertProductResultSchema.parse(data);
}

export async function createProductViaAdminRpc(
  adminClient: DbClient,
  input: ProductPayloadInput,
): Promise<{ id: string; slug: string }> {
  const result = await callUpsertProduct(adminClient, buildProductPayload(input));
  if (!result.ok) {
    throw new Error(`setup admin_upsert_product failed: ${result.code} ${result.message}`);
  }
  return { id: result.product_id, slug: result.slug };
}

export const createOrderResultSchema = z.discriminatedUnion("ok", [
  z
    .object({
      ok: z.literal(true),
      order_code: z.string(),
      order_id: z.string().uuid(),
      idempotent: z.boolean().optional(),
    })
    .passthrough(),
  z
    .object({
      ok: z.literal(false),
      code: z.string(),
      message: z.string(),
      product_id: z.string().uuid().optional(),
      product_name: z.string().optional(),
      available: z.number().optional(),
      requested: z.number().optional(),
    })
    .passthrough(),
]);

export type CreateOrderResult = z.infer<typeof createOrderResultSchema>;

export type CreateOrderArgs = {
  items: { productId: string; variantId?: string; quantity: number }[];
  clientToken?: string | null;
  paymentMethod?: "cod" | "bank_transfer" | "mock_online";
  voucherCode?: string | null;
  customerName?: string;
  phone?: string;
  email?: string | null;
  shippingAddress?: string;
  note?: string | null;
};

export async function callCreateOrder(
  client: DbClient,
  args: CreateOrderArgs,
): Promise<CreateOrderResult> {
  const items: Json = args.items.map((item) => ({
    product_id: item.productId,
    ...(item.variantId ? { variant_id: item.variantId } : {}),
    quantity: item.quantity,
  }));

  const { data, error } = await client.rpc("create_order", {
    p_items: items,
    p_customer_name: args.customerName ?? "T503 Customer",
    p_phone: args.phone ?? "0901234567",
    p_email: args.email ?? undefined,
    p_shipping_address: args.shippingAddress ?? "123 Test Street, District 1",
    p_note: args.note ?? undefined,
    p_payment_method: args.paymentMethod ?? "cod",
    p_client_token: args.clientToken ?? undefined,
    p_voucher_code: args.voucherCode ?? undefined,
  });

  if (error) {
    throw new Error(`create_order RPC failed: ${error.message} (${error.code ?? "no-code"})`);
  }

  return createOrderResultSchema.parse(data);
}

export const adminActionResultSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true) }).passthrough(),
  z.object({ ok: z.literal(false), code: z.string(), message: z.string() }).passthrough(),
]);

export type AdminActionResult = z.infer<typeof adminActionResultSchema>;

export async function callAdminUpdateOrderStatus(
  client: DbClient,
  orderId: string,
  newStatus: string,
): Promise<AdminActionResult> {
  const { data, error } = await client.rpc("admin_update_order_status", {
    p_order_id: orderId,
    p_new_status: newStatus,
  });
  if (error) {
    throw new Error(`admin_update_order_status RPC failed: ${error.message} (${error.code ?? "no-code"})`);
  }
  return adminActionResultSchema.parse(data);
}

export async function callAdminUpdatePaymentStatus(
  client: DbClient,
  orderId: string,
  paymentStatus: string,
): Promise<AdminActionResult> {
  const { data, error } = await client.rpc("admin_update_payment_status", {
    p_order_id: orderId,
    p_payment_status: paymentStatus,
  });
  if (error) {
    throw new Error(`admin_update_payment_status RPC failed: ${error.message} (${error.code ?? "no-code"})`);
  }
  return adminActionResultSchema.parse(data);
}

export type SettingSnapshot = Record<string, { exists: boolean; value: Json }>;

export async function snapshotSettings(
  service: DbClient,
  keys: string[],
): Promise<SettingSnapshot> {
  const snapshot: SettingSnapshot = {};
  for (const key of keys) {
    snapshot[key] = { exists: false, value: null };
  }

  const { data, error } = await service.from("site_settings").select("key,value").in("key", keys);
  assertNoError(error, "snapshot site_settings");
  for (const row of data ?? []) {
    snapshot[row.key] = { exists: true, value: row.value };
  }
  return snapshot;
}

export async function restoreSettings(service: DbClient, snapshot: SettingSnapshot): Promise<void> {
  for (const [key, entry] of Object.entries(snapshot)) {
    if (entry.exists) {
      const { error } = await service
        .from("site_settings")
        .upsert({ key, value: entry.value as NonNullable<Json> }, { onConflict: "key" });
      assertNoError(error, `restore site_settings ${key}`);
    } else {
      const { error } = await service.from("site_settings").delete().eq("key", key);
      assertNoError(error, `remove test site_settings ${key}`);
    }
  }
}

export async function setSetting(service: DbClient, key: string, value: Json): Promise<void> {
  const { error } = await service
    .from("site_settings")
    .upsert({ key, value: value as NonNullable<Json> }, { onConflict: "key" });
  assertNoError(error, `set site_settings ${key}`);
}

export async function getProductStock(service: DbClient, productId: string): Promise<number> {
  const { data, error } = await service.from("products").select("stock").eq("id", productId).single();
  assertNoError(error, "read product stock");
  if (!data) {
    throw new Error(`Product ${productId} not found.`);
  }
  return data.stock;
}
