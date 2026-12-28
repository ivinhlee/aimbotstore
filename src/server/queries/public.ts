import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { isSafeInternalPath, slugSchema } from "@/lib/validators/common";
import { productOptionGroupsSchema, productVariantsRowSchema } from "@/lib/validators/product";
import { createPublicClient } from "@/lib/supabase/public";
import { DEFAULT_SITE_SETTINGS, HOME_LIMITS, PAGINATION } from "@/server/constants";
import { escapeIlike } from "@/server/lib/filter-escape";
import { getMediaUrl } from "@/server/lib/media-url";
import type {
  BrandItem,
  CategoryItem,
  EditorialCard,
  EditorialPost,
  ProductCard,
  ProductDetail,
  FeaturedGroupCard,
  BannerItem,
  ShopParams,
  SiteSettings,
} from "@/types/domain";

const shopParamsSchema = z.object({
  q: z.string().trim().max(100),
  category: slugSchema.nullable(),
  brand: slugSchema.nullable(),
  min: z.number().int().nonnegative().safe().nullable(),
  max: z.number().int().nonnegative().safe().nullable(),
  sort: z.enum(["newest", "price_asc", "price_desc", "featured"]),
  page: z.number().int().min(1).safe(),
}).refine((params) => params.min === null || params.max === null || params.min <= params.max, {
  message: "Price minimum cannot exceed maximum.",
});

const productSlugSchema = slugSchema;
const relatedProductsInputSchema = z.object({
  categoryId: z.string().uuid(),
  excludeId: z.string().uuid(),
  limit: z.number().int().min(0).max(HOME_LIMITS.relatedProducts),
});

const settingSchemas = {
  site_name: z.string().trim().min(1).max(60),
  hotline: z.string().trim().max(30).regex(/^[0-9+\s().-]{0,30}$/),
  contact_email: z.string().trim().max(254).refine((value) =>
    value === "" || z.string().email().safeParse(value).success,
  ),
  bank_name: z.string().trim().max(80),
  bank_account_number: z.string().trim().max(30).refine((value) =>
    value === "" || /^[0-9]{6,30}$/.test(value),
  ),
  bank_account_holder: z.string().trim().max(80),
  bank_qr_url: z.string().trim().max(500).refine((value) => {
    if (value === "") return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }).transform((value) => value || null).nullable(),
  shipping_fee: z.number().int().min(0).max(10_000_000),
  free_shipping_threshold: z.number().int().min(0).max(1_000_000_000),
  promo_nav_text: z.string().trim().max(80),
  promo_nav_href: z.string().trim().max(500).refine((value) => {
    if (value === "") return true;
    if (isSafeInternalPath(value)) return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }).transform((value) => value || null).nullable(),
} satisfies Record<string, z.ZodType>;

type SettingKey = keyof typeof settingSchemas;
type SettingRow = { key: string; value: unknown };
type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  sort_order: number;
};
type BrandRow = {
  id: string;
  name: string;
  slug: string;
  logo_path: string | null;
};
type CatalogProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  sale_price: number | null;
  effective_price: number;
  stock: number;
  primary_image_path: string | null;
  brand_name: string | null;
  created_at: string;
  is_featured: boolean;
};
type ProductImageAltRow = {
  product_id: string;
  alt: string;
  sort_order: number;
  created_at: string;
};
type ProductDetailRow = {
  option_groups: unknown;
  product_variants: unknown;
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  sale_price: number | null;
  stock: number;
  specs: unknown;
  is_featured: boolean;
  created_at: string;
  categories: { name: string; slug: string } | null;
  brands: { name: string; slug: string } | null;
  product_images: {
    id: string;
    storage_path: string;
    alt: string;
    sort_order: number;
    created_at: string;
  }[];
};

function throwQueryError(error: { message: string } | null, operation: string): void {
  if (error) {
    throw new Error(`Public query failed (${operation}): ${error.message}`);
  }
}

function safeMediaUrl(storagePath: string | null | undefined): string | null {
  if (!storagePath || !/^(products|categories|brands|banners|editorial)\/[A-Za-z0-9._-]+$/.test(storagePath)) {
    return null;
  }

  return getMediaUrl(storagePath);
}

