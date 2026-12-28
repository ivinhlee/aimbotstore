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

const variantNameSchema = z.string().trim().min(1).max(50);
const variantIdSchema = uuidSchema.toLowerCase();
const variantImagePathSchema = productImageInputSchema.shape.storagePath.nullable();
export const productOptionGroupsSchema = z.array(z.object({
  name: variantNameSchema,
  values: z.array(z.object({
    id: variantIdSchema,
    name: variantNameSchema,
    imagePath: variantImagePathSchema,
  }).strict()).min(1).max(10),
}).strict()).max(2);

const productVariantInputSchema = z.object({
  id: variantIdSchema,
  valueIds: z.array(variantIdSchema).min(1).max(2),
  stock: z.number().int().min(0).max(99_999),
  isActive: z.boolean(),
  imagePath: variantImagePathSchema,
}).strict();

export const productVariantsRowSchema = z.array(z.object({
  id: uuidSchema,
  value_ids: z.array(uuidSchema).min(1).max(2),
  stock: z.number().int().safe().nonnegative(),
  is_active: z.boolean(),
  image_path: variantImagePathSchema,
}).transform(({ id, value_ids, stock, is_active, image_path }) => ({
  id,
  valueIds: value_ids,
  stock,
  isActive: is_active,
  imagePath: image_path,
})));

export const productInputSchema = z
  .object({
    id: uuidSchema.optional(),
    expectedUpdatedAt: z.iso.datetime({ offset: true }).optional(),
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
    optionGroups: productOptionGroupsSchema.optional(),
    variants: z.array(productVariantInputSchema).max(100).optional(),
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
    const { images, optionGroups, variants } = product;
    if (optionGroups === undefined && variants === undefined) return;
    if (!optionGroups || !variants || Boolean(optionGroups.length) !== Boolean(variants.length)) {
      context.addIssue({ code: "custom", path: ["variants"], message: "Hãy nhập ít nhất một biến thể khi có nhóm thuộc tính." });
      return;
    }

    const imagePaths = new Set(images.map((image) => image.storagePath));
    const unknownImage = (path: string | null) => path !== null && !imagePaths.has(path);
    const groupNames = optionGroups.map((group) => group.name.toLocaleLowerCase("vi"));
    const values = optionGroups.flatMap((group) => group.values);
    if (
      new Set(groupNames).size !== groupNames.length ||
      new Set(values.map((value) => value.id)).size !== values.length ||
      optionGroups.some((group) =>
        new Set(group.values.map((value) => value.name.toLocaleLowerCase("vi"))).size !== group.values.length
      )
    ) {
      context.addIssue({ code: "custom", path: ["optionGroups"], message: "Tên thuộc tính và giá trị trong mỗi nhóm phải khác nhau." });
    }
    if (values.some((value) => unknownImage(value.imagePath))) {
      context.addIssue({ code: "custom", path: ["optionGroups"], message: "Ảnh thuộc tính phải nằm trong bộ ảnh sản phẩm." });
    }

    if (
      new Set(variants.map((variant) => variant.id)).size !== variants.length ||
      new Set(variants.map((variant) => variant.valueIds.join(","))).size !== variants.length ||
      variants.some(({ valueIds }) =>
        valueIds.length !== optionGroups.length ||
        optionGroups.some((group, index) => !group.values.some((value) => value.id === valueIds[index]))
      )
    ) {
      context.addIssue({ code: "custom", path: ["variants"], message: "Mỗi biến thể phải có một tổ hợp thuộc tính hợp lệ và duy nhất." });
    }
    if (variants.some((variant) => unknownImage(variant.imagePath))) {
      context.addIssue({ code: "custom", path: ["variants"], message: "Ảnh biến thể phải nằm trong bộ ảnh sản phẩm." });
    }
    if (variants.reduce((sum, variant) => sum + (variant.isActive ? variant.stock : 0), 0) > 99_999) {
      context.addIssue({ code: "custom", path: ["variants"], message: "Tổng tồn kho đang bán không được vượt quá 99.999." });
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
