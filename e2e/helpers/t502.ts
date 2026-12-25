import type { E2EServiceClient } from "./env";

/**
 * Dữ liệu E2E T-502 luôn mang prefix `t502-`; mỗi spec dùng thêm scope riêng
 * (`t502-prod-`, `t502-cancel-`, `t502-auth-`) để chạy song song an toàn và
 * cleanup không bao giờ chạm dữ liệu seed / T-501 / tài khoản E2E.
 */
export const T502_PREFIX = "t502-";
export const T502_MEDIA_BUCKET = "media";

export type T502TestProduct = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  price: number;
  stock: number;
};

export type T502CleanupSummary = {
  deletedOrders: number;
  deletedProducts: number;
  deletedProductImages: number;
  deletedCategories: number;
  deletedBrands: number;
  deletedUsers: number;
  removedStorageObjects: number;
  restoredStock: Record<string, number>;
};

export type T502RemainingCounts = {
  orders: number;
  products: number;
  categories: number;
  brands: number;
  authUsers: number;
};

type AuthUserSummary = {
  id: string;
  email: string;
};

function assertNoError(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

async function listAllAuthUsers(service: E2EServiceClient): Promise<AuthUserSummary[]> {
  const perPage = 1000;
  const users: AuthUserSummary[] = [];

  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage });
    assertNoError(error, "Liệt kê tài khoản auth trên Supabase test");

    for (const user of data.users) {
      const email = (user.email ?? "").trim().toLowerCase();
      if (email) users.push({ id: user.id, email });
    }

    if (data.users.length < perPage) break;
    if ("lastPage" in data && typeof data.lastPage === "number" && page >= data.lastPage) {
      break;
    }
  }

  return users;
}

/** Tìm auth user theo email (chỉ dùng trong test runner, service role). */
export async function findT502AuthUserByEmail(
  service: E2EServiceClient,
  email: string,
): Promise<AuthUserSummary | null> {
  const normalized = email.trim().toLowerCase();
  const users = await listAllAuthUsers(service);
  return users.find((user) => user.email === normalized) ?? null;
}

/**
 * Tạo bộ đôi danh mục + sản phẩm test T-502 bằng service role (cho các spec
 * không có AC tạo sản phẩm qua UI: admin-order-cancel, auth-account).
 * Slug luôn bắt đầu bằng `scope` để cleanup chọn đúng dữ liệu của spec đó.
 */
export async function createT502TestProduct(
  service: E2EServiceClient,
  options: { scope: string; id: string; price: number; stock: number },
): Promise<T502TestProduct> {
  const categorySlug = `${options.scope}cat-${options.id}`;
  const categoryName = `T502 Danh mục ${options.id}`.slice(0, 60);

  const { data: category, error: categoryError } = await service
    .from("categories")
    .insert({
      name: categoryName,
      slug: categorySlug,
      description: "Danh mục test T-502 (sẽ được dọn sau khi chạy).",
      sort_order: 0,
    })
    .select("id, slug")
    .single();
  assertNoError(categoryError, `Tạo danh mục test "${categorySlug}"`);
  if (!category) {
    throw new Error(`Không tạo được danh mục test "${categorySlug}".`);
  }

  const productSlug = `${options.scope}product-${options.id}`;
  const productName = `T502 Sản phẩm ${options.id}`;

  const { data: product, error: productError } = await service
    .from("products")
    .insert({
      name: productName,
      slug: productSlug,
      description: "Sản phẩm test T-502 (sẽ được dọn sau khi chạy).",
      category_id: category.id,
      brand_id: null,
      price: options.price,
      sale_price: null,
      stock: options.stock,
      specs: { "Kết nối": "USB-C", "Trọng lượng": "58 g" },
      is_featured: false,
      is_active: true,
    })
    .select("id, name, slug, price, stock")
    .single();
  assertNoError(productError, `Tạo sản phẩm test "${productSlug}"`);
  if (!product) {
    throw new Error(`Không tạo được sản phẩm test "${productSlug}".`);
  }

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    categoryId: category.id,
    categorySlug: category.slug,
    price: product.price,
    stock: product.stock,
  };
}

