"use server";

import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/lib/validators/auth";
import { safeRedirectPath } from "@/lib/validators/common";
import type { ActionResult } from "@/types/domain";
import type { ZodError } from "zod";

type AuthRedirect = { redirectTo: string };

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

function logUnexpectedError(action: string, error: unknown): void {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[${action}] Unexpected server error (${errorName})`);
}

function internalFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "INTERNAL",
    error: "Đã có lỗi xảy ra, vui lòng thử lại.",
  };
}

function isEmailAlreadyRegistered(error: { code?: string; message: string }): boolean {
  return (
    error.code === "user_already_exists" ||
    /already registered|already exists/i.test(error.message)
  );
}

export async function signUp(input: unknown): Promise<ActionResult<AuthRedirect>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { data: { full_name: parsed.data.fullName } },
    });

    if (error) {
      if (isEmailAlreadyRegistered(error)) {
        return {
          ok: false,
          code: "EMAIL_TAKEN",
          error: "Email này đã được đăng ký.",
        };
      }

      logUnexpectedError("auth.signUp", error);
      return internalFailure();
    }

    return { ok: true, data: { redirectTo: "/account" } };
  } catch (error) {
    logUnexpectedError("auth.signUp", error);
    return internalFailure();
  }
}

export async function signIn(input: unknown): Promise<ActionResult<AuthRedirect>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return validationFailure(parsed.error);

  const redirectTo = safeRedirectPath(parsed.data.next, "/account");

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      if (
        error.code === "invalid_credentials" ||
        error.name === "AuthInvalidCredentialsError"
      ) {
        return {
          ok: false,
          code: "INVALID_CREDENTIALS",
          error: "Email hoặc mật khẩu không đúng.",
        };
      }

      logUnexpectedError("auth.signIn", error);
      return internalFailure();
    }

    return { ok: true, data: { redirectTo } };
  } catch (error) {
    logUnexpectedError("auth.signIn", error);
    return internalFailure();
  }
}

export async function signOut(): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      logUnexpectedError("auth.signOut", error);
      return {
        ok: false,
        code: "INTERNAL",
        error: "Không thể đăng xuất lúc này, vui lòng thử lại.",
      };
    }

    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("auth.signOut", error);
    return {
      ok: false,
      code: "INTERNAL",
      error: "Không thể đăng xuất lúc này, vui lòng thử lại.",
    };
  }
}