function mapCategory(row: CategoryRow): CategoryItem {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: safeMediaUrl(row.image_path),
    sortOrder: row.sort_order,
  };
}

function mapProductCard(
  row: CatalogProductRow,
  imageAlt: string | undefined,
): ProductCard {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    price: Number(row.price),
    salePrice: row.sale_price === null ? null : Number(row.sale_price),
    effectivePrice: Number(row.effective_price),
    stock: row.stock,
    imageUrl: safeMediaUrl(row.primary_image_path),
    imageAlt: imageAlt?.trim() || row.name,
    brandName: row.brand_name,
  };
}

type EditorialRow = {
  slug: string;
  title: string;
  excerpt: string | null;
  cover_path: string | null;
  body?: string;
  published_at: string;
};

function mapEditorialCard(row: EditorialRow): EditorialCard {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverUrl: safeMediaUrl(row.cover_path),
    publishedAt: row.published_at,
  };
}

function mapSpecs(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
}

async function getPrimaryImageAltMap(productIds: string[]): Promise<Map<string, string>> {
  if (productIds.length === 0) return new Map();

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("product_images")
    .select("product_id, alt, sort_order, created_at")
    .in("product_id", productIds)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  throwQueryError(error, "product image alt text");

  const rows = (data ?? []) as unknown as ProductImageAltRow[];
  const altByProduct = new Map<string, string>();
  for (const row of rows) {
    if (!altByProduct.has(row.product_id)) altByProduct.set(row.product_id, row.alt);
  }
  return altByProduct;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-settings");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value");

  throwQueryError(error, "site settings");

  const values = new Map<string, unknown>();
  for (const row of (data ?? []) as unknown as SettingRow[]) {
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

export async function getCategories(): Promise<CategoryItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_path, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  throwQueryError(error, "categories");
  return ((data ?? []) as unknown as CategoryRow[]).map(mapCategory);
}

export async function getBrands(): Promise<BrandItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("brands");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("brands")
    .select("id, name, slug, logo_path, products!inner(id)")
    .eq("products.is_active", true)
    .order("name", { ascending: true });

  throwQueryError(error, "brands");

  return ((data ?? []) as unknown as BrandRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    logoUrl: safeMediaUrl(row.logo_path),
  }));
}

