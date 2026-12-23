"use server";

import { updateTag } from "next/cache";
import { z, type ZodError } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  orderStatusSchema,
  paymentStatusSchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
} from "@/lib/validators/order";
import { getCurrentUser } from "@/server/auth";
import type { ActionResult, OrderStatus, PaymentStatus } from "@/types/domain";

const adminOrderStatusResponseSchema = z.union([
  z
    .object({
      ok: z.literal(true),
      order_status: orderStatusSchema,
    })
    .strict(),
  z
    .object({
      ok: z.literal(false),
      code: z.enum(["INVALID_TRANSITION", "NOT_FOUND", "FORBIDDEN", "INVALID_STATUS"]),
      current_status: orderStatusSchema.optional(),
    })
    .passthrough(),
]);

const adminPaymentStatusResponseSchema = z.union([
  z
    .object({
      ok: z.literal(true),
      payment_status: paymentStatusSchema,
    })
    .strict(),
  z
    .object({
      ok: z.literal(false),
      code: z.enum(["NOT_FOUND", "FORBIDDEN", "INVALID_STATUS"]),
    })
    .passthrough(),
]);

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
};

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
    error: "Không tìm thấy đơn hàng.",
  };
}

function invalidStatusFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "INVALID_STATUS",
    error: "Trạng thái đơn hàng hoặc thanh toán không hợp lệ.",
  };
}

function invalidTransitionFailure(
  currentStatus: OrderStatus,
  newStatus: OrderStatus,
): ActionResult<never> {
  return {
    ok: false,
    code: "INVALID_TRANSITION",
    error: `Không thể chuyển đơn từ ${ORDER_STATUS_LABELS[currentStatus]} sang ${ORDER_STATUS_LABELS[newStatus]}.`,
  };
}

function internalFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "INTERNAL",
    error: "Đã có lỗi xảy ra, vui lòng thử lại.",
  };
}

function logUnexpectedError(action: string, error: unknown): void {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[admin-orders.${action}] Unexpected server error (${errorName})`);
}

async function getAdminActionResult(): Promise<ActionResult<never> | null> {
  const user = await getCurrentUser();
  if (user === null) {
    return unauthenticatedFailure();
  }
  if (user.role !== "admin") {
    return forbiddenFailure();
  }
  return null;
}

function mapOrderStatusFailure(
  code: "INVALID_TRANSITION" | "NOT_FOUND" | "FORBIDDEN" | "INVALID_STATUS",
  currentStatus: OrderStatus | undefined,
  newStatus: OrderStatus,
): ActionResult<never> {
  switch (code) {
    case "INVALID_TRANSITION":
      return currentStatus
        ? invalidTransitionFailure(currentStatus, newStatus)
        : internalFailure();
    case "NOT_FOUND":
      return notFoundFailure();
    case "FORBIDDEN":
      return forbiddenFailure();
    case "INVALID_STATUS":
      return invalidStatusFailure();
  }
}

function mapPaymentStatusFailure(
  code: "NOT_FOUND" | "FORBIDDEN" | "INVALID_STATUS",
): ActionResult<never> {
  switch (code) {
    case "NOT_FOUND":
      return notFoundFailure();
    case "FORBIDDEN":
      return forbiddenFailure();
    case "INVALID_STATUS":
      return invalidStatusFailure();
  }
}

export async function updateOrderStatus(
  input: unknown,
): Promise<ActionResult<{ orderStatus: OrderStatus }>> {
  const parsedInput = updateOrderStatusSchema.safeParse(input);
  if (!parsedInput.success) {
    return validationFailure(parsedInput.error);
  }

  try {
    const authFailure = await getAdminActionResult();
    if (authFailure) {
      return authFailure;
    }

    const supabase = await createClient();
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      "admin_update_order_status",
      {
        p_order_id: parsedInput.data.orderId,
        p_new_status: parsedInput.data.status,
      },
    );

    if (rpcError) {
      logUnexpectedError("updateOrderStatus", rpcError);
      return internalFailure();
    }

    const parsedResponse = adminOrderStatusResponseSchema.safeParse(rpcData);
    if (!parsedResponse.success) {
      logUnexpectedError(
        "updateOrderStatus",
        new Error("Invalid admin_update_order_status response."),
      );
      return internalFailure();
    }

    if (!parsedResponse.data.ok) {
      return mapOrderStatusFailure(
        parsedResponse.data.code,
        parsedResponse.data.current_status,
        parsedInput.data.status,
      );
    }

    if (parsedResponse.data.order_status === "cancelled") {
      updateTag("products");
    }

    return {
      ok: true,
      data: { orderStatus: parsedResponse.data.order_status },
    };
  } catch (error) {
    logUnexpectedError("updateOrderStatus", error);
    return internalFailure();
  }
}

export async function updatePaymentStatus(
  input: unknown,
): Promise<ActionResult<{ paymentStatus: PaymentStatus }>> {
  const parsedInput = updatePaymentStatusSchema.safeParse(input);
  if (!parsedInput.success) {
    return validationFailure(parsedInput.error);
  }

  try {
    const authFailure = await getAdminActionResult();
    if (authFailure) {
      return authFailure;
    }

    const supabase = await createClient();
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      "admin_update_payment_status",
      {
        p_order_id: parsedInput.data.orderId,
        p_payment_status: parsedInput.data.paymentStatus,
      },
    );

    if (rpcError) {
      logUnexpectedError("updatePaymentStatus", rpcError);
      return internalFailure();
    }

    const parsedResponse = adminPaymentStatusResponseSchema.safeParse(rpcData);
    if (!parsedResponse.success) {
      logUnexpectedError(
        "updatePaymentStatus",
        new Error("Invalid admin_update_payment_status response."),
      );
      return internalFailure();
    }

    if (!parsedResponse.data.ok) {
      return mapPaymentStatusFailure(parsedResponse.data.code);
    }

    return {
      ok: true,
      data: { paymentStatus: parsedResponse.data.payment_status },
    };
  } catch (error) {
    logUnexpectedError("updatePaymentStatus", error);
    return internalFailure();
  }
}
