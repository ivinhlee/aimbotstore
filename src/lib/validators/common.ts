import { z } from "zod";

const PHONE_FORMATTING = /[\s.\-()]/g;
const INTERNAL_URL_BASE = "https://internal.invalid";

export function normalizePhone(input: string): string {
  const normalized = input.trim().replace(PHONE_FORMATTING, "");
  return normalized.startsWith("+84") ? `0${normalized.slice(3)}` : normalized;
}

export const phoneSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" ? normalizePhone(value) : value),
  z.string().regex(/^0[35789]\d{8}$/, "Số điện thoại không hợp lệ"),
);

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Họ tên phải có ít nhất 2 ký tự")
  .max(80, "Họ tên không được vượt quá 80 ký tự")
  .regex(/^[\p{L}\p{M} .'-]+$/u, "Họ tên chứa ký tự không hợp lệ");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email không được vượt quá 254 ký tự")
  .email("Email không hợp lệ");

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug phải có ít nhất 2 ký tự")
  .max(120, "Slug không được vượt quá 120 ký tự")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug không hợp lệ");

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[Đđ]/g, (character) => (character === "Đ" ? "D" : "d"))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const orderCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/, "Mã đơn hàng không hợp lệ");

export const uuidSchema = z.string().uuid("Mã định danh không hợp lệ");

export const pageSchema = z.preprocess(
  (value: unknown) => {
    if (typeof value === "string" && /^\d+$/.test(value)) {
      return Number(value);
    }
    return value;
  },
  z.number().int().min(1, "Trang phải lớn hơn hoặc bằng 1").default(1),
);

export const updateProfileSchema = z.object({
  fullName: fullNameSchema,
  phone: z.preprocess(
    (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
    phoneSchema.nullable().optional(),
  ),
});

export function isSafeInternalPath(path: string): boolean {
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.startsWith("/\\") ||
    path.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(path) ||
    /%5c/i.test(path)
  ) {
    return false;
  }

  try {
    return new URL(path, INTERNAL_URL_BASE).origin === INTERNAL_URL_BASE;
  } catch {
    return false;
  }
}

export function safeRedirectPath(next: unknown, fallback = "/account"): string {
  return typeof next === "string" && isSafeInternalPath(next) ? next : fallback;
}
