import { z } from "zod";
import { pageSchema, uuidSchema } from "@/lib/validators/common";

export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "shipping",
  "delivered",
  "cancelled",
]);
export const paymentStatusSchema = z.enum(["unpaid", "paid", "failed"]);
export const paymentMethodSchema = z.enum(["cod", "bank_transfer", "mock_online"]);

export const updateOrderStatusSchema = z
  .object({
    orderId: uuidSchema,
    status: orderStatusSchema,
  })
  .strict();

export const updatePaymentStatusSchema = z
  .object({
    orderId: uuidSchema,
    paymentStatus: paymentStatusSchema,
  })
  .strict();

export const adminOrderFiltersSchema = z
  .object({
    status: orderStatusSchema.optional(),
    paymentStatus: paymentStatusSchema.optional(),
    paymentMethod: paymentMethodSchema.optional(),
    q: z.string().trim().max(100, "Tìm kiếm không được vượt quá 100 ký tự").optional(),
    page: pageSchema,
  })
  .strict();
