import { withOrderComboColumns } from "@/server/queries/featured-combo";
import "server-only";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { orderCodeSchema, pageSchema, uuidSchema } from "@/lib/validators/common";
import {
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
} from "@/lib/validators/order";
import { requireUser } from "@/server/auth";
import { PAGINATION } from "@/server/constants";
import type { OrderDetail, OrderSummary } from "@/types/domain";

const amountSchema = z.number().int().safe().nonnegative();

const orderSummaryRowSchema = z.object({
  id: uuidSchema,
  order_code: orderCodeSchema,
  order_status: orderStatusSchema,
  payment_method: paymentMethodSchema,
  payment_status: paymentStatusSchema,
  total: amountSchema,
  created_at: z.string(),
  order_items: z.array(
    z.object({
      quantity: z.number().int().safe().positive(),
    }),
  ),
});

const orderSummaryRowsSchema = z.array(orderSummaryRowSchema);

const orderDetailRowSchema = z.object({
  id: uuidSchema,
  order_code: orderCodeSchema,
  user_id: uuidSchema.nullable(),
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
      id: uuidSchema,
      product_id: uuidSchema,
      product_name: z.string(),
      product_price: amountSchema,
      quantity: z.number().int().safe().positive(),
      line_total: amountSchema,
    }),
  ),
});

const ORDER_SUMMARY_SELECT =
  "id, order_code, order_status, payment_method, payment_status, total, created_at, order_items(quantity)";

const ORDER_DETAIL_SELECT =
  "id, order_code, user_id, customer_name, phone, email, shipping_address, note, payment_method, payment_status, order_status, subtotal, discount_amount, voucher_code, voucher_discount_percent, shipping_fee, total, created_at, updated_at, order_items(id, product_id, product_name, product_price, quantity, line_total)";

function mapOrderSummary(row: z.infer<typeof orderSummaryRowSchema>): OrderSummary {
  return {
    id: row.id,
    orderCode: row.order_code,
    orderStatus: row.order_status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    total: row.total,
    itemCount: row.order_items.reduce((sum, item) => sum + item.quantity, 0),
    createdAt: row.created_at,
  };
}

function mapOrderDetail(value: unknown): OrderDetail | null {
  if (value === null) return null;

  const parsed = orderDetailRowSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error("Account order query returned an invalid row shape.");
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
      productPrice: item.product_price,
      quantity: item.quantity,
      lineTotal: item.line_total,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getMyOrders(page: unknown = 1): Promise<{
  items: OrderSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const user = await requireUser();

  const parsedPage = pageSchema.safeParse(page);
  const requestedPage = parsedPage.success ? parsedPage.data : 1;
  const pageSize = PAGINATION.accountOrders;

  // RLS limits reads to the owner (or admins); the explicit user_id filter
  // guarantees account queries never return another user's orders for admins.
  const supabase = await createClient();

  const { count, error: countError } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (countError) {
    throw new Error("Failed to count the account orders.");
  }

  const total = count ?? 0;
  const totalPages = Math.ceil(total / pageSize);

  if (total === 0) {
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  // Clamp out-of-range pages to the last page, consistent with D-026.
  const currentPage = Math.min(requestedPage, totalPages);
  const offset = (currentPage - 1) * pageSize;

  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SUMMARY_SELECT)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + pageSize - 1);

  if (error) {
    throw new Error("Failed to read the account orders.");
  }

  const parsedRows = orderSummaryRowsSchema.safeParse(data ?? []);
  if (!parsedRows.success) {
    throw new Error("Account orders query returned an invalid row shape.");
  }

  return {
    items: parsedRows.data.map(mapOrderSummary),
    total,
    page: currentPage,
    pageSize,
    totalPages,
  };
}

export async function getMyOrderById(id: unknown): Promise<OrderDetail | null> {
  const user = await requireUser();

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) return null;

  // Server client + RLS own; the explicit user_id filter keeps even admin
  // accounts scoped to their own orders (no admin data in account queries).
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(await withOrderComboColumns(ORDER_DETAIL_SELECT))
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Failed to read the account order.");
  }

  return mapOrderDetail(data);
}