/** Đọc tồn kho hiện tại của sản phẩm test (service role). */
export async function getT502ProductStock(
  service: E2EServiceClient,
  productId: string,
): Promise<number> {
  const { data, error } = await service
    .from("products")
    .select("stock")
    .eq("id", productId)
    .maybeSingle();
  assertNoError(error, "Đọc tồn kho sản phẩm test T-502");
  if (!data) {
    throw new Error(`Không tìm thấy sản phẩm test T-502 id=${productId}.`);
  }
  return data.stock;
}

/** Đọc trạng thái active của sản phẩm test (service role). */
export async function getT502ProductActive(
  service: E2EServiceClient,
  productId: string,
): Promise<boolean> {
  const { data, error } = await service
    .from("products")
    .select("is_active")
    .eq("id", productId)
    .maybeSingle();
  assertNoError(error, "Đọc trạng thái hiển thị sản phẩm test T-502");
  if (!data) {
    throw new Error(`Không tìm thấy sản phẩm test T-502 id=${productId}.`);
  }
  return data.is_active;
}

export type T502ProductImageRecord = {
  storagePath: string;
  alt: string;
  sortOrder: number;
};

export type T502ProductRecord = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string;
  brandId: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  specs: Record<string, string>;
  isFeatured: boolean;
  isActive: boolean;
  images: T502ProductImageRecord[];
};

/** Đọc sản phẩm test (kèm ảnh) theo slug bằng service role — dùng để assert đã lưu DB. */
export async function findT502ProductBySlug(
  service: E2EServiceClient,
  slug: string,
): Promise<T502ProductRecord | null> {
  const { data, error } = await service
    .from("products")
    .select(
      "id, name, slug, description, category_id, brand_id, price, sale_price, stock, specs, is_featured, is_active",
    )
    .eq("slug", slug)
    .maybeSingle();
  assertNoError(error, `Đọc sản phẩm T-502 theo slug "${slug}"`);
  if (!data) return null;

  const { data: images, error: imagesError } = await service
    .from("product_images")
    .select("storage_path, alt, sort_order")
    .eq("product_id", data.id)
    .order("sort_order", { ascending: true });
  assertNoError(imagesError, `Đọc ảnh sản phẩm T-502 theo slug "${slug}"`);

  const rawSpecs: unknown = data.specs;
  const specs: Record<string, string> = {};
  if (typeof rawSpecs === "object" && rawSpecs !== null && !Array.isArray(rawSpecs)) {
    for (const [key, value] of Object.entries(rawSpecs)) {
      if (typeof value === "string") specs[key] = value;
    }
  }

  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    categoryId: data.category_id,
    brandId: data.brand_id,
    price: data.price,
    salePrice: data.sale_price,
    stock: data.stock,
    specs,
    isFeatured: data.is_featured,
    isActive: data.is_active,
    images: (images ?? []).map((image) => ({
      storagePath: image.storage_path,
      alt: image.alt,
      sortOrder: image.sort_order,
    })),
  };
}

/**
 * Dọn toàn bộ dữ liệu T-502 trong scope của một spec (service role):
 * 1. Hoàn tồn kho cho sản phẩm của các đơn chưa `cancelled` (đơn `cancelled`
 *    đã được RPC hoàn kho lúc hủy) rồi xoá đơn (order_items cascade).
 * 2. Thu thập đường dẫn Storage từ product_images / categories / brands.
 * 3. Xoá đúng thứ tự FK: product_images → products → categories/brands.
 * 4. Xoá object đã upload trong bucket `media`.
 * 5. Xoá auth user có email bắt đầu bằng scope (profile cascade).
 *
 * Chỉ đụng dữ liệu có slug/email bắt đầu bằng `scope` — không bao giờ xoá seed,
 * dữ liệu T-501 hay tài khoản E2E.
 */
