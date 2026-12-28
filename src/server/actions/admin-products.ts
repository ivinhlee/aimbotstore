"use server";

import { updateTag } from "next/cache";
import { z, type ZodError } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validators/common";
import { productInputSchema } from "@/lib/validators/product";
import { getCurrentUser } from "@/server/auth";
import type { ActionResult } from "@/types/domain";
import type { Json } from "@/types/database.types";

const MEDIA_BUCKET = "media";
const UNIQUE_VIOLATION_CODE = "23505";
const FOREIGN_KEY_VIOLATION_CODE = "23503";
const SAFE_PRODUCT_IMAGE_PATH = /^products\/[A-Za-z0-9._-]+$/;

const idRowSchema = z.object({
  id: uuidSchema,
});

const productImageRecordSchema = z.object({
  id: uuidSchema,
  storage_path: z.string(),
  alt: z.string(),
  sort_order: z.number().int().safe().nonnegative(),
});

const productWithImagesSchema = z.object({
  id: uuidSchema,
  slug: z.string(),
  product_images: z.array(productImageRecordSchema),
});

const productActiveInputSchema = z
  .object({
    id: uuidSchema,
    isActive: z.boolean(),
  })
  .strict();

// Accepts both `deleteProduct(id)` and `deleteProduct({ id })` shapes.
const idInputSchema = z.preprocess(
  (value) => (typeof value === "string" ? { id: value } : value),
  z.object({ id: uuidSchema }).strict(),
);

const adminUpsertRpcFailureCodeSchema = z.enum([
  "SLUG_TAKEN",
  "NOT_FOUND",
  "IMAGE_PATH_IN_USE",
  "CATEGORY_NOT_FOUND",
  "BRAND_NOT_FOUND",
  "FORBIDDEN",
  "VALIDATION_ERROR",
  "INTERNAL",
]);

type AdminUpsertRpcFailureCode = z.infer<typeof adminUpsertRpcFailureCodeSchema>;

const adminUpsertRpcResponseSchema = z.union([
  z
    .object({
      ok: z.literal(true),
      product_id: uuidSchema,
      slug: z.string(),
      previous_slug: z.string().nullable(),
      removed_storage_paths: z.array(z.string()),
    })
    .strict(),
  z
    .object({
      ok: z.literal(false),
      code: adminUpsertRpcFailureCodeSchema,
      message: z.string(),
    })
    .passthrough(),
]);

function validationFailure(error: ZodError): ActionResult<never> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") continue;
    (fieldErrors[field] ??= []).push(issue.message);
  }

  return {
    ok: false,
    code: "VALIDATION_ERROR",
    error: "Vui lòng kiểm tra lại thông tin.",
    fieldErrors,
  };
}

function validationFieldFailure(field: string, message: string): ActionResult<never> {
  return {
    ok: false,
    code: "VALIDATION_ERROR",
    error: "Vui lòng kiểm tra lại thông tin.",
    fieldErrors: { [field]: [message] },
  };
}

function unauthenticatedFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "UNAUTHENTICATED",
    error: "Vui lòng đăng nhập để tiếp tục.",
  };
}

function forbiddenFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "FORBIDDEN",
    error: "Bạn không có quyền thực hiện thao tác này.",
  };
}

function notFoundFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "NOT_FOUND",
    error: "Không tìm thấy sản phẩm.",
  };
}

function slugTakenFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "SLUG_TAKEN",
    error: "Slug đã được sử dụng. Vui lòng chọn slug khác.",
  };
}

function productInUseFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "PRODUCT_IN_USE",
    error: "Sản phẩm đã phát sinh đơn hàng, chỉ có thể ẩn.",
  };
}

function internalFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "INTERNAL",
    error: "Đã có lỗi xảy ra, vui lòng thử lại.",
  };
}

function getErrorName(error: unknown): string {
  if (error instanceof Error) {
    return error.name;
  }

  if (typeof error === "object" && error !== null && "name" in error) {
    const name = (error as { name?: unknown }).name;
    if (typeof name === "string" && name.length > 0) {
      return name;
    }
  }

  return "UnknownError";
}

function getErrorCode(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") {
      return code;
    }
  }

  return null;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") {
      return message;
    }
  }

  return "";
}

function logUnexpectedError(context: string, error: unknown): void {
  console.error(`[admin-products.${context}] Unexpected server error (${getErrorName(error)})`);
}

