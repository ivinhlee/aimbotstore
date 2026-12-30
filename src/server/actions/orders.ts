"use server";

import { withOrderComboColumns } from "@/server/queries/featured-combo";
import { createAdminClient } from "@/lib/supabase/admin";
import { lookupOrderSchema } from "@/lib/validators/checkout";
import {
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
} from "@/lib/validators/order";
import { phoneSchema } from "@/lib/validators/common";
import { maskEmail, maskPhone } from "@/server/lib/mask";
import type { ActionResult, PublicOrder } from "@/types/domain";
import { z, type ZodError } from "zod";

const amountSchema = z.number().int().safe().nonnegative();
const orderLookupRowSchema = z.object({
  id: z.string().uuid(),
  order_code: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  customer_name: z.string(),
  shipping_address: z.string(),
  payment_method: paymentMethodSchema,
  payment_status: paymentStatusSchema,
  order_status: orderStatusSchema,
  subtotal: amountSchema,
  discount_amount: amountSchema,
  combo_discount_amount: amountSchema.default(0),
  combo_group_name: z.string().nullable().default(null),
  voucher_code: z.string().nullable(),
  voucher_discount_percent: z.number().int().nullable(),
  shipping_fee: amountSchema,
  total: amountSchema,
  created_at: z.string(),
});
const orderItemRowSchema = z.array(
  z.object({
    id: z.string().uuid(),
    product_id: z.string().uuid(),
    product_name: z.string(),
    variant_id: z.string().uuid().nullable(),
    variant_label: z.string().nullable(),
    product_price: amountSchema,
    quantity: z.number().int().safe().positive(),
    line_total: amountSchema,
  }),
);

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

function notFound(): ActionResult<never> {
  return {
    ok: false,
    code: "NOT_FOUND",
    error: "Không tìm thấy đơn hàng khớp thông tin.",
  };
}

function logUnexpectedError(error: unknown): void {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[orders.lookupOrder] Unexpected server error (${errorName})`);
}

export async function lookupOrder(input: unknown): Promise<ActionResult<PublicOrder>> {
  const parsedInput = lookupOrderSchema.safeParse(input);
  if (!parsedInput.success) return validationFailure(parsedInput.error);

  try {
    const adminClient = createAdminClient();
    const { data: orderData, error: orderError } = await adminClient
      .from("orders")
      .select(
        await withOrderComboColumns("id, order_code, phone, email, customer_name, shipping_address, payment_method, payment_status, order_status, subtotal, discount_amount, voucher_code, voucher_discount_percent, shipping_fee, total, created_at"),
      )
      .eq("order_code", parsedInput.data.orderCode)
      .maybeSingle();

    if (orderError) throw orderError;
    if (orderData === null) return notFound();

    const parsedOrder = orderLookupRowSchema.safeParse(orderData);
    if (!parsedOrder.success) throw new Error("Order lookup returned an invalid row shape.");

    const order = parsedOrder.data;
    const storedPhone = phoneSchema.safeParse(order.phone);
    if (!storedPhone.success || storedPhone.data !== parsedInput.data.phone) {
      return notFound();
    }

    const { data: itemData, error: itemError } = await adminClient
      .from("order_items")
      .select("id, product_id, product_name, product_price, quantity, line_total, variant_id, variant_label")
      .eq("order_id", order.id)
      .order("product_id")
      .order("id");

    if (itemError) throw itemError;

    const parsedItems = orderItemRowSchema.safeParse(itemData);
    if (!parsedItems.success) throw new Error("Order items lookup returned an invalid row shape.");

    return {
      ok: true,
      data: {
        orderCode: order.order_code,
        orderStatus: order.order_status,
        paymentMethod: order.payment_method,
        paymentStatus: order.payment_status,
        items: parsedItems.data.map((item) => ({
          id: item.id,
          productId: item.product_id,
          productName: item.product_name,
          variantId: item.variant_id,
          variantLabel: item.variant_label,
          productPrice: item.product_price,
          quantity: item.quantity,
          lineTotal: item.line_total,
        })),
        subtotal: order.subtotal,
        discountAmount: order.discount_amount,
        comboDiscountAmount: order.combo_discount_amount,
        comboGroupName: order.combo_group_name,
        voucherCode: order.voucher_code,
        voucherDiscountPercent: order.voucher_discount_percent,
        shippingFee: order.shipping_fee,
        total: order.total,
        createdAt: order.created_at,
        customerName: order.customer_name,
        shippingAddress: order.shipping_address,
        phoneMasked: maskPhone(storedPhone.data),
        emailMasked: order.email === null ? null : maskEmail(order.email),
      },
    };
  } catch (error) {
    logUnexpectedError(error);
    return {
      ok: false,
      code: "INTERNAL",
      error: "Đã có lỗi xảy ra, vui lòng thử lại.",
    };
  }
}
