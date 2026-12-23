"use server";

import { updateTag } from "next/cache";
import { z, type ZodError } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { brandInputSchema } from "@/lib/validators/brand";
import { categoryInputSchema } from "@/lib/validators/category";
import { uuidSchema } from "@/lib/validators/common";
import { getCurrentUser } from "@/server/auth";
import type { ActionResult } from "@/types/domain";

const MEDIA_BUCKET = "media";
const UNIQUE_VIOLATION_CODE = "23505";
const FOREIGN_KEY_VIOLATION_CODE = "23503";
const SAFE_CATEGORY_IMAGE_PATH = /^categories\/[A-Za-z0-9._-]+$/;
const SAFE_BRAND_LOGO_PATH = /^brands\/[A-Za-z0-9._-]+$/;

const idRowSchema = z.object({
  id: uuidSchema,
});

const categoryRecordSchema = z.object({
  id: uuidSchema,
  image_path: z.string().nullable(),
});

const brandRecordSchema = z.object({
  id: uuidSchema,
  logo_path: z.string().nullable(),
});

// Accepts both `deleteCategory(id)` and `deleteCategory({ id })` shapes.
const idInputSchema = z.preprocess(
  (value) => (typeof value === "string" ? { id: value } : value),
  z.object({ id: uuidSchema }).strict(),
);

type CatalogEntity = "category" | "brand";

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

function forbiddenFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "FORBIDDEN",
    error: "Bạn không có quyền thực hiện thao tác này.",
  };
}

function notFoundFailure(entity: CatalogEntity): ActionResult<never> {
  return {
    ok: false,
    code: "NOT_FOUND",
    error: entity === "category" ? "Không tìm thấy danh mục." : "Không tìm thấy thương hiệu.",
  };
}

function slugTakenFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "SLUG_TAKEN",
    error: "Slug đã được sử dụng. Vui lòng chọn slug khác.",
  };
}

