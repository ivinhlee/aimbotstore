import { withOrderComboColumns } from "@/server/queries/featured-combo";
import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { orderCodeSchema } from "@/lib/validators/common";
import {
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
} from "@/lib/validators/order";
import { ORDER_ACCESS_COOKIE, verifyOrderAccessToken } from "@/server/lib/order-access";
import type { OrderDetail } from "@/types/domain";

const amountSchema = z.number().int().safe().nonnegative();
const orderDetailRowSchema = z.object({
  id: z.string().uuid(),
  order_code: orderCodeSchema,
  user_id: z.string().uuid().nullable(),
  customer_name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  shipping_address: z.string(),
  note: z.string().nullable(),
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
  updated_at: z.string(),
  order_items: z.array(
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
  ),
});

const ORDER_DETAIL_SELECT =
  "id, order_code, user_id, customer_name, phone, email, shipping_address, note, payment_method, payment_status, order_status, subtotal, discount_amount, voucher_code, voucher_discount_percent, shipping_fee, total, created_at, updated_at, order_items(id, product_id, product_name, product_price, quantity, line_total, variant_id, variant_label)";

function mapOrderDetail(value: unknown): OrderDetail | null {
  if (value === null) return null;

  const parsed = orderDetailRowSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error("Order query returned an invalid row shape.");
  }

  const row = parsed.data;
  return {
    id: row.id,
    orderCode: row.order_code,
    userId: row.user_id,
    orderStatus: row.order_status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    shippingAddress: row.shipping_address,
    note: row.note,
    subtotal: row.subtotal,
    discountAmount: row.discount_amount,
    comboDiscountAmount: row.combo_discount_amount,
    comboGroupName: row.combo_group_name,
    voucherCode: row.voucher_code,
    voucherDiscountPercent: row.voucher_discount_percent,
    shippingFee: row.shipping_fee,
    total: row.total,
    items: row.order_items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      variantId: item.variant_id,
      variantLabel: item.variant_label,
      productPrice: item.product_price,
      quantity: item.quantity,
      lineTotal: item.line_total,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getOrderForConfirmation(code: unknown): Promise<OrderDetail | null> {
  const parsedCode = orderCodeSchema.safeParse(code);
  if (!parsedCode.success) return null;

  const orderCode = parsedCode.data;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ORDER_ACCESS_COOKIE)?.value;

  // verifyOrderAccessToken defaults to new Date(), and the RLS fallback below calls
  // auth.getClaims(); both read the clock. cookies() alone can resolve during runtime
  // prerendering, so await io() before those helpers to keep them request-time only.
  await io();

  if (accessToken && verifyOrderAccessToken(accessToken, orderCode)) {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from("orders")
      .select(await withOrderComboColumns(ORDER_DETAIL_SELECT))
      .eq("order_code", orderCode)
      .maybeSingle();

    if (error) throw new Error("Failed to read the confirmed order.");
    return mapOrderDetail(data);
  }

  // RLS permits this query only for the authenticated owner (or an admin).
  // Without a valid HMAC, never use the service-role client; anonymous requests
  // lack SELECT grants on orders, so require authenticated claims first.
  const serverClient = await createClient();
  const { data: claimsData, error: claimsError } = await serverClient.auth.getClaims();

  if (claimsError) {
    if (claimsError.name === "AuthSessionMissingError") return null;
    throw claimsError;
  }

  const subject = claimsData?.claims.sub;
  if (typeof subject !== "string" || subject.length === 0) return null;

  const { data, error } = await serverClient
    .from("orders")
    .select(await withOrderComboColumns(ORDER_DETAIL_SELECT))
    .eq("order_code", orderCode)
    .maybeSingle();

  if (error) throw new Error("Failed to read the owner order.");
  return mapOrderDetail(data);
}
