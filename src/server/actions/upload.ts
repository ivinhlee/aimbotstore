"use server";

import { randomUUID } from "node:crypto";
import { z, type ZodError } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/server/auth";
import {
  MAX_MEDIA_FILE_BYTES,
  validateImageUpload,
} from "@/server/lib/image-signature";
import { getMediaUrl } from "@/server/lib/media-url";
import type { ActionResult } from "@/types/domain";

type UploadedMedia = {
  storagePath: string;
  url: string;
};

const MEDIA_BUCKET = "media";
const MEDIA_CACHE_CONTROL_SECONDS = "31536000";

const uploadMetaSchema = z.object({
  kind: z.enum(["products", "categories", "brands", "banners", "editorial"], "Loại tệp tải lên không hợp lệ."),
});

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

function fieldErrorFailure(
  field: string,
  message: string,
  code: "VALIDATION_ERROR" | "FILE_TOO_LARGE" | "UNSUPPORTED_FILE_TYPE",
): ActionResult<never> {
  return {
    ok: false,
    code,
    error: message,
    fieldErrors: { [field]: [message] },
  };
}

function forbiddenFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "FORBIDDEN",
    error: "Bạn không có quyền thực hiện thao tác này.",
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

function logUnexpectedError(context: string, error: unknown): void {
  console.error(`[upload.uploadMedia] ${context} failed (${getErrorName(error)})`);
}

export async function uploadMedia(formData: FormData): Promise<ActionResult<UploadedMedia>> {
  try {
    if (!(formData instanceof FormData)) {
      return fieldErrorFailure("file", "Dữ liệu tải lên không hợp lệ.", "VALIDATION_ERROR");
    }

    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return forbiddenFailure();
    }

    const parsedMeta = uploadMetaSchema.safeParse({ kind: formData.get("kind") });
    if (!parsedMeta.success) {
      return validationFailure(parsedMeta.error);
    }

    const { kind } = parsedMeta.data;
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return fieldErrorFailure("file", "Vui lòng chọn ảnh để tải lên.", "VALIDATION_ERROR");
    }

    if (fileEntry.size === 0) {
      return fieldErrorFailure("file", "Ảnh không được để trống.", "VALIDATION_ERROR");
    }

    if (fileEntry.size > MAX_MEDIA_FILE_BYTES) {
      return fieldErrorFailure(
        "file",
        "Ảnh vượt quá dung lượng tối đa 5 MB.",
        "FILE_TOO_LARGE",
      );
    }

    const buffer = new Uint8Array(await fileEntry.arrayBuffer());
    const validated = validateImageUpload({
      buffer,
      mime: fileEntry.type,
      fileName: fileEntry.name,
    });

    if (!validated) {
      return fieldErrorFailure(
        "file",
        "Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP hợp lệ.",
        "UNSUPPORTED_FILE_TYPE",
      );
    }

    const storagePath = `${kind}/${randomUUID()}.${validated.extension}`;
    const url = getMediaUrl(storagePath);
    if (!url) {
      console.error("[upload.uploadMedia] media-url unavailable (MissingBaseUrl)");
      return internalFailure();
    }

    const adminClient = createAdminClient();
    const { error: uploadError } = await adminClient.storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, buffer, {
        contentType: validated.mime,
        cacheControl: MEDIA_CACHE_CONTROL_SECONDS,
        upsert: false,
      });

    if (uploadError) {
      logUnexpectedError("storage", uploadError);
      return internalFailure();
    }

    return { ok: true, data: { storagePath, url } };
  } catch (error) {
    logUnexpectedError("action", error);
    return internalFailure();
  }
}