export async function cleanupT502Data(
  service: E2EServiceClient,
  scope: string,
): Promise<T502CleanupSummary> {
  if (!scope.startsWith(T502_PREFIX)) {
    throw new Error(`Scope cleanup T-502 phải bắt đầu bằng "${T502_PREFIX}" (nhận "${scope}").`);
  }

  const like = `${scope}%`;

  // 1. Orders + hoàn kho cho đơn chưa hủy.
  const { data: orders, error: ordersError } = await service
    .from("orders")
    .select("id, order_status")
    .ilike("email", like);
  assertNoError(ordersError, "Tìm đơn hàng test T-502 theo email prefix");

  const orderRows = orders ?? [];
  const orderIds = orderRows.map((order) => order.id);
  const restockOrderIds = orderRows
    .filter((order) => order.order_status !== "cancelled")
    .map((order) => order.id);

  const quantityByProduct = new Map<string, number>();
  if (restockOrderIds.length > 0) {
    const { data: items, error: itemsError } = await service
      .from("order_items")
      .select("product_id, quantity")
      .in("order_id", restockOrderIds);
    assertNoError(itemsError, "Đọc order_items của đơn test T-502 để hoàn tồn kho");

    for (const item of items ?? []) {
      quantityByProduct.set(
        item.product_id,
        (quantityByProduct.get(item.product_id) ?? 0) + item.quantity,
      );
    }
  }

  if (orderIds.length > 0) {
    const { error: deleteOrdersError } = await service
      .from("orders")
      .delete()
      .in("id", orderIds);
    assertNoError(deleteOrdersError, "Xóa đơn hàng test T-502");
  }

  const restoredStock: Record<string, number> = {};
  for (const [productId, quantity] of quantityByProduct) {
    const { data: product, error: productError } = await service
      .from("products")
      .select("stock")
      .eq("id", productId)
      .maybeSingle();
    assertNoError(productError, "Đọc tồn kho sản phẩm test T-502 để hoàn trả");
    if (!product) continue;

    const nextStock = Math.min(99999, product.stock + quantity);
    const { error: updateError } = await service
      .from("products")
      .update({ stock: nextStock })
      .eq("id", productId);
    assertNoError(updateError, "Hoàn tồn kho sản phẩm test T-502 sau khi xóa đơn");
    restoredStock[productId] = quantity;
  }

  // 2. Products → product_images + thu thập storage path.
  const { data: products, error: productsError } = await service
    .from("products")
    .select("id")
    .ilike("slug", like);
  assertNoError(productsError, "Tìm sản phẩm test T-502 theo slug prefix");
  const productIds = (products ?? []).map((product) => product.id);

  let deletedProductImages = 0;
  const storagePaths: string[] = [];

  if (productIds.length > 0) {
    const { data: images, error: imagesError } = await service
      .from("product_images")
      .select("id, storage_path")
      .in("product_id", productIds);
    assertNoError(imagesError, "Đọc ảnh sản phẩm test T-502");
    deletedProductImages = (images ?? []).length;
    for (const image of images ?? []) {
      if (image.storage_path) storagePaths.push(image.storage_path);
    }

    const { error: deleteImagesError } = await service
      .from("product_images")
      .delete()
      .in("product_id", productIds);
    assertNoError(deleteImagesError, "Xóa product_images của sản phẩm test T-502");

    const { error: deleteProductsError } = await service
      .from("products")
      .delete()
      .in("id", productIds);
    assertNoError(deleteProductsError, "Xóa sản phẩm test T-502");
  }

  // 3. Categories & brands (sau products vì FK restrict) + storage path.
  const { data: categories, error: categoriesError } = await service
    .from("categories")
    .select("id, image_path")
    .ilike("slug", like);
  assertNoError(categoriesError, "Tìm danh mục test T-502 theo slug prefix");
  for (const category of categories ?? []) {
    if (category.image_path) storagePaths.push(category.image_path);
  }
  const categoryIds = (categories ?? []).map((category) => category.id);
  if (categoryIds.length > 0) {
    const { error: deleteCategoriesError } = await service
      .from("categories")
      .delete()
      .in("id", categoryIds);
    assertNoError(deleteCategoriesError, "Xóa danh mục test T-502");
  }

  const { data: brands, error: brandsError } = await service
    .from("brands")
    .select("id, logo_path")
    .ilike("slug", like);
  assertNoError(brandsError, "Tìm thương hiệu test T-502 theo slug prefix");
  for (const brand of brands ?? []) {
    if (brand.logo_path) storagePaths.push(brand.logo_path);
  }
  const brandIds = (brands ?? []).map((brand) => brand.id);
  if (brandIds.length > 0) {
    const { error: deleteBrandsError } = await service
      .from("brands")
      .delete()
      .in("id", brandIds);
    assertNoError(deleteBrandsError, "Xóa thương hiệu test T-502");
  }

  // 4. Storage objects (bucket media) đã upload cho dữ liệu T-502.
  const uniquePaths = Array.from(new Set(storagePaths));
  if (uniquePaths.length > 0) {
    const { error: removeStorageError } = await service.storage
      .from(T502_MEDIA_BUCKET)
      .remove(uniquePaths);
    assertNoError(removeStorageError, "Xóa object Storage media của dữ liệu test T-502");
  }

  // 5. Auth users đăng ký bởi spec (email prefix scope), profile cascade.
  const normalizedScope = scope.toLowerCase();
  const users = await listAllAuthUsers(service);
  const matchingUsers = users.filter((user) => user.email.startsWith(normalizedScope));
  for (const user of matchingUsers) {
    const { error: deleteUserError } = await service.auth.admin.deleteUser(user.id);
    assertNoError(deleteUserError, "Xóa tài khoản auth test T-502");
  }

  return {
    deletedOrders: orderIds.length,
    deletedProducts: productIds.length,
    deletedProductImages,
    deletedCategories: categoryIds.length,
    deletedBrands: brandIds.length,
    deletedUsers: matchingUsers.length,
    removedStorageObjects: uniquePaths.length,
    restoredStock,
  };
}

