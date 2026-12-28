import { z } from "zod";
import { voucherCodeSchema } from "@/lib/validators/voucher";
import {
  emailSchema,
  fullNameSchema,
  orderCodeSchema,
  phoneSchema,
  uuidSchema,
} from "@/lib/validators/common";

export const cartItemSchema = z
  .object({
    productId: uuidSchema.toLowerCase(),
    variantId: uuidSchema.toLowerCase().nullable().optional(),
    quantity: z.number().int().min(1).max(99),
  })
  .strict();

type CartItem = z.infer<typeof cartItemSchema>;
const cartItemKey = ({ productId, variantId }: CartItem) =>
  variantId ? `${productId}:${variantId}` : productId;

export const cartItemsSchema = z
  .array(cartItemSchema)
  .min(1, "Giỏ hàng phải có ít nhất một sản phẩm")
  .max(50, "Giỏ hàng không được vượt quá 50 sản phẩm")
  .superRefine((items, context) => {
    const quantities = new Map<string, number>();
    for (const [index, item] of items.entries()) {
      const key = cartItemKey(item);
      const total = (quantities.get(key) ?? 0) + item.quantity;
      quantities.set(key, total);
      if (total > 99) {
        context.addIssue({
          code: "custom",
          path: [index, "quantity"],
          message: "Tổng số lượng của một lựa chọn không được vượt quá 99",
        });
      }
    }
  })
  .transform((items) => {
    const merged = new Map<string, CartItem>();
    for (const item of items) {
      const key = cartItemKey(item);
      merged.set(key, {
        productId: item.productId,
        ...(item.variantId ? { variantId: item.variantId } : {}),
        quantity: (merged.get(key)?.quantity ?? 0) + item.quantity,
      });
    }
    return [...merged.values()];
  });

const optionalEmailSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  emailSchema.nullable().optional(),
);

const optionalNoteSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().max(500, "Ghi chú không được vượt quá 500 ký tự").nullable().optional(),
);

const optionalVoucherSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  voucherCodeSchema.nullable().optional(),
);

export const checkoutSchema = z
  .object({
    customerName: fullNameSchema,
    phone: phoneSchema,
    email: optionalEmailSchema,
    shippingAddress: z
      .string()
      .trim()
      .min(5, "Địa chỉ phải có ít nhất 5 ký tự")
      .max(200, "Địa chỉ không được vượt quá 200 ký tự"),
    note: optionalNoteSchema,
    paymentMethod: z.enum(["cod", "bank_transfer", "mock_online"]),
    clientToken: uuidSchema,
    items: cartItemsSchema,
    voucherCode: optionalVoucherSchema,
  })
  .strict();

export const lookupOrderSchema = z
  .object({
    orderCode: orderCodeSchema,
    phone: phoneSchema,
  })
  .strict();