function inUseFailure(entity: CatalogEntity): ActionResult<never> {
  return {
    ok: false,
    code: entity === "category" ? "CATEGORY_IN_USE" : "BRAND_IN_USE",
    error:
      entity === "category"
        ? "Danh mục còn sản phẩm, không thể xóa."
        : "Thương hiệu còn sản phẩm, không thể xóa.",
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

function logUnexpectedError(context: string, error: unknown): void {
  console.error(`[admin-catalog.${context}] Unexpected server error (${getErrorName(error)})`);
}

function logStorageCleanupError(context: string, error: unknown): void {
  console.error(`[admin-catalog.${context}] Storage cleanup failed (${getErrorName(error)})`);
}

function isSafeMediaPath(path: string, prefix: "categories" | "brands"): boolean {
  const pattern = prefix === "categories" ? SAFE_CATEGORY_IMAGE_PATH : SAFE_BRAND_LOGO_PATH;
  return !path.includes("..") && pattern.test(path);
}

async function removeStorageObjectBestEffort(
  path: string | null | undefined,
  prefix: "categories" | "brands",
  context: string,
): Promise<void> {
  if (!path) {
    return;
  }

  if (!isSafeMediaPath(path, prefix)) {
    console.error(`[admin-catalog.${context}] Skipped storage cleanup for invalid media path`);
    return;
  }

  try {
    const adminClient = createAdminClient();
    const { error } = await adminClient.storage.from(MEDIA_BUCKET).remove([path]);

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

export async function upsertCategory(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    if (!(await isAdmin())) {
      return forbiddenFailure();
    }

    const parsedInput = categoryInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return validationFailure(parsedInput.error);
    }

    const data = parsedInput.data;
    const payload = {
      name: data.name,
      slug: data.slug,
      description: data.description ?? null,
      image_path: data.imagePath ?? null,
      sort_order: data.sortOrder,
    };
    const supabase = await createClient();

    if (data.id) {
      const { data: existingData, error: existingError } = await supabase
        .from("categories")
        .select("id, image_path")
        .eq("id", data.id)
        .maybeSingle();

      if (existingError) {
        logUnexpectedError("upsertCategory", existingError);
        return internalFailure();
      }

      if (existingData === null) {
        return notFoundFailure("category");
      }

      const existing = categoryRecordSchema.safeParse(existingData);
      if (!existing.success) {
        logUnexpectedError("upsertCategory", new Error("Invalid category row shape."));
        return internalFailure();
      }

      const { data: updatedData, error: updateError } = await supabase
        .from("categories")
        .update(payload)
        .eq("id", data.id)
        .select("id")
        .maybeSingle();

      if (updateError) {
        if (getErrorCode(updateError) === UNIQUE_VIOLATION_CODE) {
          return slugTakenFailure();
        }
        logUnexpectedError("upsertCategory", updateError);
        return internalFailure();
      }

      if (updatedData === null) {
        return notFoundFailure("category");
      }

      const updated = idRowSchema.safeParse(updatedData);
      if (!updated.success) {
        logUnexpectedError("upsertCategory", new Error("Invalid category update result."));
        return internalFailure();
      }

      const previousImagePath = existing.data.image_path;
      if (previousImagePath && previousImagePath !== payload.image_path) {
        await removeStorageObjectBestEffort(previousImagePath, "categories", "upsertCategory");
      }

      updateTag("categories");
      updateTag("products");

      return { ok: true, data: { id: updated.data.id } };
    }

    const { data: insertedData, error: insertError } = await supabase
      .from("categories")
      .insert(payload)
      .select("id")
      .maybeSingle();

    if (insertError) {
      if (getErrorCode(insertError) === UNIQUE_VIOLATION_CODE) {
        return slugTakenFailure();
      }
      logUnexpectedError("upsertCategory", insertError);
      return internalFailure();
    }

    if (insertedData === null) {
      logUnexpectedError("upsertCategory", new Error("Category insert returned no row."));
      return internalFailure();
    }

    const inserted = idRowSchema.safeParse(insertedData);
    if (!inserted.success) {
      logUnexpectedError("upsertCategory", new Error("Invalid category insert result."));
      return internalFailure();
    }

    updateTag("categories");
    updateTag("products");

    return { ok: true, data: { id: inserted.data.id } };
  } catch (error) {
    logUnexpectedError("upsertCategory", error);
    return internalFailure();
  }
}

export async function deleteCategory(id: unknown): Promise<ActionResult<null>> {
  try {
    if (!(await isAdmin())) {
      return forbiddenFailure();
    }

    const parsedId = idInputSchema.safeParse(id);
    if (!parsedId.success) {
      return validationFailure(parsedId.error);
    }

    const categoryId = parsedId.data.id;
    const supabase = await createClient();

    const { data: existingData, error: existingError } = await supabase
      .from("categories")
      .select("id, image_path")
      .eq("id", categoryId)
      .maybeSingle();

    if (existingError) {
      logUnexpectedError("deleteCategory", existingError);
      return internalFailure();
    }

    if (existingData === null) {
      return notFoundFailure("category");
    }

    const existing = categoryRecordSchema.safeParse(existingData);
    if (!existing.success) {
      logUnexpectedError("deleteCategory", new Error("Invalid category row shape."));
      return internalFailure();
    }

    const { count, error: countError } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId);

    if (countError) {
      logUnexpectedError("deleteCategory", countError);
      return internalFailure();
    }

    if ((count ?? 0) > 0) {
      return inUseFailure("category");
    }

    const { data: deletedData, error: deleteError } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId)
      .select("id")
      .maybeSingle();

    if (deleteError) {
      if (getErrorCode(deleteError) === FOREIGN_KEY_VIOLATION_CODE) {
        return inUseFailure("category");
      }
      logUnexpectedError("deleteCategory", deleteError);
      return internalFailure();
    }

    if (deletedData === null) {
      return notFoundFailure("category");
    }

    await removeStorageObjectBestEffort(existing.data.image_path, "categories", "deleteCategory");

    updateTag("categories");
    updateTag("products");

    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("deleteCategory", error);
    return internalFailure();
  }
}