/** Đếm dữ liệu còn sót sau cleanup để afterAll tự xác nhận không còn rác T-502. */
export async function countT502Remaining(
  service: E2EServiceClient,
  scope: string,
): Promise<T502RemainingCounts> {
  if (!scope.startsWith(T502_PREFIX)) {
    throw new Error(`Scope kiểm tra T-502 phải bắt đầu bằng "${T502_PREFIX}" (nhận "${scope}").`);
  }

  const like = `${scope}%`;

  const [orders, products, categories, brands, users] = await Promise.all([
    service.from("orders").select("id", { count: "exact", head: true }).ilike("email", like),
    service.from("products").select("id", { count: "exact", head: true }).ilike("slug", like),
    service.from("categories").select("id", { count: "exact", head: true }).ilike("slug", like),
    service.from("brands").select("id", { count: "exact", head: true }).ilike("slug", like),
    listAllAuthUsers(service),
  ]);

  assertNoError(orders.error, "Đếm đơn hàng T-502 còn sót");
  assertNoError(products.error, "Đếm sản phẩm T-502 còn sót");
  assertNoError(categories.error, "Đếm danh mục T-502 còn sót");
  assertNoError(brands.error, "Đếm thương hiệu T-502 còn sót");

  const normalizedScope = scope.toLowerCase();

  return {
    orders: orders.count ?? 0,
    products: products.count ?? 0,
    categories: categories.count ?? 0,
    brands: brands.count ?? 0,
    authUsers: users.filter((user) => user.email.startsWith(normalizedScope)).length,
  };
}