export async function getHomeData(): Promise<{
  featured: ProductCard[];
  newest: ProductCard[];
  categories: CategoryItem[];
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", "categories");

  const supabase = createPublicClient();
  const [featuredResult, newestResult, categoryResult] = await Promise.all([
    supabase
      .from("catalog_products")
      .select("id, name, slug, price, sale_price, effective_price, stock, primary_image_path, brand_name, created_at, is_featured")
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(HOME_LIMITS.featuredProducts),
    supabase
      .from("catalog_products")
      .select("id, name, slug, price, sale_price, effective_price, stock, primary_image_path, brand_name, created_at, is_featured")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(HOME_LIMITS.newestProducts),
    supabase
      .from("categories")
      .select("id, name, slug, description, image_path, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  throwQueryError(featuredResult.error, "featured products");
  throwQueryError(newestResult.error, "newest products");
  throwQueryError(categoryResult.error, "home categories");

  const featuredRows = (featuredResult.data ?? []) as unknown as CatalogProductRow[];
  const newestRows = (newestResult.data ?? []) as unknown as CatalogProductRow[];
  const categoryRows = (categoryResult.data ?? []) as unknown as CategoryRow[];
  const imageAlts = await getPrimaryImageAltMap(
    [...new Set([...featuredRows, ...newestRows].map((row) => row.id))],
  );

  return {
    featured: featuredRows.map((row) => mapProductCard(row, imageAlts.get(row.id))),
    newest: newestRows.map((row) => mapProductCard(row, imageAlts.get(row.id))),
    categories: categoryRows.map(mapCategory),
  };
}

export async function getShopProducts(params: ShopParams): Promise<{
  items: ProductCard[];
  total: number;
  page: number;
  pageSize: 12;
  totalPages: number;
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const safeParams = shopParamsSchema.parse(params);
  const pageSize = PAGINATION.shopProducts;
  const offset = (safeParams.page - 1) * pageSize;
  if (!Number.isSafeInteger(offset)) {
    throw new RangeError("Shop page is outside the supported range.");
  }

  const supabase = createPublicClient();
  let query = supabase
    .from("catalog_products")
    .select("id, name, slug, price, sale_price, effective_price, stock, primary_image_path, brand_name, created_at, is_featured", {
      count: "exact",
    });

  if (safeParams.category) query = query.eq("category_slug", safeParams.category);
  if (safeParams.brand) query = query.eq("brand_slug", safeParams.brand);
  if (safeParams.min !== null) query = query.gte("effective_price", safeParams.min);
  if (safeParams.max !== null) query = query.lte("effective_price", safeParams.max);
  if (safeParams.q) query = query.ilike("name", `%${escapeIlike(safeParams.q)}%`);

  switch (safeParams.sort) {
    case "price_asc":
      query = query
        .order("effective_price", { ascending: true })
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      break;
    case "price_desc":
      query = query
        .order("effective_price", { ascending: false })
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      break;
    case "featured":
      query = query
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      break;
    case "newest":
      query = query
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      break;
  }

  const { data, error, count } = await query.range(offset, offset + pageSize - 1);
  throwQueryError(error, "shop products");

  const rows = (data ?? []) as unknown as CatalogProductRow[];
  const imageAlts = await getPrimaryImageAltMap(rows.map((row) => row.id));
  const total = count ?? 0;

  return {
    items: rows.map((row) => mapProductCard(row, imageAlts.get(row.id))),
    total,
    page: safeParams.page,
    pageSize: 12,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");

  const safeSlug = productSlugSchema.parse(slug);
  cacheTag("products", `product:${safeSlug}`);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, description, price, sale_price, stock, specs, is_featured, created_at, option_groups, product_variants(id, value_ids, stock, is_active, image_path), categories(name, slug), brands(name, slug), product_images(id, storage_path, alt, sort_order, created_at)")
    .eq("slug", safeSlug)
    .eq("is_active", true)
    .maybeSingle();

  throwQueryError(error, "product detail");
  if (!data) return null;

  const row = data as unknown as ProductDetailRow;
  if (!row.categories) {
    throw new Error("Public query returned a product without its category.");
  }

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: Number(row.price),
    salePrice: row.sale_price === null ? null : Number(row.sale_price),
    effectivePrice: Number(row.sale_price ?? row.price),
    stock: row.stock,
    specs: mapSpecs(row.specs),
    isFeatured: row.is_featured,
    optionGroups: productOptionGroupsSchema.parse(row.option_groups),
    variants: productVariantsRowSchema.parse(row.product_variants).filter((variant) => variant.isActive),
    category: { name: row.categories.name, slug: row.categories.slug },
    brand: row.brands ? { name: row.brands.name, slug: row.brands.slug } : null,
    images: [...row.product_images]
      .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
      .map((image) => ({
        id: image.id,
        storagePath: image.storage_path,
        url: safeMediaUrl(image.storage_path) ?? "",
        alt: image.alt,
        sortOrder: image.sort_order,
      }))
      .filter((image) => image.url !== ""),
    createdAt: row.created_at,
  };
}

export async function getRelatedProducts(
  categoryId: string,
  excludeId: string,
  limit = HOME_LIMITS.relatedProducts,
): Promise<ProductCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const input = relatedProductsInputSchema.parse({ categoryId, excludeId, limit });
  if (input.limit === 0) return [];

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("catalog_products")
    .select("id, name, slug, price, sale_price, effective_price, stock, primary_image_path, brand_name, created_at, is_featured")
    .eq("category_id", input.categoryId)
    .neq("id", input.excludeId)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(input.limit);

  throwQueryError(error, "related products");

  const rows = (data ?? []) as unknown as CatalogProductRow[];
  const imageAlts = await getPrimaryImageAltMap(rows.map((row) => row.id));
  return rows.map((row) => mapProductCard(row, imageAlts.get(row.id)));
}

export async function getActiveBanners(): Promise<BannerItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("banners");

  const supabase = createPublicClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("home_banners")
    .select("id, title, subtitle, image_path, href, sort_order")
    .eq("is_active", true)
    .or(bannerWindowFilter(now))
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  throwQueryError(error, "home banners");

  return ((data ?? []) as unknown as {
    id: string;
    title: string;
    subtitle: string | null;
    image_path: string | null;
    href: string | null;
    sort_order: number;
  }[]).map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: safeMediaUrl(row.image_path),
    href: row.href,
    sortOrder: row.sort_order,
  }));
}

