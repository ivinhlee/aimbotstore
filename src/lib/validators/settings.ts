import { z } from "zod";
import { emailSchema, isSafeInternalPath } from "@/lib/validators/common";

const optionalShortText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} không được vượt quá ${max} ký tự`)
    .optional();

const optionalEmailSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" ? value.trim() : value),
  z.union([z.literal(""), emailSchema]).optional(),
);

const bankAccountNumberSchema = z
  .string()
  .trim()
  .max(30, "Số tài khoản không được vượt quá 30 ký tự")
  .refine((value) => value === "" || /^[0-9]{6,30}$/.test(value), "Số tài khoản phải có từ 6 đến 30 chữ số")
  .optional();

const bankQrUrlSchema = z
  .string()
  .trim()
  .max(500, "URL mã QR không được vượt quá 500 ký tự")
  .refine((value) => {
    if (value === "") return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL mã QR phải dùng HTTP hoặc HTTPS")
  .optional();

const promoNavHrefSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  z
    .string()
    .trim()
    .max(500, "Đường dẫn promo không được vượt quá 500 ký tự")
    .refine((value) => {
      if (isSafeInternalPath(value)) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, "Đường dẫn promo phải là link nội bộ hoặc URL HTTP(S)")
    .nullable()
    .optional(),
);

export const siteSettingsSchema = z
  .object({
    siteName: z
      .string()
      .trim()
      .min(1, "Tên cửa hàng là bắt buộc")
      .max(60, "Tên cửa hàng không được vượt quá 60 ký tự"),
    hotline: z
      .string()
      .trim()
      .max(30, "Hotline không được vượt quá 30 ký tự")
      .regex(/^[0-9+\s().-]{0,30}$/, "Hotline không hợp lệ")
      .optional(),
    contactEmail: optionalEmailSchema,
    bankName: optionalShortText(80, "Tên ngân hàng"),
    bankAccountNumber: bankAccountNumberSchema,
    bankAccountHolder: optionalShortText(80, "Tên chủ tài khoản"),
    bankQrUrl: bankQrUrlSchema,
    shippingFee: z.number().int().min(0).max(10_000_000),
    freeShippingThreshold: z.number().int().min(0).max(1_000_000_000),
    promoNavText: z
      .string()
      .trim()
      .max(80, "Nội dung promo không được vượt quá 80 ký tự")
      .optional(),
    promoNavHref: promoNavHrefSchema,
  })
  .strict();
