import "server-only";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validators/common";
import {
  adminOrderFiltersSchema,
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
} from "@/lib/validators/order";
import { adminProductFiltersSchema } from "@/lib/validators/product";
import { getCurrentUser } from "@/server/auth";
import { DEFAULT_SITE_SETTINGS, HOME_LIMITS, PAGINATION } from "@/server/constants";
import { sanitizeSearchQuery } from "@/server/lib/filter-escape";
import { getMediaUrl } from "@/server/lib/media-url";
import type {
  AdminBrandItem,
  AdminCategoryItem,
  AdminOrderRow,
  AdminProductRow,
  DashboardStats,
  OrderDetail,
  OrderSummary,
  ProductAdminForm,
  SiteSettings,
} from "@/types/domain";

const amountSchema = z.number().int().safe().nonnegative();
const stockSchema = z.number().int().safe().nonnegative();

const ORDER_SUMMARY_SELECT =
  "id, order_code, order_status, payment_method, payment_status, total, created_at, order_items(quantity)";
const ORDER_DETAIL_SELECT =
  "id, order_code, user_id, customer_name, phone, email, shipping_address, note, payment_method, payment_status, order_status, subtotal, discount_amount, voucher_code, voucher_discount_percent, shipping_fee, total, created_at, updated_at, order_items(id, product_id, product_name, product_price, quantity, line_total)";
const ADMIN_PRODUCT_SELECT =
  "id, name, slug, primary_image_path, price, sale_price, stock, category_id, category_name, is_active, is_featured, updated_at";
const ADMIN_PRODUCT_DETAIL_SELECT =
  "id, name, slug, description, category_id, brand_id, price, sale_price, stock, specs, is_featured, is_active, product_images(id, storage_path, alt, sort_order, created_at)";
const ADMIN_ORDER_SELECT =
  "id, order_code, created_at, customer_name, phone, total, order_status, payment_status, payment_method";

const recentOrdersLimitSchema = z.number().int().min(1).max(100);

const dashboardStatsRpcSchema = z.union([
  z.object({
    total_orders: amountSchema,
    pending_orders: amountSchema,
    confirmed_orders: amountSchema,
    shipping_orders: amountSchema,
    delivered_orders: amountSchema,
    cancelled_orders: amountSchema,
    revenue: amountSchema,
    total_products: amountSchema,
    active_products: amountSchema,
  }),
  z.object({
    ok: z.literal(false),
    code: z.string(),
    message: z.string().optional(),
  }),
]);

const orderSummaryRowSchema = z.object({
  id: uuidSchema,
  order_code: z.string(),
  order_status: orderStatusSchema,
  payment_method: paymentMethodSchema,
  payment_status: paymentStatusSchema,
  total: amountSchema,
  created_at: z.string(),
  order_items: z.array(
    z.object({
      quantity: z.number().int().safe().positive(),
    }),
  ),
});
const orderSummaryRowsSchema = z.array(orderSummaryRowSchema);

const orderDetailRowSchema = z.object({
  id: uuidSchema,
  order_code: z.string(),
  user_id: uuidSchema.nullable(),
  customer_name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  shipping_address: z.string(),
  note: z.string().nullable(),
  payment_method: paymentMethodSchema,
  payment_status: paymentStatusSchema,
  order_status: orderStatusSchema,
  subtotal: amountSchema,
  discount_amount: amountSchema,
  voucher_code: z.string().nullable(),
  voucher_discount_percent: z.number().int().nullable(),
  shipping_fee: amountSchema,
  total: amountSchema,
  created_at: z.string(),
  updated_at: z.string(),
  order_items: z.array(
    z.object({
      id: uuidSchema,
      product_id: uuidSchema,
      product_name: z.string(),
      product_price: amountSchema,
      quantity: z.number().int().safe().positive(),
      line_total: amountSchema,
    }),
  ),
});

const adminProductRowSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  slug: z.string(),
  primary_image_path: z.string().nullable(),
  price: amountSchema,
  sale_price: amountSchema.nullable(),
  stock: stockSchema,
  category_id: uuidSchema,
  category_name: z.string(),
  is_active: z.boolean(),
  is_featured: z.boolean(),
  updated_at: z.string(),
});
const adminProductRowsSchema = z.array(adminProductRowSchema);

const productImageRowSchema = z.object({
  id: uuidSchema,
  storage_path: z.string(),
  alt: z.string(),
  sort_order: z.number().int().safe().nonnegative(),
  created_at: z.string(),
});

const productAdminRowSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  category_id: uuidSchema,
  brand_id: uuidSchema.nullable(),
  price: amountSchema,
  sale_price: amountSchema.nullable(),
  stock: stockSchema,
  specs: z.unknown(),
  is_featured: z.boolean(),
  is_active: z.boolean(),
  product_images: z.array(productImageRowSchema),
});