export async function upsertBrand(input: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    if (!(await isAdmin())) {
      return forbiddenFailure();
    }

    const parsedInput = brandInputSchema.safeParse(input);
    if (!parsedInput.success) {
      return validationFailure(parsedInput.error);
    }

    const data = parsedInput.data;
    const payload = {
      name: data.name,
      slug: data.slug,
      logo_path: data.logoPath ?? null,
    };
    const supabase = await createClient();

    if (data.id) {
      const { data: existingData, error: existingError } = await supabase
        .from("brands")
        .select("id, logo_path")
        .eq("id", data.id)
        .maybeSingle();

      if (existingError) {
        logUnexpectedError("upsertBrand", existingError);
        return internalFailure();
      }

      if (existingData === null) {
        return notFoundFailure("brand");
      }

      const existing = brandRecordSchema.safeParse(existingData);
      if (!existing.success) {
        logUnexpectedError("upsertBrand", new Error("Invalid brand row shape."));
        return internalFailure();
      }

      const { data: updatedData, error: updateError } = await supabase
        .from("brands")
        .update(payload)
        .eq("id", data.id)
        .select("id")
        .maybeSingle();

      if (updateError) {
        if (getErrorCode(updateError) === UNIQUE_VIOLATION_CODE) {
          return slugTakenFailure();
        }
        logUnexpectedError("upsertBrand", updateError);
        return internalFailure();
      }

      if (updatedData === null) {
        return notFoundFailure("brand");
      }

      const updated = idRowSchema.safeParse(updatedData);
      if (!updated.success) {
        logUnexpectedError("upsertBrand", new Error("Invalid brand update result."));
        return internalFailure();
      }

      const previousLogoPath = existing.data.logo_path;
      if (previousLogoPath && previousLogoPath !== payload.logo_path) {
        await removeStorageObjectBestEffort(previousLogoPath, "brands", "upsertBrand");
      }

      updateTag("brands");
      updateTag("products");

      return { ok: true, data: { id: updated.data.id } };
    }

    const { data: insertedData, error: insertError } = await supabase
      .from("brands")
      .insert(payload)
      .select("id")
      .maybeSingle();

    if (insertError) {
      if (getErrorCode(insertError) === UNIQUE_VIOLATION_CODE) {
        return slugTakenFailure();
      }
      logUnexpectedError("upsertBrand", insertError);
      return internalFailure();
    }

    if (insertedData === null) {
      logUnexpectedError("upsertBrand", new Error("Brand insert returned no row."));
      return internalFailure();
    }

    const inserted = idRowSchema.safeParse(insertedData);
    if (!inserted.success) {
      logUnexpectedError("upsertBrand", new Error("Invalid brand insert result."));
      return internalFailure();
    }

    updateTag("brands");
    updateTag("products");

    return { ok: true, data: { id: inserted.data.id } };
  } catch (error) {
    logUnexpectedError("upsertBrand", error);
    return internalFailure();
  }
}

export async function deleteBrand(id: unknown): Promise<ActionResult<null>> {
  try {
    if (!(await isAdmin())) {
      return forbiddenFailure();
    }

    const parsedId = idInputSchema.safeParse(id);
    if (!parsedId.success) {
      return validationFailure(parsedId.error);
    }

    const brandId = parsedId.data.id;
    const supabase = await createClient();

    const { data: existingData, error: existingError } = await supabase
      .from("brands")
      .select("id, logo_path")
      .eq("id", brandId)
      .maybeSingle();

    if (existingError) {
      logUnexpectedError("deleteBrand", existingError);
      return internalFailure();
    }

    if (existingData === null) {
      return notFoundFailure("brand");
    }

    const existing = brandRecordSchema.safeParse(existingData);
    if (!existing.success) {
      logUnexpectedError("deleteBrand", new Error("Invalid brand row shape."));
      return internalFailure();
    }

    const { count, error: countError } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("brand_id", brandId);

    if (countError) {
      logUnexpectedError("deleteBrand", countError);
      return internalFailure();
    }

    if ((count ?? 0) > 0) {
      return inUseFailure("brand");
    }

    const { data: deletedData, error: deleteError } = await supabase
      .from("brands")
      .delete()
      .eq("id", brandId)
      .select("id")
      .maybeSingle();

    if (deleteError) {
      if (getErrorCode(deleteError) === FOREIGN_KEY_VIOLATION_CODE) {
        return inUseFailure("brand");
      }
      logUnexpectedError("deleteBrand", deleteError);
      return internalFailure();
    }

    if (deletedData === null) {
      return notFoundFailure("brand");
    }

    await removeStorageObjectBestEffort(existing.data.logo_path, "brands", "deleteBrand");

    updateTag("brands");
    updateTag("products");

    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("deleteBrand", error);
    return internalFailure();
  }
}
