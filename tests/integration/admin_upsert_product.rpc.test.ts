import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Json } from "@/types/database.types";
import {
  assertNoError,
  assertTestProjectSafe,
  buildProductPayload,
  callUpsertProduct,
  cleanupTestData,
  createAnonClient,
  createCatalogFixtures,
  createProductViaAdminRpc,
  createServiceClient,
  createTestUser,
  readTestEnv,
  shortId,
  type DbClient,
  type ProductImageInput,
  type ProductPayloadInput,
  type TestEnv,
  type TestUser,
  type UpsertProductResult,
} from "./helpers";

const env = readTestEnv();

describe.skipIf(env === null)("admin_upsert_product RPC ACL/rollback/concurrency (T-404 runtime)", () => {
  const testEnv = env as TestEnv;
  const prefix = `t503-upsert-${shortId()}`;

  let service: DbClient;
  let adminUser: TestUser;
  let customer: TestUser;
  let categoryId: string;
  let brandId: string;

  const userIds: string[] = [];

  function image(name: string, sortOrder: number, alt = "Ảnh test"): ProductImageInput {
    return { storagePath: `products/${prefix}-${name}.png`, alt, sortOrder };
  }

  function productInput(
    slugSuffix: string,
    overrides: Partial<ProductPayloadInput> = {},
  ): ProductPayloadInput {
    return {
      name: `T503 Product ${slugSuffix}`,
      slug: `${prefix}-${slugSuffix}`,
      categoryId,
      brandId,
      price: 300000,
      salePrice: 250000,
      stock: 7,
      specs: { "Trọng lượng": "60 g", "Kết nối": "USB-C" },
      isFeatured: false,
      isActive: true,
      images: [image(`${slugSuffix}-main`, 0)],
      ...overrides,
    };
  }

  function expectOk(result: UpsertProductResult) {
    if (!result.ok) {
      throw new Error(`Expected admin_upsert_product ok, got ${result.code}: ${result.message}`);
    }
    return result;
  }

  async function productRowBySlug(slug: string) {
    const { data, error } = await service.from("products").select("*").eq("slug", slug).maybeSingle();
    assertNoError(error, "read product by slug");
    return data;
  }

  async function imagesByProductId(productId: string) {
    const { data, error } = await service
      .from("product_images")
      .select("id, storage_path, alt, sort_order")
      .eq("product_id", productId)
      .order("sort_order");
    assertNoError(error, "read product images");
    return data ?? [];
  }

  beforeAll(async () => {
    assertTestProjectSafe(testEnv);
    service = createServiceClient(testEnv);

    adminUser = await createTestUser(testEnv, service, `${prefix}-admin`, "admin");
    customer = await createTestUser(testEnv, service, `${prefix}-customer`, "customer");
    userIds.push(adminUser.id, customer.id);

    const fixtures = await createCatalogFixtures(service, prefix);
    categoryId = fixtures.categoryId;
    brandId = fixtures.brandId;
  });

  afterAll(async () => {
    await cleanupTestData(service, { prefix, userIds });
  });

  it("creates product and images atomically", async () => {
    const input = productInput("create", {
      name: "T503 Create Product",
      description: "Mô tả sản phẩm test",
      images: [image("create-a", 0, "Ảnh chính"), image("create-b", 1, "Ảnh phụ")],
    });

    const result = expectOk(await callUpsertProduct(adminUser.client, buildProductPayload(input)));
    expect(result.previous_slug).toBeNull();
    expect(result.removed_storage_paths).toEqual([]);

    const product = await productRowBySlug(input.slug);
    expect(product).toMatchObject({
      id: result.product_id,
      name: "T503 Create Product",
      description: "Mô tả sản phẩm test",
      category_id: categoryId,
      brand_id: brandId,
      price: 300000,
      sale_price: 250000,
      stock: 7,
      specs: input.specs,
      is_featured: false,
      is_active: true,
    });

    const images = await imagesByProductId(result.product_id);
    expect(images).toHaveLength(2);
    expect(images[0]).toMatchObject({
      storage_path: input.images?.[0]?.storagePath,
      alt: "Ảnh chính",
      sort_order: 0,
    });
    expect(images[1]).toMatchObject({
      storage_path: input.images?.[1]?.storagePath,
      alt: "Ảnh phụ",
      sort_order: 1,
    });
  });

  it("updates product, keeps retained image IDs, removes dropped images and reports removed paths", async () => {
    const imagesA = image("update-a", 0, "A cũ");
    const imagesB = image("update-b", 1, "B cũ");
    const imagesC = image("update-c", 0, "C mới");

    const created = await createProductViaAdminRpc(
      adminUser.client,
      productInput("update-original", { images: [imagesA, imagesB] }),
    );
    const beforeImages = await imagesByProductId(created.id);
    expect(beforeImages).toHaveLength(2);
    const idA = beforeImages.find((img) => img.storage_path === imagesA.storagePath)?.id;
    const idB = beforeImages.find((img) => img.storage_path === imagesB.storagePath)?.id;
    expect(idA).toBeDefined();
    expect(idB).toBeDefined();

    const renamedSlug = `${prefix}-update-renamed`;
    const updated = expectOk(
      await callUpsertProduct(
        adminUser.client,
        buildProductPayload(
          productInput("ignored", {
            id: created.id,
            name: "T503 Updated Product",
            slug: renamedSlug,
            price: 350000,
            salePrice: null,
            stock: 3,
            images: [
              { ...imagesA, alt: "A mới", sortOrder: 1 },
              imagesC,
            ],
          }),
        ),
      ),
    );

    expect(updated.product_id).toBe(created.id);
    expect(updated.slug).toBe(renamedSlug);
    expect(updated.previous_slug).toBe(created.slug);
    expect(updated.removed_storage_paths).toEqual([imagesB.storagePath]);

    const oldSlugRow = await productRowBySlug(created.slug);
    expect(oldSlugRow).toBeNull();

    const product = await productRowBySlug(renamedSlug);
    expect(product).toMatchObject({
      id: created.id,
      name: "T503 Updated Product",
      price: 350000,
      sale_price: null,
      stock: 3,
    });

    const afterImages = await imagesByProductId(created.id);
    expect(afterImages).toHaveLength(2);
    const retainedA = afterImages.find((img) => img.storage_path === imagesA.storagePath);
    expect(retainedA).toMatchObject({ id: idA, alt: "A mới", sort_order: 1 });
    expect(afterImages.some((img) => img.storage_path === imagesB.storagePath)).toBe(false);
    expect(afterImages.some((img) => img.storage_path === imagesC.storagePath)).toBe(true);
  });

  it("returns SLUG_TAKEN on create conflict without writing the product", async () => {
    const existing = await createProductViaAdminRpc(
      adminUser.client,
      productInput("slug-conflict", { name: "T503 Existing Slug Product" }),
    );

    const conflictInput = productInput("slug-conflict", {
      name: "T503 Conflicting Product",
      images: [image("slug-conflict-other", 0)],
    });
    const result = await callUpsertProduct(adminUser.client, buildProductPayload(conflictInput));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("SLUG_TAKEN");

    const { data: rows, error } = await service
      .from("products")
      .select("id, name")
      .eq("slug", existing.slug);
    assertNoError(error, "read slug conflict rows");
    expect(rows).toHaveLength(1);
    expect(rows?.[0]?.name).toBe("T503 Existing Slug Product");
  });

  it("returns SLUG_TAKEN on update conflict and rolls back product and image changes", async () => {
    const inputX = productInput("update-x", {
      name: "T503 Update X",
      stock: 4,
      images: [image("update-x-main", 0, "X ảnh")],
    });
    const inputY = productInput("update-y", {
      name: "T503 Update Y",
      images: [image("update-y-main", 0, "Y ảnh")],
    });
    const productX = await createProductViaAdminRpc(adminUser.client, inputX);
    const productY = await createProductViaAdminRpc(adminUser.client, inputY);
    const imagesXBefore = await imagesByProductId(productX.id);

    const newImage = image("update-x-new", 0);
    const result = await callUpsertProduct(
      adminUser.client,
      buildProductPayload(
        productInput("ignored", {
          id: productX.id,
          name: "T503 Update X Changed",
          slug: productY.slug,
          stock: 99,
          images: [newImage],
        }),
      ),
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("SLUG_TAKEN");

    const rowX = await productRowBySlug(productX.slug);
    expect(rowX).toMatchObject({ id: productX.id, name: "T503 Update X", stock: 4 });
    const rowY = await productRowBySlug(productY.slug);
    expect(rowY).toMatchObject({ id: productY.id, name: "T503 Update Y" });

    const imagesXAfter = await imagesByProductId(productX.id);
    expect(imagesXAfter).toEqual(imagesXBefore);
  });

  it("returns NOT_FOUND when updating a missing product id", async () => {
    const slug = `${prefix}-not-found`;
    const result = await callUpsertProduct(
      adminUser.client,
      buildProductPayload(
        productInput("not-found", {
          id: randomUUID(),
          name: "T503 Missing Product",
          slug,
        }),
      ),
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("NOT_FOUND");
    expect(await productRowBySlug(slug)).toBeNull();
  });

  it("returns IMAGE_PATH_IN_USE for duplicate paths in input or paths owned by another product", async () => {
    const owned = image("owned-path", 0);
    const ownerProduct = await createProductViaAdminRpc(
      adminUser.client,
      productInput("owner-product", { images: [owned] }),
    );

    // Duplicate path within the same payload (create).
    const dupSlug = `${prefix}-dup-path`;
    const duplicate = await callUpsertProduct(
      adminUser.client,
      buildProductPayload(
        productInput("dup-path", {
          slug: dupSlug,
          images: [{ ...owned, sortOrder: 0 }, { ...owned, alt: "dup", sortOrder: 1 }],
        }),
      ),
    );
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.code).toBe("IMAGE_PATH_IN_USE");
    expect(await productRowBySlug(dupSlug)).toBeNull();

    // Path owned by another product (update preflight).
    const target = await createProductViaAdminRpc(
      adminUser.client,
      productInput("path-target", { images: [image("path-target-main", 0)] }),
    );
    const targetImagesBefore = await imagesByProductId(target.id);

    const reuse = await callUpsertProduct(
      adminUser.client,
      buildProductPayload(
        productInput("ignored", {
          id: target.id,
          name: "T503 Path Target Changed",
          slug: target.slug,
          images: [image("path-target-main", 0), owned],
        }),
      ),
    );
    expect(reuse.ok).toBe(false);
    if (!reuse.ok) expect(reuse.code).toBe("IMAGE_PATH_IN_USE");

    const targetAfter = await productRowBySlug(target.slug);
    expect(targetAfter).toMatchObject({ id: target.id, name: "T503 Product path-target" });
    expect(await imagesByProductId(target.id)).toEqual(targetImagesBefore);
    expect(await imagesByProductId(ownerProduct.id)).toHaveLength(1);
  });

  it("returns CATEGORY_NOT_FOUND and BRAND_NOT_FOUND without writing", async () => {
    const missingCategorySlug = `${prefix}-cat-missing`;
    const categoryResult = await callUpsertProduct(
      adminUser.client,
      buildProductPayload(
        productInput("cat-missing", {
          slug: missingCategorySlug,
          categoryId: randomUUID(),
        }),
      ),
    );
    expect(categoryResult.ok).toBe(false);
    if (!categoryResult.ok) expect(categoryResult.code).toBe("CATEGORY_NOT_FOUND");
    expect(await productRowBySlug(missingCategorySlug)).toBeNull();

    const missingBrandSlug = `${prefix}-brand-missing`;
    const brandResult = await callUpsertProduct(
      adminUser.client,
      buildProductPayload(
        productInput("brand-missing", {
          slug: missingBrandSlug,
          brandId: randomUUID(),
        }),
      ),
    );
    expect(brandResult.ok).toBe(false);
    if (!brandResult.ok) expect(brandResult.code).toBe("BRAND_NOT_FOUND");
    expect(await productRowBySlug(missingBrandSlug)).toBeNull();
  });

  it("returns VALIDATION_ERROR for unknown keys or salePrice >= price", async () => {
    const slug = `${prefix}-invalid`;
    const payload = buildProductPayload(productInput("invalid", { slug }));
    if (typeof payload === "object" && payload !== null && !Array.isArray(payload)) {
      payload.extraField = "not-allowed";
    }
    const unknownKey = await callUpsertProduct(adminUser.client, payload);
    expect(unknownKey.ok).toBe(false);
    if (!unknownKey.ok) expect(unknownKey.code).toBe("VALIDATION_ERROR");

    const badSale = await callUpsertProduct(
      adminUser.client,
      buildProductPayload(productInput("invalid", { slug, price: 200000, salePrice: 200000 })),
    );
    expect(badSale.ok).toBe(false);
    if (!badSale.ok) expect(badSale.code).toBe("VALIDATION_ERROR");
    expect(await productRowBySlug(slug)).toBeNull();
  });

  it("concurrency: two creates with the same slug produce one success and one SLUG_TAKEN", async () => {
    const slug = `${prefix}-race-slug`;
    const firstPayload = buildProductPayload(
      productInput("race-slug", { slug, name: "T503 Race Slug 1", images: [image("race-slug-1", 0)] }),
    );
    const secondPayload = buildProductPayload(
      productInput("race-slug", { slug, name: "T503 Race Slug 2", images: [image("race-slug-2", 0)] }),
    );

    const results = await Promise.all([
      callUpsertProduct(adminUser.client, firstPayload),
      callUpsertProduct(adminUser.client, secondPayload),
    ]);

    const successes = results.filter((result) => result.ok);
    const failures = results.filter((result) => !result.ok);
    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);
    const failure = failures[0];
    if (failure && !failure.ok) {
      expect(failure.code).toBe("SLUG_TAKEN");
    }

    const { data: rows, error } = await service.from("products").select("id").eq("slug", slug);
    assertNoError(error, "count race slug products");
    expect(rows).toHaveLength(1);
  });

  it("concurrency: two creates reusing the same image path leave one product and one image row", async () => {
    const sharedImage = image("race-image", 0);
    const slugOne = `${prefix}-race-img-1`;
    const slugTwo = `${prefix}-race-img-2`;

    const firstPayload = buildProductPayload(
      productInput("race-img-1", { slug: slugOne, images: [sharedImage] }),
    );
    const secondPayload = buildProductPayload(
      productInput("race-img-2", { slug: slugTwo, images: [sharedImage] }),
    );

    const results = await Promise.all([
      callUpsertProduct(adminUser.client, firstPayload),
      callUpsertProduct(adminUser.client, secondPayload),
    ]);

    const successes = results.filter((result) => result.ok);
    const failures = results.filter((result) => !result.ok);
    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);
    const failure = failures[0];
    if (failure && !failure.ok) {
      expect(failure.code).toBe("IMAGE_PATH_IN_USE");
    }

    // If the loser hit the unique violation after inserting its product row, the
    // exception subtransaction must have rolled that product row back.
    const { data: products, error: productError } = await service
      .from("products")
      .select("id, slug")
      .in("slug", [slugOne, slugTwo]);
    assertNoError(productError, "read race image products");
    expect(products).toHaveLength(1);

    const { data: imageRows, error: imageError } = await service
      .from("product_images")
      .select("id, product_id")
      .eq("storage_path", sharedImage.storagePath);
    assertNoError(imageError, "read race image rows");
    expect(imageRows).toHaveLength(1);
    expect(imageRows?.[0]?.product_id).toBe(products?.[0]?.id);
  });

  it("FORBIDDEN when a customer calls the RPC directly and no row is written", async () => {
    const slug = `${prefix}-forbidden`;
    const result = await callUpsertProduct(
      customer.client,
      buildProductPayload(productInput("forbidden", { slug, name: "T503 Forbidden Product" })),
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("FORBIDDEN");
    expect(await productRowBySlug(slug)).toBeNull();
  });

  it("ACL: service_role has no EXECUTE grant on admin_upsert_product", async () => {
    const slug = `${prefix}-service-role`;
    const { data, error } = await service.rpc("admin_upsert_product", {
      p_product: buildProductPayload(productInput("service-role", { slug })) as Json,
    });

    expect(error).not.toBeNull();
    expect(data).toBeNull();
    expect(await productRowBySlug(slug)).toBeNull();
  });

  it.skipIf(env?.anonKey == null)("ACL: anonymous cannot execute admin_upsert_product", async () => {
    const anon = createAnonClient(testEnv);
    if (!anon) return;

    const slug = `${prefix}-anon`;
    const { data, error } = await anon.rpc("admin_upsert_product", {
      p_product: buildProductPayload(productInput("anon", { slug })) as Json,
    });

    expect(error).not.toBeNull();
    expect(data).toBeNull();
    expect(await productRowBySlug(slug)).toBeNull();
  });
});