const adminOrderRowSchema = z.object({
  id: uuidSchema,
  order_code: z.string(),
  created_at: z.string(),
  customer_name: z.string(),
  phone: z.string(),
  total: amountSchema,
  order_status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  payment_method: paymentMethodSchema,
});
const adminOrderRowsSchema = z.array(adminOrderRowSchema);

const embeddedProductCountSchema = z.preprocess(
  (value) => (Array.isArray(value) ? value : value == null ? [] : [value]),
  z.array(
    z.object({
      count: amountSchema,
    }),
  ),
);

const adminCategoryRowSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  image_path: z.string().nullable(),
  sort_order: z.number().int().safe().nonnegative(),
  products: embeddedProductCountSchema,
});
const adminCategoriesSchema = z.array(adminCategoryRowSchema);

const adminBrandRowSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  slug: z.string(),
  logo_path: z.string().nullable(),
  products: embeddedProductCountSchema,
});
const adminBrandsSchema = z.array(adminBrandRowSchema);

const settingSchemas = {
  site_name: z.string().trim().min(1).max(60),
  hotline: z
    .string()
    .trim()
    .max(30)
    .regex(/^[0-9+\s().-]{0,30}$/),
  contact_email: z
    .string()
    .trim()
    .max(254)
    .refine((value) => value === "" || z.string().email().safeParse(value).success),
  bank_name: z.string().trim().max(80),
  bank_account_number: z
    .string()
    .trim()
    .max(30)
    .refine((value) => value === "" || /^[0-9]{6,30}$/.test(value)),
  bank_account_holder: z.string().trim().max(80),
  bank_qr_url: z
    .string()
    .trim()
    .max(500)
    .refine((value) => {
      if (value === "") return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    })
    .transform((value) => value || null)
    .nullable(),
  shipping_fee: z.number().int().min(0).max(10_000_000),
  free_shipping_threshold: z.number().int().min(0).max(1_000_000_000),
} satisfies Record<string, z.ZodType>;

type SettingKey = keyof typeof settingSchemas;

const siteSettingRowsSchema = z.array(
  z.object({
    key: z.string(),
    value: z.unknown(),
  }),
);

function throwIfQueryError(error: { message: string } | null, message: string): void {
  if (error) {
    throw new Error(message);
  }
}

function safeMediaUrl(storagePath: string | null | undefined): string | null {
  if (!storagePath || !/^(products|categories|brands)\/[A-Za-z0-9._-]+$/.test(storagePath)) {
    return null;
  }

  return getMediaUrl(storagePath);
}

function mapSpecs(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
}

function mapOrderSummary(row: z.infer<typeof orderSummaryRowSchema>): OrderSummary {
  return {
    id: row.id,
    orderCode: row.order_code,
    orderStatus: row.order_status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    total: row.total,
    itemCount: row.order_items.reduce((sum, item) => sum + item.quantity, 0),
    createdAt: row.created_at,
  };
}

function mapOrderDetail(value: unknown): OrderDetail | null {
  if (value === null) return null;

  const parsed = orderDetailRowSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error("Admin order query returned an invalid row shape.");
  }

  const row = parsed.data;
  return {
    id: row.id,
    orderCode: row.order_code,
    userId: row.user_id,
    orderStatus: row.order_status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    shippingAddress: row.shipping_address,
    note: row.note,
    subtotal: row.subtotal,
    discountAmount: row.discount_amount,
    voucherCode: row.voucher_code,
    voucherDiscountPercent: row.voucher_discount_percent,
    shippingFee: row.shipping_fee,
    total: row.total,
    items: row.order_items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      productPrice: item.product_price,
      quantity: item.quantity,
      lineTotal: item.line_total,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAdminProductRow(row: z.infer<typeof adminProductRowSchema>): AdminProductRow {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    primaryImageUrl: safeMediaUrl(row.primary_image_path),
    price: row.price,
    salePrice: row.sale_price,
    stock: row.stock,
    categoryId: row.category_id,
    categoryName: row.category_name,
    isActive: row.is_active,
    isFeatured: row.is_featured,
    updatedAt: row.updated_at,
  };
}

function mapProductAdminRow(row: z.infer<typeof productAdminRowSchema>): ProductAdminForm {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    categoryId: row.category_id,
    brandId: row.brand_id,
    price: row.price,
    salePrice: row.sale_price,
    stock: row.stock,
    specs: mapSpecs(row.specs),
    isFeatured: row.is_featured,
    isActive: row.is_active,
    images: [...row.product_images]
      .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
      .map((image) => ({
        id: image.id,
        storagePath: image.storage_path,
        url: safeMediaUrl(image.storage_path) ?? "",
        alt: image.alt,
        sortOrder: image.sort_order,
      })),
  };
}

