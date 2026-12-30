import { supportsFeaturedCombo, withOrderComboColumns } from "@/server/queries/featured-combo";
import "server-only";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSafeInternalPath, uuidSchema } from "@/lib/validators/common";
import {
  adminOrderFiltersSchema,
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
} from "@/lib/validators/order";
import { adminProductFiltersSchema, productOptionGroupsSchema, productVariantsRowSchema } from "@/lib/validators/product";
import { getCurrentUser } from "@/server/auth";
import { DEFAULT_SITE_SETTINGS, HOME_LIMITS, PAGINATION } from "@/server/constants";
import { sanitizeSearchQuery } from "@/server/lib/filter-escape";
import { getMediaUrl } from "@/server/lib/media-url";
import type {
  AdminBrandItem,
  AdminCategoryItem,
  AdminEditorialPost,
  AdminOrderRow,
  AdminProductRow,
  DashboardStats,
  OrderDetail,
  OrderSummary,
  ProductAdminForm,
  SiteSettings,
  BannerItem,
  VoucherAdminRow,
} from "@/types/domain";

const amountSchema = z.number().int().safe().nonnegative();
const stockSchema = z.number().int().safe().nonnegative();

const ORDER_SUMMARY_SELECT =
  "id, order_code, order_status, payment_method, payment_status, total, created_at, order_items(quantity)";
const ORDER_DETAIL_SELECT =
  "id, order_code, user_id, customer_name, phone, email, shipping_address, note, payment_method, payment_status, order_status, subtotal, discount_amount, voucher_code, voucher_discount_percent, shipping_fee, total, created_at, updated_at, order_items(id, product_id, product_name, product_price, quantity, line_total, variant_id, variant_label)";
const ADMIN_PRODUCT_SELECT =
  "id, name, slug, primary_image_path, price, sale_price, stock, category_id, category_name, is_active, is_featured, updated_at";
const ADMIN_PRODUCT_DETAIL_SELECT =
  "id, name, slug, description, category_id, brand_id, price, sale_price, stock, specs, is_featured, is_active, updated_at, option_groups, product_variants(id, value_ids, stock, is_active, image_path), product_images(id, storage_path, alt, sort_order, created_at)";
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
  combo_discount_amount: amountSchema.default(0),
  combo_group_name: z.string().nullable().default(null),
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
      variant_id: z.string().uuid().nullable(),
      variant_label: z.string().nullable(),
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
  updated_at: z.iso.datetime({ offset: true }),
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
  option_groups: productOptionGroupsSchema,
  product_variants: productVariantsRowSchema,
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
  promo_nav_text: z.string().trim().max(80),
  promo_nav_href: z
    .string()
    .trim()
    .max(500)
    .refine((value) => {
      if (value === "") return true;
      if (isSafeInternalPath(value)) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    })
    .transform((value) => value || null)
    .nullable(),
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
    comboDiscountAmount: row.combo_discount_amount,
    comboGroupName: row.combo_group_name,
    voucherCode: row.voucher_code,
    voucherDiscountPercent: row.voucher_discount_percent,
    shippingFee: row.shipping_fee,
    total: row.total,
    items: row.order_items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      variantId: item.variant_id,
      variantLabel: item.variant_label,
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
    updatedAt: row.updated_at,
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
    optionGroups: row.option_groups,
    variants: row.product_variants,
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
    .select(await withOrderComboColumns(ORDER_DETAIL_SELECT))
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
        promo_nav_text: "promoNavText",
        promo_nav_href: "promoNavHref",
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
    promoNavText: readSetting("promo_nav_text"),
    promoNavHref: readSetting("promo_nav_href"),
  };
}

type AdminBannerRow = BannerItem & {
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  imagePath: string;
};

const adminBannerRowSchema = z.object({
  id: uuidSchema,
  title: z.string(),
  subtitle: z.string().nullable(),
  image_path: z.string(),
  href: z.string().nullable(),
  sort_order: z.number().int().safe().nonnegative(),
  is_active: z.boolean(),
  starts_at: z.string().nullable(),
  ends_at: z.string().nullable(),
});

export async function getAdminBanners(): Promise<AdminBannerRow[]> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("home_banners")
    .select("id, title, subtitle, image_path, href, sort_order, is_active, starts_at, ends_at")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  throwIfQueryError(error, "Failed to read admin banners.");

  const parsedRows = z.array(adminBannerRowSchema).safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Admin banners query returned an invalid row shape.");
  }

  return parsedRows.data.map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imagePath: row.image_path,
    imageUrl: safeMediaUrl(row.image_path),
    href: row.href,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
  }));
}

const adminFeaturedGroupRowSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  description: z.string().nullable(),
  sort_order: z.number().int().safe().nonnegative(),
  is_active: z.boolean(),
  combo_discount_percent: z.number().int().min(1).max(99).nullable().default(null),
  featured_group_products: z.array(
    z.object({
      product_id: uuidSchema,
      sort_order: z.number().int().safe().nonnegative(),
      products: z
        .object({
          name: z.string(),
          slug: z.string(),
          product_images: z.array(
            z.object({
              storage_path: z.string(),
              sort_order: z.number().int().safe().nonnegative(),
            }),
          ),
        })
        .nullable(),
    }),
  ),
});

const featuredProductOptionRowsSchema = z.array(
  adminProductRowSchema.pick({ id: true, name: true, slug: true, primary_image_path: true }),
);

export async function getAdminFeaturedProductOptions(): Promise<
  { id: string; name: string; slug: string; imageUrl: string | null }[]