function logStorageCleanupError(context: string, error: unknown): void {
  console.error(`[admin-products.${context}] Storage cleanup failed (${getErrorName(error)})`);
}

function isSafeProductImagePath(path: string): boolean {
  return !path.includes("..") && SAFE_PRODUCT_IMAGE_PATH.test(path);
}

async function removeStorageObjectsBestEffort(
  paths: (string | null | undefined)[],
  context: string,
): Promise<void> {
  const safePaths: string[] = [];
  let skipped = 0;

  for (const path of paths) {
    if (!path) continue;
    if (!isSafeProductImagePath(path)) {
      skipped += 1;
      continue;
    }
    safePaths.push(path);
  }

  if (skipped > 0) {
    console.error(`[admin-products.${context}] Skipped storage cleanup for invalid media path`);
  }

  if (safePaths.length === 0) {
    return;
  }

  try {
    const adminClient = createAdminClient();
    const { error } = await adminClient.storage.from(MEDIA_BUCKET).remove(safePaths);

    if (error) {
      logStorageCleanupError(context, error);
    }
  } catch (error) {
    // The database mutation is already committed; never let cleanup failures fail the action.
    logStorageCleanupError(context, error);
  }
}

async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user !== null && user.role === "admin";
}

function mapRpcFailure(code: AdminUpsertRpcFailureCode, message: string): ActionResult<never> {
  switch (code) {
    case "SLUG_TAKEN":
      return slugTakenFailure();
    case "NOT_FOUND":
      return notFoundFailure();
    case "IMAGE_PATH_IN_USE":
      return validationFieldFailure("images", "Ảnh đã được sử dụng hoặc bị trùng. Vui lòng chọn ảnh khác.");
    case "CATEGORY_NOT_FOUND":
      return validationFieldFailure("categoryId", "Danh mục không tồn tại.");
    case "BRAND_NOT_FOUND":
      return validationFieldFailure("brandId", "Thương hiệu không tồn tại.");
    case "FORBIDDEN":
      return forbiddenFailure();
    case "VALIDATION_ERROR":
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        error: message || "Vui lòng kiểm tra lại thông tin sản phẩm.",
      };
    case "INTERNAL":
      return internalFailure();
  }
}

function mapRpcDatabaseError(error: unknown): ActionResult<never> {
  const code = getErrorCode(error);
  const message = getErrorMessage(error);

  if (code === UNIQUE_VIOLATION_CODE && message.includes("products_slug_key")) {
    return slugTakenFailure();
  }
  if (code === UNIQUE_VIOLATION_CODE && message.includes("product_images_storage_path_key")) {
    return validationFieldFailure("images", "Ảnh đã được sử dụng hoặc bị trùng. Vui lòng chọn ảnh khác.");
  }
  if (code === FOREIGN_KEY_VIOLATION_CODE && message.includes("products_category_id_fkey")) {
    return validationFieldFailure("categoryId", "Danh mục không tồn tại.");
  }
  if (code === FOREIGN_KEY_VIOLATION_CODE && message.includes("products_brand_id_fkey")) {
    return validationFieldFailure("brandId", "Thương hiệu không tồn tại.");
  }

  logUnexpectedError("upsertProduct", error);
  return internalFailure();
}

export async function upsertProduct(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const parsedInput = productInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return validationFailure(parsedInput.error);
    }

    const user = await getCurrentUser();
    if (user === null) {
      return unauthenticatedFailure();
    }
    if (user.role !== "admin") {
      return forbiddenFailure();
    }

    const data = parsedInput.data;
    const rpcInput: Json = {
      ...(data.id ? { id: data.id } : {}),
      ...(data.expectedUpdatedAt ? { expectedUpdatedAt: data.expectedUpdatedAt } : {}),
      name: data.name,
      slug: data.slug,
      description: data.description ?? null,
      categoryId: data.categoryId,
      brandId: data.brandId,
      price: data.price,
      salePrice: data.salePrice,
      stock: data.stock,
      specs: data.specs,
      isFeatured: data.isFeatured,
      isActive: data.isActive,
      ...(data.optionGroups && data.variants ? {
        optionGroups: data.optionGroups,
        variants: data.variants,
      } : {}),
      images: data.images.map((image) => ({
        storagePath: image.storagePath,
        alt: image.alt,
        sortOrder: image.sortOrder,
      })),
    };

    const supabase = await createClient();
    const { data: rpcData, error: rpcError } = await supabase.rpc("admin_upsert_product", {
      p_product: rpcInput,
    });

    if (rpcError) {
      return mapRpcDatabaseError(rpcError);
    }

    const parsedResponse = adminUpsertRpcResponseSchema.safeParse(rpcData);
    if (!parsedResponse.success) {
      logUnexpectedError("upsertProduct", new Error("Invalid admin_upsert_product response."));
      return internalFailure();
    }

    if (!parsedResponse.data.ok) {
      return mapRpcFailure(parsedResponse.data.code, parsedResponse.data.message);
    }

    await removeStorageObjectsBestEffort(parsedResponse.data.removed_storage_paths, "upsertProduct");

    updateTag("products");
    updateTag("brands");
    updateTag(`product:${parsedResponse.data.slug}`);
    if (parsedResponse.data.previous_slug && parsedResponse.data.previous_slug !== parsedResponse.data.slug) {
      updateTag(`product:${parsedResponse.data.previous_slug}`);
    }

    return {
      ok: true,
      data: { id: parsedResponse.data.product_id, slug: parsedResponse.data.slug },
    };
  } catch (error) {
    logUnexpectedError("upsertProduct", error);
    return internalFailure();
  }
}