function mapAdminOrderRow(row: z.infer<typeof adminOrderRowSchema>): AdminOrderRow {
  return {
    id: row.id,
    orderCode: row.order_code,
    createdAt: row.created_at,
    customerName: row.customer_name,
    phone: row.phone,
    total: row.total,
    orderStatus: row.order_status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
  };
}

async function ensureAdmin(): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "admin") {
    notFound();
  }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_dashboard_stats");
  throwIfQueryError(error, "Failed to read admin dashboard statistics.");

  const parsed = dashboardStatsRpcSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Admin dashboard statistics returned an invalid shape.");
  }

  if ("ok" in parsed.data) {
    throw new Error("Admin dashboard statistics request was rejected.");
  }

  const stats = parsed.data;
  return {
    totalOrders: stats.total_orders,
    pendingOrders: stats.pending_orders,
    confirmedOrders: stats.confirmed_orders,
    shippingOrders: stats.shipping_orders,
    deliveredOrders: stats.delivered_orders,
    cancelledOrders: stats.cancelled_orders,
    revenue: stats.revenue,
    totalProducts: stats.total_products,
    activeProducts: stats.active_products,
  };
}

export async function getRecentOrders(
  limit: number = HOME_LIMITS.recentOrders,
): Promise<OrderSummary[]> {
  await ensureAdmin();

  const parsedLimit = recentOrdersLimitSchema.safeParse(limit);
  if (!parsedLimit.success) {
    throw new Error("Invalid recent orders limit.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SUMMARY_SELECT)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(parsedLimit.data);
  throwIfQueryError(error, "Failed to read recent orders.");

  const parsedRows = orderSummaryRowsSchema.safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Recent orders query returned an invalid row shape.");
  }

  return parsedRows.data.map(mapOrderSummary);
}

export async function getAdminProducts(filters: unknown = {}): Promise<{
  items: AdminProductRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  await ensureAdmin();

  const parsedFilters = adminProductFiltersSchema.safeParse(filters ?? {});
  if (!parsedFilters.success) {
    throw new Error("Invalid admin product filters.");
  }

  const { categoryId, status, page } = parsedFilters.data;
  const searchQuery = parsedFilters.data.q ? sanitizeSearchQuery(parsedFilters.data.q) : "";
  const pageSize = PAGINATION.adminProducts;

  const supabase = await createClient();

  let countQuery = supabase
    .from("catalog_products")
    .select("id", { count: "exact", head: true });
  if (categoryId) countQuery = countQuery.eq("category_id", categoryId);
  if (status === "active") countQuery = countQuery.eq("is_active", true);
  else if (status === "inactive") countQuery = countQuery.eq("is_active", false);
  if (searchQuery) countQuery = countQuery.ilike("name", `%${searchQuery}%`);

  const { count, error: countError } = await countQuery;
  throwIfQueryError(countError, "Failed to count admin products.");

  const total = count ?? 0;
  const totalPages = Math.ceil(total / pageSize);

  if (total === 0) {
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;

  let listQuery = supabase.from("catalog_products").select(ADMIN_PRODUCT_SELECT);
  if (categoryId) listQuery = listQuery.eq("category_id", categoryId);
  if (status === "active") listQuery = listQuery.eq("is_active", true);
  else if (status === "inactive") listQuery = listQuery.eq("is_active", false);
  if (searchQuery) listQuery = listQuery.ilike("name", `%${searchQuery}%`);

  const { data, error } = await listQuery
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + pageSize - 1);
  throwIfQueryError(error, "Failed to read admin products.");

  const parsedRows = adminProductRowsSchema.safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Admin products query returned an invalid row shape.");
  }

  return {
    items: parsedRows.data.map(mapAdminProductRow),
    total,
    page: currentPage,
    pageSize,
    totalPages,
  };
}

export async function getAdminProductById(id: unknown): Promise<ProductAdminForm | null> {
  await ensureAdmin();

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(ADMIN_PRODUCT_DETAIL_SELECT)
    .eq("id", parsedId.data)
    .maybeSingle();
  throwIfQueryError(error, "Failed to read admin product.");

  if (data === null) return null;

  const parsed = productAdminRowSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Admin product query returned an invalid row shape.");
  }

  return mapProductAdminRow(parsed.data);
}

export async function getAdminCategories(): Promise<AdminCategoryItem[]> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_path, sort_order, products(count)")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  throwIfQueryError(error, "Failed to read admin categories.");

  const parsed = adminCategoriesSchema.safeParse(data ?? []);
  if (!parsed.success) {
    throw new Error("Admin categories query returned an invalid row shape.");
  }

  return parsed.data.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: safeMediaUrl(row.image_path),
    sortOrder: row.sort_order,
    productCount: row.products.reduce((sum, entry) => sum + entry.count, 0),
  }));
}