> {
  await ensureAdmin();

  const supabase = await createClient();
  const options: { id: string; name: string; slug: string; imageUrl: string | null }[] = [];
  const pageSize = 500;
  let total: number | null = null;

  while (total === null || options.length < total) {
    const offset = options.length;
    const { data, error, count } = await supabase
      .from("catalog_products")
      .select("id, name, slug, primary_image_path", offset === 0 ? { count: "exact" } : undefined)
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);
    throwIfQueryError(error, "Failed to read featured product options.");

    if (offset === 0) total = count;
    const rows = featuredProductOptionRowsSchema.parse(data ?? []);
    if (!rows.length) break;
    for (const row of rows) {
      options.push({ id: row.id, name: row.name, slug: row.slug, imageUrl: safeMediaUrl(row.primary_image_path) });
    }
  }
  return options;
}

export async function getAdminFeaturedGroups(): Promise<
  {
    id: string;
    name: string;
    description: string | null;
    sortOrder: number;
    isActive: boolean;
    comboDiscountPercent: number | null;
    products: { productId: string; name: string; slug: string; imageUrl: string | null; sortOrder: number }[];
  }[]
> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("featured_groups")
    .select(
      `id, name, description, sort_order, is_active, featured_group_products(product_id, sort_order, products(name, slug, product_images(storage_path, sort_order)))${await supportsFeaturedCombo() ? ", combo_discount_percent" : ""}`,
    )
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  throwIfQueryError(error, "Failed to read admin featured groups.");

  const parsedRows = z.array(adminFeaturedGroupRowSchema).safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Admin featured groups query returned an invalid row shape.");
  }

  return parsedRows.data.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    comboDiscountPercent: row.combo_discount_percent,
    products: [...row.featured_group_products]
      .sort((a, b) => a.sort_order - b.sort_order || a.product_id.localeCompare(b.product_id))
      .flatMap((entry) =>
        entry.products
          ? [
              {
                productId: entry.product_id,
                name: entry.products.name,
                slug: entry.products.slug,
                imageUrl: safeMediaUrl(
                  [...entry.products.product_images].sort((a, b) => a.sort_order - b.sort_order)[0]
                    ?.storage_path,
                ),
                sortOrder: entry.sort_order,
              },
            ]
          : [],
      ),
  }));
}

const adminEditorialRowSchema = z.object({
  id: uuidSchema,
  slug: z.string(),
  title: z.string(),
  excerpt: z.string().nullable(),
  body: z.string(),
  cover_path: z.string().nullable(),
  status: z.enum(["draft", "published"]),
  published_at: z.string().nullable(),
  updated_at: z.string(),
});

function mapAdminEditorialPost(row: z.infer<typeof adminEditorialRowSchema>): AdminEditorialPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    coverPath: row.cover_path,
    coverUrl: safeMediaUrl(row.cover_path),
    status: row.status,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

export async function getAdminEditorialPosts(): Promise<AdminEditorialPost[]> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("editorial_posts")
    .select(
      "id, slug, title, excerpt, body, cover_path, status, published_at, updated_at",
    )
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false });
  throwIfQueryError(error, "Failed to read admin editorial posts.");

  const parsedRows = z.array(adminEditorialRowSchema).safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Admin editorial posts query returned an invalid row shape.");
  }

  return parsedRows.data.map(mapAdminEditorialPost);
}

export async function getAdminEditorialPostById(id: unknown): Promise<AdminEditorialPost | null> {
  await ensureAdmin();

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("editorial_posts")
    .select("id, slug, title, excerpt, body, cover_path, status, published_at, updated_at")
    .eq("id", parsedId.data)
    .maybeSingle();
  throwIfQueryError(error, "Failed to read admin editorial post.");

  if (data === null) return null;

  const parsed = adminEditorialRowSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Admin editorial post query returned an invalid row shape.");
  }

  return mapAdminEditorialPost(parsed.data);
}

const adminVoucherRowSchema = z.object({
  id: uuidSchema,
  code: z.string(),
  discount_percent: z.number().int().min(1).max(100),
  min_subtotal: amountSchema,
  max_discount: amountSchema.nullable(),
  usage_limit: z.number().int().safe().positive().nullable(),
  usage_count: amountSchema,
  is_active: z.boolean(),
  starts_at: z.string().nullable(),
  ends_at: z.string().nullable(),
  updated_at: z.string(),
  voucher_redemptions: z.array(z.object({ count: amountSchema })),
});

export async function getAdminVouchers(): Promise<VoucherAdminRow[]> {
  await ensureAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vouchers")
    .select(
      "id, code, discount_percent, min_subtotal, max_discount, usage_limit, usage_count, is_active, starts_at, ends_at, updated_at, voucher_redemptions(count)",
    )
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false });
  throwIfQueryError(error, "Failed to read admin vouchers.");

  const parsedRows = z.array(adminVoucherRowSchema).safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Admin vouchers query returned an invalid row shape.");
  }

  return parsedRows.data.map((row) => ({
    id: row.id,
    code: row.code,
    discountPercent: row.discount_percent,
    minSubtotal: row.min_subtotal,
    maxDiscount: row.max_discount,
    usageLimit: row.usage_limit,
    usageCount: row.usage_count,
    isActive: row.is_active,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    redemptionCount: row.voucher_redemptions.reduce((sum, entry) => sum + entry.count, 0),
    updatedAt: row.updated_at,
  }));
}