export async function setProductActive(
  idOrInput: unknown,
  isActive?: unknown,
): Promise<ActionResult<null>> {
  try {
    if (!(await isAdmin())) {
      return forbiddenFailure();
    }

    const rawInput =
      typeof idOrInput === "object" && idOrInput !== null && !Array.isArray(idOrInput)
        ? idOrInput
        : { id: idOrInput, isActive };

    const parsedInput = productActiveInputSchema.safeParse(rawInput);
    if (!parsedInput.success) {
      return validationFailure(parsedInput.error);
    }

    const supabase = await createClient();
    const { data: updatedData, error: updateError } = await supabase
      .from("products")
      .update({ is_active: parsedInput.data.isActive })
      .eq("id", parsedInput.data.id)
      .select("id")
      .maybeSingle();

    if (updateError) {
      logUnexpectedError("setProductActive", updateError);
      return internalFailure();
    }

    if (updatedData === null) {
      return notFoundFailure();
    }

    const updated = idRowSchema.safeParse(updatedData);
    if (!updated.success) {
      logUnexpectedError("setProductActive", new Error("Invalid product update result."));
      return internalFailure();
    }

    updateTag("products");
    updateTag("brands");

    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("setProductActive", error);
    return internalFailure();
  }
}

export async function deleteProduct(id: unknown): Promise<ActionResult<null>> {
  try {
    if (!(await isAdmin())) {
      return forbiddenFailure();
    }

    const parsedId = idInputSchema.safeParse(id);
    if (!parsedId.success) {
      return validationFailure(parsedId.error);
    }

    const productId = parsedId.data.id;
    const supabase = await createClient();

    const { data: existingData, error: existingError } = await supabase
      .from("products")
      .select("id, slug, product_images(id, storage_path, alt, sort_order)")
      .eq("id", productId)
      .maybeSingle();

    if (existingError) {
      logUnexpectedError("deleteProduct", existingError);
      return internalFailure();
    }

    if (existingData === null) {
      return notFoundFailure();
    }

    const existing = productWithImagesSchema.safeParse(existingData);
    if (!existing.success) {
      logUnexpectedError("deleteProduct", new Error("Invalid product row shape."));
      return internalFailure();
    }

    const { count, error: countError } = await supabase
      .from("order_items")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);

    if (countError) {
      logUnexpectedError("deleteProduct", countError);
      return internalFailure();
    }

    if ((count ?? 0) > 0) {
      return productInUseFailure();
    }

    const { data: deletedData, error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", productId)
      .select("id")
      .maybeSingle();

    if (deleteError) {
      if (getErrorCode(deleteError) === FOREIGN_KEY_VIOLATION_CODE) {
        return productInUseFailure();
      }
      logUnexpectedError("deleteProduct", deleteError);
      return internalFailure();
    }

    if (deletedData === null) {
      return notFoundFailure();
    }

    const deleted = idRowSchema.safeParse(deletedData);
    if (!deleted.success) {
      logUnexpectedError("deleteProduct", new Error("Invalid product delete result."));
      return internalFailure();
    }

    await removeStorageObjectsBestEffort(
      existing.data.product_images.map((image) => image.storage_path),
      "deleteProduct",
    );

    updateTag("products");
    updateTag("brands");
    updateTag(`product:${existing.data.slug}`);

    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("deleteProduct", error);
    return internalFailure();
  }
}