export async function getAdminBrands(): Promise<AdminBrandItem[]> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("brands")
    .select("id, name, slug, logo_path, products(count)")
    .order("name", { ascending: true });
  throwIfQueryError(error, "Failed to read admin brands.");

  const parsed = adminBrandsSchema.safeParse(data ?? []);
  if (!parsed.success) {
    throw new Error("Admin brands query returned an invalid row shape.");
  }

  return parsed.data.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    logoUrl: safeMediaUrl(row.logo_path),
    productCount: row.products.reduce((sum, entry) => sum + entry.count, 0),
  }));
}

export async function getAdminOrders(filters: unknown = {}): Promise<{
  items: AdminOrderRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  await ensureAdmin();

  const parsedFilters = adminOrderFiltersSchema.safeParse(filters ?? {});
  if (!parsedFilters.success) {
    throw new Error("Invalid admin order filters.");
  }

  const { status, paymentStatus, paymentMethod, page } = parsedFilters.data;
  const searchQuery = parsedFilters.data.q ? sanitizeSearchQuery(parsedFilters.data.q) : "";
  const pageSize = PAGINATION.adminOrders;
  const orFilter = searchQuery
    ? `order_code.ilike.%${searchQuery}%,phone.ilike.%${searchQuery}%`
    : null;

  const supabase = await createClient();

  let countQuery = supabase.from("orders").select("id", { count: "exact", head: true });
  if (status) countQuery = countQuery.eq("order_status", status);
  if (paymentStatus) countQuery = countQuery.eq("payment_status", paymentStatus);
  if (paymentMethod) countQuery = countQuery.eq("payment_method", paymentMethod);
  if (orFilter) countQuery = countQuery.or(orFilter);

  const { count, error: countError } = await countQuery;
  throwIfQueryError(countError, "Failed to count admin orders.");

  const total = count ?? 0;
  const totalPages = Math.ceil(total / pageSize);

  if (total === 0) {
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;

  let listQuery = supabase.from("orders").select(ADMIN_ORDER_SELECT);
  if (status) listQuery = listQuery.eq("order_status", status);
  if (paymentStatus) listQuery = listQuery.eq("payment_status", paymentStatus);
  if (paymentMethod) listQuery = listQuery.eq("payment_method", paymentMethod);
  if (orFilter) listQuery = listQuery.or(orFilter);

  const { data, error } = await listQuery
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + pageSize - 1);
  throwIfQueryError(error, "Failed to read admin orders.");

  const parsedRows = adminOrderRowsSchema.safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Admin orders query returned an invalid row shape.");
  }

  return {
    items: parsedRows.data.map(mapAdminOrderRow),
    total,
    page: currentPage,
    pageSize,
    totalPages,
  };
}

export async function getAdminOrderById(id: unknown): Promise<OrderDetail | null> {
  await ensureAdmin();

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_DETAIL_SELECT)
    .eq("id", parsedId.data)
    .maybeSingle();
  throwIfQueryError(error, "Failed to read admin order.");

  return mapOrderDetail(data);
}

export async function getAdminSettings(): Promise<SiteSettings> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase.from("site_settings").select("key, value");
  throwIfQueryError(error, "Failed to read admin site settings.");

  const parsedRows = siteSettingRowsSchema.safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Admin settings query returned an invalid row shape.");
  }

  const values = new Map<string, unknown>();
  for (const row of parsedRows.data) {
    values.set(row.key, row.value);
  }

  const readSetting = <Key extends SettingKey>(key: Key): z.output<(typeof settingSchemas)[Key]> => {
    const parsed = settingSchemas[key].safeParse(values.get(key));
    if (parsed.success) return parsed.data as z.output<(typeof settingSchemas)[Key]>;
    return DEFAULT_SITE_SETTINGS[
      ({
        site_name: "siteName",
        hotline: "hotline",
        contact_email: "contactEmail",
        bank_name: "bankName",
        bank_account_number: "bankAccountNumber",
        bank_account_holder: "bankAccountHolder",
        bank_qr_url: "bankQrUrl",
        shipping_fee: "shippingFee",
        free_shipping_threshold: "freeShippingThreshold",
      } as const)[key]
    ] as z.output<(typeof settingSchemas)[Key]>;
  };

  return {
    siteName: readSetting("site_name"),
    hotline: readSetting("hotline"),
    contactEmail: readSetting("contact_email"),
    bankName: readSetting("bank_name"),
    bankAccountNumber: readSetting("bank_account_number"),
    bankAccountHolder: readSetting("bank_account_holder"),
    bankQrUrl: readSetting("bank_qr_url"),
    shippingFee: readSetting("shipping_fee"),
    freeShippingThreshold: readSetting("free_shipping_threshold"),
  };
}
