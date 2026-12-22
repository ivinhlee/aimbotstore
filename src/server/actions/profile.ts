"use server";

import { getCurrentUser } from "@/server/auth";
import { createClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "@/lib/validators/common";
import type { ActionResult } from "@/types/domain";
import type { ZodError } from "zod";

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

function logUnexpectedError(error: unknown): void {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[profile.updateProfile] Unexpected server error (${errorName})`);
}

export async function updateProfile(input: unknown): Promise<ActionResult<null>> {
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const user = await getCurrentUser();
    if (!user) {
      return {
        ok: false,
        code: "UNAUTHENTICATED",
        error: "Vui lòng đăng nhập để tiếp tục.",
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.fullName,
        ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
      })
      .eq("id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      logUnexpectedError(error);
      return {
        ok: false,
        code: "INTERNAL",
        error: "Đã có lỗi xảy ra, vui lòng thử lại.",
      };
    }

    if (!data) {
      logUnexpectedError(new Error("Profile update returned no row"));
      return {
        ok: false,
        code: "INTERNAL",
        error: "Đã có lỗi xảy ra, vui lòng thử lại.",
      };
    }

    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError(error);
    return {
      ok: false,
      code: "INTERNAL",
      error: "Đã có lỗi xảy ra, vui lòng thử lại.",
    };
  }
}
