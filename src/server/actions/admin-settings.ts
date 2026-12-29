"use server";

import { updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { siteSettingsSchema } from "@/lib/validators/settings";
import { getCurrentUser } from "@/server/auth";
import type { ActionResult } from "@/types/domain";
import type { ZodError } from "zod";

function validationFailure(error: ZodError): ActionResult<never> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    const key = typeof field === "string" ? field : "_form";
    (fieldErrors[key] ??= []).push(issue.message);
  }

  return {
    ok: false,
    code: "VALIDATION_ERROR",
    error: "Vui lòng kiểm tra lại thông tin.",
    fieldErrors,
  };
}

export async function updateSiteSettings(input: unknown): Promise<ActionResult<null>> {
  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  try {
    const user = await getCurrentUser();
    if (user === null) {
      return {
        ok: false,
        code: "UNAUTHENTICATED",
        error: "Vui lòng đăng nhập để tiếp tục.",
      };
    }

    if (user.role !== "admin") {
      return {
        ok: false,
        code: "FORBIDDEN",
        error: "Bạn không có quyền thực hiện thao tác này.",
      };
    }

    const settings = parsed.data;
    const rows = [
      { key: "site_name", value: settings.siteName },
      { key: "hotline", value: settings.hotline ?? "" },
      { key: "contact_email", value: settings.contactEmail ?? "" },
      { key: "bank_name", value: settings.bankName ?? "" },
      { key: "bank_account_number", value: settings.bankAccountNumber ?? "" },
      { key: "bank_account_holder", value: settings.bankAccountHolder ?? "" },
      // PostgREST maps JSON null in the payload to SQL NULL, but value is NOT NULL.
      { key: "bank_qr_url", value: settings.bankQrUrl ?? "" },
      { key: "shipping_fee", value: settings.shippingFee },
      { key: "free_shipping_threshold", value: settings.freeShippingThreshold },
      { key: "promo_nav_text", value: settings.promoNavText ?? "" },
      { key: "promo_nav_href", value: settings.promoNavHref ?? "" },
    ];

    const supabase = await createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert(rows, { onConflict: "key" });

    if (error) {
      const code = /^(?:[A-Z0-9]{5}|PGRST[0-9]{3})$/.test(error.code)
        ? error.code
        : "unknown";
      console.error(`[admin-settings.updateSiteSettings] Supabase upsert failed (${code})`);
      return {
        ok: false,
        code: "INTERNAL",
        error: "Đã có lỗi xảy ra, vui lòng thử lại.",
      };
    }

    updateTag("site-settings");
    return { ok: true, data: null };
  } catch (error) {
    const errorClass = error instanceof Error ? error.constructor.name : "UnknownError";
    console.error(`[admin-settings.updateSiteSettings] Unexpected server error (${errorClass})`);
    return {
      ok: false,
      code: "INTERNAL",
      error: "Đã có lỗi xảy ra, vui lòng thử lại.",
    };
  }
}
