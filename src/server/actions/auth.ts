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
  const errorName =
    typeof error === "object" && error !== null && "name" in error &&
    typeof error.name === "string"
      ? error.name
      : "UnknownError";
  const errorCode =
    typeof error === "object" && error !== null && "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "unknown";

  console.error(`[${action}] Unexpected server error`, {
    name: errorName,
    code: errorCode,
  });
}

function internalFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "INTERNAL",
    error: "Đã có lỗi xảy ra, vui lòng thử lại.",
  };
}

function emailConfirmationFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "VALIDATION_ERROR",
    error: "Vui lòng xác nhận email trước khi đăng nhập.",
  };
}

function isEmailUnconfirmed(
  user: { email_confirmed_at?: string | null } | null,
): boolean {
  return (
    user !== null &&
    (user.email_confirmed_at === null || user.email_confirmed_at === undefined)
  );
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
    const { data, error } = await supabase.auth.signUp({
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

    if (!data.user) {
      logUnexpectedError("auth.signUp", {
        name: "AuthResponseError",
        code: "missing_user",
      });
      return internalFailure();
    }

    if (!data.session) {
      if (isEmailUnconfirmed(data.user)) return emailConfirmationFailure();

      logUnexpectedError("auth.signUp", {
        name: "AuthResponseError",
        code: "missing_session",
      });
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
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      if (error.code === "email_not_confirmed") {
        return emailConfirmationFailure();
      }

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

    if (!data.session) {
      if (isEmailUnconfirmed(data.user)) return emailConfirmationFailure();

      logUnexpectedError("auth.signIn", {
        name: "AuthResponseError",
        code: "missing_session",
      });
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
