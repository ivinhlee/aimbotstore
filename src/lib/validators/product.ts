import { z } from "zod";
import { slugSchema, uuidSchema } from "@/lib/validators/common";

const emptyStringToNull = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? null : value;

export const specsSchema = z
  .record(z.string(), z.string())
  .superRefine((specs, context) => {
    const normalizedKeys = new Set<string>();
    const entries = Object.entries(specs);

    if (entries.length < 1 || entries.length > 30) {
      context.addIssue({ code: "custom", message: "Thông số phải có từ 1 đến 30 dòng" });
    }

    for (const [key, value] of entries) {
      const normalizedKey = key.trim();
      if (normalizedKey.length < 1 || normalizedKey.length > 60) {
        context.addIssue({
          code: "custom",
          path: [key],
          message: "Tên thông số phải có từ 1 đến 60 ký tự",
        });
      }
      if (normalizedKeys.has(normalizedKey)) {
        context.addIssue({
          code: "custom",
          path: [key],
          message: "Tên thông số không được trùng lặp",
        });
      }
      normalizedKeys.add(normalizedKey);

      if (value.trim().length > 300) {
        context.addIssue({
          code: "custom",
          path: [key],
          message: "Giá trị thông số không được vượt quá 300 ký tự",
        });
      }
    }
  })
  .transform((specs) =>
    Object.fromEntries(
      Object.entries(specs).map(([key, value]) => [key.trim(), value.trim()]),
    ),
  );

export const productImageInputSchema = z
  .object({
    storagePath: z
      .string()
      .trim()
      .min(1)
      .max(300)
      .refine((path) => path.startsWith("products/"), "Đường dẫn ảnh không hợp lệ"),
    alt: z.string().max(150).default(""),
    sortOrder: z.number().int().min(0),
  })
  .strict();

const optionalDescriptionSchema = z.preprocess(
  emptyStringToNull,
  z.string().max(5000, "Mô tả không được vượt quá 5.000 ký tự").nullable().optional(),
);

export const productInputSchema = z
  .object({
    id: uuidSchema.optional(),
    name: z
      .string()
      .trim()
      .min(2, "Tên sản phẩm phải có ít nhất 2 ký tự")
      .max(120, "Tên sản phẩm không được vượt quá 120 ký tự"),
    slug: slugSchema,
    description: optionalDescriptionSchema,
    categoryId: uuidSchema,
    brandId: uuidSchema.nullable(),
    price: z.number().int().min(1).max(999_999_999),
    salePrice: z.number().int().nullable(),
    stock: z.number().int().min(0).max(99_999),
    specs: specsSchema,
    isFeatured: z.boolean(),
    isActive: z.boolean(),
    images: z.array(productImageInputSchema).max(8, "Tối đa 8 ảnh cho mỗi sản phẩm"),
  })
  .strict()
  .superRefine((product, context) => {
    if (product.salePrice !== null && (product.salePrice <= 0 || product.salePrice >= product.price)) {
      context.addIssue({
        code: "custom",
        path: ["salePrice"],
        message: "Giá khuyến mãi phải lớn hơn 0 và thấp hơn giá gốc",
      });
    }
  });

const filterStatusSchema = z.enum(["all", "active", "inactive"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanProductFilters(value: unknown): unknown {
  const raw = isRecord(value) ? value : {};
  const result: Record<string, unknown> = {};

  if (typeof raw.q === "string") result.q = raw.q.trim().slice(0, 100);
  if (uuidSchema.safeParse(raw.categoryId).success) result.categoryId = raw.categoryId;
  if (filterStatusSchema.safeParse(raw.status).success) result.status = raw.status;

  const pageValue = typeof raw.page === "string" && /^\d+$/.test(raw.page)
    ? Number(raw.page)
    : raw.page;
  result.page = typeof pageValue === "number" && Number.isSafeInteger(pageValue) && pageValue >= 1
    ? pageValue
    : 1;

  return result;
}

export const adminProductFiltersSchema = z.preprocess(
  cleanProductFilters,
  z
    .object({
      q: z.string().max(100).optional(),
      categoryId: uuidSchema.optional(),
      status: filterStatusSchema.default("all"),
      page: z.number().int().min(1).default(1),
    })
    .strict(),
);
