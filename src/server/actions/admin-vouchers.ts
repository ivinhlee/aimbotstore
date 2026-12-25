"use server";

import { updateTag } from "next/cache";
import { z, type ZodError } from "zod";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validators/common";
import { voucherAdminSchema } from "@/lib/validators/voucher";
import { getCurrentUser } from "@/server/auth";
import type { ActionResult, ErrorCode } from "@/types/domain";

const UNIQUE_VIOLATION_CODE = "23505";

const idActiveInputSchema = z.object({ id: uuidSchema, isActive: z.boolean() }).strict();
const idInputSchema = z.preprocess(
  (value) => (typeof value === "string" ? { id: value } : value),
  z.object({ id: uuidSchema }).strict(),
);

type VoucherRow = {
  id: string;
  code: string;
  discount_percent: number;
  min_subtotal: number;
  max_discount: number | null;
  usage_limit: number | null;
  usage_count: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
};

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
  console.error(`[admin-vouchers.${context}] Unexpected server error (${errorName})`);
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

async function countRedemptions(
  supabase: Awaited<ReturnType<typeof createClient>>,
  voucherId: string,
): Promise<number | null> {
  const { count, error } = await supabase
    .from("voucher_redemptions")
    .select("id", { count: "exact", head: true })
    .eq("voucher_id", voucherId);
  if (error) return null;
  return count ?? 0;
}

function isVoucherRow(value: unknown): value is VoucherRow {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.code === "string" &&
    typeof row.discount_percent === "number" &&
    typeof row.min_subtotal === "number" &&
    typeof row.usage_count === "number" &&
    typeof row.is_active === "boolean"
  );
}

export async function upsertVoucher(input: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedInput = voucherAdminSchema.safeParse(input);
    if (!parsedInput.success) return validationFailure(parsedInput.error);

    const data = parsedInput.data;
    const supabase = await createClient();

    if (data.id) {
      // Khóa trường tài chính khi đã có redemption (D-034): code/discountPercent/
      // minSubtotal/maxDiscount phải bằng cũ; usageLimit chỉ tăng ≥ usage_count.
      const { data: existing, error: existingError } = await supabase
        .from("vouchers")
        .select(
          "id, code, discount_percent, min_subtotal, max_discount, usage_limit, usage_count, is_active, starts_at, ends_at",
        )
        .eq("id", data.id)
        .maybeSingle();
      if (existingError) {
        logUnexpectedError("upsertVoucher", existingError);
        return internalFailure();
      }
      if (existing === null || !isVoucherRow(existing)) {
        return failure("NOT_FOUND", "Không tìm thấy voucher.");
      }

      const redemptionCount = await countRedemptions(supabase, existing.id);
      if (redemptionCount === null) {
        logUnexpectedError("upsertVoucher", new Error("Failed to count redemptions."));
        return internalFailure();
      }

      if (redemptionCount > 0) {
        const locked = [
          { field: "code", current: existing.code, next: data.code, label: "Mã" },
          {
            field: "discountPercent",
            current: existing.discount_percent,
            next: data.discountPercent,
            label: "Phần trăm giảm giá",
          },
          {
            field: "minSubtotal",
            current: existing.min_subtotal,
            next: data.minSubtotal,
            label: "Ngưỡng đơn tối thiểu",
          },
          {
            field: "maxDiscount",
            current: existing.max_discount,
            next: data.maxDiscount,
            label: "Trần giảm giá",
          },
        ];
        for (const item of locked) {
          if (item.current !== item.next) {
            return {
              ok: false,
              code: "VALIDATION_ERROR",
              error: `${item.label} không thể thay đổi vì voucher đã có lượt sử dụng.`,
              fieldErrors: { [item.field]: [`${item.label} không thể thay đổi.`] },
            };
          }
        }
        if (data.usageLimit !== null && data.usageLimit < existing.usage_count) {
          return {
            ok: false,
            code: "VALIDATION_ERROR",
            error: "Giới hạn lượt dùng không được nhỏ hơn số lượt đã sử dụng.",
            fieldErrors: { usageLimit: ["Giới hạn lượt dùng không được nhỏ hơn số lượt đã sử dụng."] },
          };
        }
      }
    }

    const values = {
      code: data.code,
      discount_percent: data.discountPercent,
      min_subtotal: data.minSubtotal,
      max_discount: data.maxDiscount,
      usage_limit: data.usageLimit,
      is_active: data.isActive,
      starts_at: data.startsAt ?? null,
      ends_at: data.endsAt ?? null,
    };

    const query = supabase.from("vouchers");
    const { data: row, error } = data.id
      ? await query.update(values).eq("id", data.id).select("id").maybeSingle()
      : await query.insert(values).select("id").maybeSingle();

    if (error) {
      if (error.code === UNIQUE_VIOLATION_CODE && error.message.includes("vouchers_code_key")) {
        return failure("CODE_TAKEN", "Mã giảm giá đã tồn tại. Vui lòng chọn mã khác.");
      }
      logUnexpectedError("upsertVoucher", error);
      return internalFailure();
    }
    if (row === null) return failure("NOT_FOUND", "Không tìm thấy voucher.");

    updateTag("vouchers");
    return { ok: true, data: { id: row.id } };
  } catch (error) {
    logUnexpectedError("upsertVoucher", error);
    return internalFailure();
  }
}