export function bannerWindowFilter(now: string): string {
  return `and(or(starts_at.is.null,starts_at.lte.${now}),or(ends_at.is.null,ends_at.gt.${now}))`;
}

export async function getFeaturedGroups(): Promise<{
  groups: FeaturedGroupCard[];
  fallback: ProductCard[];
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag("featured", "products");

  const supabase = createPublicClient();
  const groupResult = await supabase
    .from("featured_groups")
    .select(
      "id, name, description, sort_order, featured_group_products(product_id, sort_order, catalog_products(id, name, slug, price, sale_price, effective_price, stock, primary_image_path, brand_name, created_at, is_featured))",
    )
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  throwQueryError(groupResult.error, "featured groups");

  const rows = (groupResult.data ?? []) as unknown as {
    id: string;
    name: string;
    description: string | null;
    featured_group_products: {
      product_id: string;
      sort_order: number;
      catalog_products: CatalogProductRow | null;
    }[];
  }[];

  if (rows.length === 0) {
    // Fallback D-033: không có group → is_featured top 8.
    const supabaseFallback = createPublicClient();
    const fallbackResult = await supabaseFallback
      .from("catalog_products")
      .select("id, name, slug, price, sale_price, effective_price, stock, primary_image_path, brand_name, created_at, is_featured")
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(HOME_LIMITS.featuredProducts);

    throwQueryError(fallbackResult.error, "featured fallback products");
    const fallbackRows = (fallbackResult.data ?? []) as unknown as CatalogProductRow[];
    const imageAlts = await getPrimaryImageAltMap(fallbackRows.map((row) => row.id));

    return {
      groups: [],
      fallback: fallbackRows.map((row) => mapProductCard(row, imageAlts.get(row.id))),
    };
  }

  const groups: FeaturedGroupCard[] = [];
  const allProductIds: string[] = [];
  for (const row of rows) {
    const entries = [...row.featured_group_products].sort(
      (a, b) => a.sort_order - b.sort_order || a.product_id.localeCompare(b.product_id),
    );
    for (const entry of entries) {
      if (entry.catalog_products) {
        allProductIds.push(entry.catalog_products.id);
      }
    }
  }
  const imageAlts = await getPrimaryImageAltMap([...new Set(allProductIds)]);

  for (const row of rows) {
    const entries = [...row.featured_group_products].sort(
      (a, b) => a.sort_order - b.sort_order || a.product_id.localeCompare(b.product_id),
    );
    const products = entries
      .map((entry) =>
        entry.catalog_products
          ? mapProductCard(entry.catalog_products, imageAlts.get(entry.catalog_products.id))
          : null,
      )
      .filter((product): product is ProductCard => product !== null);
    groups.push({ id: row.id, name: row.name, description: row.description, products });
  }

  return { groups, fallback: [] };
}

export async function getPublishedEditorialPosts(limit = 3): Promise<EditorialCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("editorial");

  const safeLimit = z.number().int().min(1).max(20).catch(3).parse(limit);
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("editorial_posts")
    .select("slug, title, excerpt, cover_path, published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(safeLimit);

  throwQueryError(error, "editorial posts");
  return ((data ?? []) as unknown as EditorialRow[]).map(mapEditorialCard);
}

export async function getEditorialPost(slug: string): Promise<EditorialPost | null> {
  "use cache";
  cacheLife("minutes");

  const safeSlug = slugSchema.parse(slug);
  cacheTag("editorial", `editorial:${safeSlug}`);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("editorial_posts")
    .select("slug, title, excerpt, cover_path, body, published_at")
    .eq("slug", safeSlug)
    .eq("status", "published")
    .maybeSingle();

  throwQueryError(error, "editorial post detail");
  if (!data) return null;

  const row = data as unknown as EditorialRow;
  return { ...mapEditorialCard(row), body: row.body ?? "" };
}
