"use server";

import { updateTag } from "next/cache";
import { z, type ZodError } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validators/common";
import {
  bannerInputSchema,
  editorialPostInputSchema,
  featuredGroupInputSchema,
} from "@/lib/validators/content";
import { getCurrentUser } from "@/server/auth";
import { supportsFeaturedCombo } from "@/server/queries/featured-combo";
import type { ActionResult, ErrorCode } from "@/types/domain";
import type { Json } from "@/types/database.types";

const MEDIA_BUCKET = "media";
const UNIQUE_VIOLATION_CODE = "23505";
const SAFE_MEDIA_PATH = /^(banners|editorial)\/[A-Za-z0-9._-]+$/;

const idInputSchema = z.preprocess(
  (value) => (typeof value === "string" ? { id: value } : value),
  z.object({ id: uuidSchema }).strict(),
);

const rpcResponseSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), group_id: uuidSchema }).passthrough(),
  z.object({ ok: z.literal(false), code: z.string(), message: z.string().optional() }).passthrough(),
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

function failure(code: ErrorCode, error: string): ActionResult<never> {
  return { ok: false, code, error };
}

function internalFailure(): ActionResult<never> {
  return failure("INTERNAL", "Đã có lỗi xảy ra, vui lòng thử lại.");
}

function logUnexpectedError(context: string, error: unknown): void {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[admin-content.${context}] Unexpected server error (${errorName})`);
}

async function requireAdminAction(): Promise<ActionResult<never> | null> {
  const user = await getCurrentUser();
  if (user === null) {
    return failure("UNAUTHENTICATED", "Vui lòng đăng nhập để tiếp tục.");
  }
  if (user.role !== "admin") {
    return failure("FORBIDDEN", "Bạn không có quyền thực hiện thao tác này.");
  }
  return null;
}

async function removeStorageObjectsBestEffort(
  paths: (string | null | undefined)[],
  context: string,
): Promise<void> {
  const safePaths = paths.filter(
    (path): path is string => !!path && SAFE_MEDIA_PATH.test(path),
  );
  if (safePaths.length === 0) return;

  try {
    const adminClient = createAdminClient();
    const { error } = await adminClient.storage.from(MEDIA_BUCKET).remove(safePaths);
    if (error) {
      console.error(`[admin-content.${context}] Storage cleanup failed (${error.message})`);
    }
  } catch (error) {
    console.error(`[admin-content.${context}] Storage cleanup failed`, error);
  }
}

// ============================================================================
// Banners
// ============================================================================

export async function upsertBanner(input: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedInput = bannerInputSchema.safeParse(input);
    if (!parsedInput.success) return validationFailure(parsedInput.error);

    const data = parsedInput.data;
    const values = {
      title: data.title,
      subtitle: data.subtitle,
      image_path: data.imagePath,
      href: data.href,
      sort_order: data.sortOrder,
      is_active: data.isActive,
      starts_at: data.startsAt ?? null,
      ends_at: data.endsAt ?? null,
    };

    const supabase = await createClient();
    const query = supabase.from("home_banners");
    const { data: row, error } = data.id
      ? await query.update(values).eq("id", data.id).select("id").maybeSingle()
      : await query.insert(values).select("id").maybeSingle();

    if (error) {
      logUnexpectedError("upsertBanner", error);
      return internalFailure();
    }
    if (row === null) return failure("NOT_FOUND", "Không tìm thấy banner.");

    updateTag("banners");
    return { ok: true, data: { id: row.id } };
  } catch (error) {
    logUnexpectedError("upsertBanner", error);
    return internalFailure();
  }
}

export async function deleteBanner(id: unknown): Promise<ActionResult<null>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedId = idInputSchema.safeParse(id);
    if (!parsedId.success) return validationFailure(parsedId.error);

    const supabase = await createClient();
    const { data: existing, error: existingError } = await supabase
      .from("home_banners")
      .select("image_path")
      .eq("id", parsedId.data.id)
      .maybeSingle();
    if (existingError) {
      logUnexpectedError("deleteBanner", existingError);
      return internalFailure();
    }
    if (existing === null) return failure("NOT_FOUND", "Không tìm thấy banner.");

    const { data: deleted, error } = await supabase
      .from("home_banners")
      .delete()
      .eq("id", parsedId.data.id)
      .select("id")
      .maybeSingle();
    if (error) {
      logUnexpectedError("deleteBanner", error);
      return internalFailure();
    }
    if (deleted === null) return failure("NOT_FOUND", "Không tìm thấy banner.");

    await removeStorageObjectsBestEffort(
      [existing.image_path as unknown as string],
      "deleteBanner",
    );
    updateTag("banners");
    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("deleteBanner", error);
    return internalFailure();
  }
}

// ============================================================================
// Featured groups
// ============================================================================

export async function upsertFeaturedGroup(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedInput = featuredGroupInputSchema.safeParse(input);
    if (!parsedInput.success) return validationFailure(parsedInput.error);

    const data = parsedInput.data;
    const comboAvailable = data.comboDiscountPercent !== undefined && await supportsFeaturedCombo();
    if (data.comboDiscountPercent != null && !comboAvailable) {
      const message = "Cần cập nhật cơ sở dữ liệu trước khi bật combo.";
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        error: message,
        fieldErrors: { comboDiscountPercent: [message] },
      };
    }
    const payload: Json = {
      ...(data.id ? { id: data.id } : {}),
      name: data.name,
      description: data.description,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
      ...(comboAvailable ? { comboDiscountPercent: data.comboDiscountPercent } : {}),
      products: data.products.map((product) => ({
        productId: product.productId,
        sortOrder: product.sortOrder,
      })),
    };

    const supabase = await createClient();
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      "admin_upsert_featured_group",
      { p_group: payload },
    );

    if (rpcError) {
      logUnexpectedError("upsertFeaturedGroup", rpcError);
      return internalFailure();
    }

    const parsedResponse = rpcResponseSchema.safeParse(rpcData);
    if (!parsedResponse.success) {
      logUnexpectedError("upsertFeaturedGroup", new Error("Invalid RPC response."));
      return internalFailure();
    }
    if (!parsedResponse.data.ok) {
      switch (parsedResponse.data.code) {
        case "NOT_FOUND":
          return failure("NOT_FOUND", "Không tìm thấy nhóm sản phẩm nổi bật.");
        case "PRODUCT_NOT_FOUND":
          return {
            ok: false,
            code: "VALIDATION_ERROR",
            error: "Sản phẩm trong nhóm không tồn tại hoặc đã bị ẩn.",
            fieldErrors: { products: ["Sản phẩm không tồn tại hoặc đã bị ẩn."] },
          };
        case "FORBIDDEN":
          return failure("FORBIDDEN", "Bạn không có quyền thực hiện thao tác này.");
        default:
          return {
            ok: false,
            code: "VALIDATION_ERROR",
            error: parsedResponse.data.message ?? "Dữ liệu nhóm không hợp lệ.",
          };
      }
    }

    updateTag("featured");
    updateTag("products");
    return { ok: true, data: { id: parsedResponse.data.group_id } };
  } catch (error) {
    logUnexpectedError("upsertFeaturedGroup", error);
    return internalFailure();
  }
}

export async function deleteFeaturedGroup(id: unknown): Promise<ActionResult<null>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedId = idInputSchema.safeParse(id);
    if (!parsedId.success) return validationFailure(parsedId.error);

    const supabase = await createClient();
    const { data: deleted, error } = await supabase
      .from("featured_groups")
      .delete()
      .eq("id", parsedId.data.id)
      .select("id")
      .maybeSingle();
    if (error) {
      logUnexpectedError("deleteFeaturedGroup", error);
      return internalFailure();
    }
    if (deleted === null) return failure("NOT_FOUND", "Không tìm thấy nhóm sản phẩm nổi bật.");

    updateTag("featured");
    updateTag("products");
    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("deleteFeaturedGroup", error);
    return internalFailure();
  }
}

// ============================================================================
// Editorial posts
// ============================================================================

export async function upsertEditorialPost(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedInput = editorialPostInputSchema.safeParse(input);
    if (!parsedInput.success) return validationFailure(parsedInput.error);

    const data = parsedInput.data;
    let publishedAt = data.publishedAt ?? null;
    let previousSlug: string | null = null;

    const supabase = await createClient();
    if (data.id) {
      const { data: existing, error: existingError } = await supabase
        .from("editorial_posts")
        .select("slug, status, published_at")
        .eq("id", data.id)
        .maybeSingle();
      if (existingError) {
        logUnexpectedError("upsertEditorialPost.lookup", existingError);
        return internalFailure();
      }
      if (existing === null) {
        return failure("NOT_FOUND", "Không tìm thấy bài viết.");
      }
      previousSlug = existing.slug as unknown as string;
      if (data.status === "published" && publishedAt === null) {
        // Preserve the original publication date when editing an already published post.
        publishedAt = existing.status === "published" && existing.published_at
          ? new Date(existing.published_at as unknown as string)
          : new Date();
      }
    } else if (data.status === "published" && publishedAt === null) {
      publishedAt = new Date();
    }

    const values = {
      slug: data.slug,
      title: data.title,
      excerpt: data.excerpt,
      body: data.body,
      cover_path: data.coverPath,
      status: data.status,
      published_at: publishedAt,
    };

    const query = supabase.from("editorial_posts");
    const { data: row, error } = data.id
      ? await query.update(values).eq("id", data.id).select("id, slug").maybeSingle()
      : await query.insert(values).select("id, slug").maybeSingle();

    if (error) {
      if (
        error.code === UNIQUE_VIOLATION_CODE &&
        (error.message.includes("editorial_posts_slug_key") ||
          error.message.includes("slug"))
      ) {
        return failure("SLUG_TAKEN", "Slug đã được sử dụng. Vui lòng chọn slug khác.");
      }
      logUnexpectedError("upsertEditorialPost", error);
      return internalFailure();
    }
    if (row === null) return failure("NOT_FOUND", "Không tìm thấy bài viết.");

    updateTag("editorial");
    updateTag(`editorial:${row.slug}`);
    if (previousSlug && previousSlug !== row.slug) {
      updateTag(`editorial:${previousSlug}`);
    }
    return { ok: true, data: { id: row.id, slug: row.slug } };
  } catch (error) {
    logUnexpectedError("upsertEditorialPost", error);
    return internalFailure();
  }
}

export async function deleteEditorialPost(id: unknown): Promise<ActionResult<null>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedId = idInputSchema.safeParse(id);
    if (!parsedId.success) return validationFailure(parsedId.error);

    const supabase = await createClient();
    const { data: existing, error: existingError } = await supabase
      .from("editorial_posts")
      .select("cover_path, slug")
      .eq("id", parsedId.data.id)
      .maybeSingle();
    if (existingError) {
      logUnexpectedError("deleteEditorialPost", existingError);
      return internalFailure();
    }
    if (existing === null) return failure("NOT_FOUND", "Không tìm thấy bài viết.");

    const { data: deleted, error } = await supabase
      .from("editorial_posts")
      .delete()
      .eq("id", parsedId.data.id)
      .select("id")
      .maybeSingle();
    if (error) {
      logUnexpectedError("deleteEditorialPost", error);
      return internalFailure();
    }
    if (deleted === null) return failure("NOT_FOUND", "Không tìm thấy bài viết.");

    await removeStorageObjectsBestEffort(
      [existing.cover_path as unknown as string],
      "deleteEditorialPost",
    );
    updateTag("editorial");
    updateTag(`editorial:${existing.slug}`);
    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("deleteEditorialPost", error);
    return internalFailure();
  }
}