export async function setVoucherActive(
  idOrInput: unknown,
  isActive?: unknown,
): Promise<ActionResult<null>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const rawInput =
      typeof idOrInput === "object" && idOrInput !== null && !Array.isArray(idOrInput)
        ? idOrInput
        : { id: idOrInput, isActive };
    const parsedInput = idActiveInputSchema.safeParse(rawInput);
    if (!parsedInput.success) return validationFailure(parsedInput.error);

    const supabase = await createClient();
    const { data: updated, error } = await supabase
      .from("vouchers")
      .update({ is_active: parsedInput.data.isActive })
      .eq("id", parsedInput.data.id)
      .select("id")
      .maybeSingle();
    if (error) {
      logUnexpectedError("setVoucherActive", error);
      return internalFailure();
    }
    if (updated === null) return failure("NOT_FOUND", "Không tìm thấy voucher.");

    updateTag("vouchers");
    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("setVoucherActive", error);
    return internalFailure();
  }
}

export async function deleteVoucher(id: unknown): Promise<ActionResult<null>> {
  try {
    const guard = await requireAdminAction();
    if (guard) return guard;

    const parsedId = idInputSchema.safeParse(id);
    if (!parsedId.success) return validationFailure(parsedId.error);

    const supabase = await createClient();

    const redemptionCount = await countRedemptions(supabase, parsedId.data.id);
    if (redemptionCount === null) {
      logUnexpectedError("deleteVoucher", new Error("Failed to count redemptions."));
      return internalFailure();
    }
    if (redemptionCount > 0) {
      return failure(
        "VOUCHER_IN_USE",
        "Voucher đã có lượt sử dụng, chỉ có thể tắt.",
      );
    }

    const { data: deleted, error } = await supabase
      .from("vouchers")
      .delete()
      .eq("id", parsedId.data.id)
      .select("id")
      .maybeSingle();
    if (error) {
      if (error.code === "23503") {
        return failure("VOUCHER_IN_USE", "Voucher đã có lượt sử dụng, chỉ có thể tắt.");
      }
      logUnexpectedError("deleteVoucher", error);
      return internalFailure();
    }
    if (deleted === null) return failure("NOT_FOUND", "Không tìm thấy voucher.");

    updateTag("vouchers");
    return { ok: true, data: null };
  } catch (error) {
    logUnexpectedError("deleteVoucher", error);
    return internalFailure();
  }
}
