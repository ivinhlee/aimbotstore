import { z } from "zod";
import { isSafeInternalPath, slugSchema, uuidSchema } from "@/lib/validators/common";

const optionalIso = z.preprocess(
  (value: unknown) =>
    value === undefined || (typeof value === "string" && value.trim() === "") ? null : value,
  z.coerce.date().nullable(),
);

const optionalTrimmed = (max: number) =>
  z.preprocess(
    (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
    z.string().trim().max(max).nullable().optional().transform((value) => value ?? null),
  );

const mediaPath = (prefix: string, label: string) =>
  z
    .string()
    .trim()
    .min(5, `${label} không hợp lệ`)
    .max(300, `${label} không hợp lệ`)
    .regex(new RegExp(`^${prefix}/[A-Za-z0-9._-]+$`), `${label} phải nằm trong thư mục ${prefix}/`);

const hrefSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  z
    .string()
    .trim()
    .max(500, "Đường dẫn quá dài")
    .refine(
      (value) =>
        value !== null &&
        (isSafeInternalPath(value) ||
          /^https:\/\/[^\s]+$/i.test(value) ||
          /^http:\/\/[^\s]+$/i.test(value)),
      "Đường dẫn phải là đường dẫn nội bộ hoặc URL https://",
    )
    .nullable()
    .optional()
    .transform((value) => value ?? null),
);

export const bannerInputSchema = z
  .object({
    id: uuidSchema.optional(),
    title: z.string().trim().min(1, "Tiêu đề là bắt buộc").max(120, "Tiêu đề tối đa 120 ký tự"),
    subtitle: optionalTrimmed(200),
    imagePath: mediaPath("banners", "Ảnh banner"),
    href: hrefSchema,
    sortOrder: z.number().int().min(0, "Thứ tự không được âm").default(0),
    isActive: z.boolean(),
    startsAt: optionalIso,
    endsAt: optionalIso,
  })
  .strict()
  .refine(
    (data) =>
      data.startsAt == null || data.endsAt == null || data.endsAt.getTime() > data.startsAt.getTime(),
    { message: "Thời gian kết thúc phải sau thời gian bắt đầu", path: ["endsAt"] },
  );

export const featuredGroupInputSchema = z
  .object({
    id: uuidSchema.optional(),
    name: z
      .string()
      .trim()
      .min(2, "Tên nhóm phải có ít nhất 2 ký tự")
      .max(80, "Tên nhóm tối đa 80 ký tự"),
    description: optionalTrimmed(500),
    sortOrder: z.number().int().min(0, "Thứ tự không được âm").default(0),
    isActive: z.boolean().default(true),
    comboDiscountPercent: z.number().int().min(1, "Mức giảm combo phải từ 1%").max(99, "Mức giảm combo tối đa 99%").nullable().optional(),
    products: z
      .array(
        z
          .object({
            productId: uuidSchema,
            sortOrder: z.number().int().min(0).default(0),
          })
          .strict(),
      )
      .max(12, "Mỗi nhóm tối đa 12 sản phẩm"),
  })
  .strict()
  .refine(
    (data) => new Set(data.products.map((product) => product.productId)).size === data.products.length,
    { message: "Một sản phẩm chỉ được xuất hiện một lần trong nhóm", path: ["products"] },
  )
  .refine(
    (data) => data.comboDiscountPercent == null || data.products.length >= 2,
    { message: "Combo cần ít nhất 2 sản phẩm khác nhau", path: ["comboDiscountPercent"] },
  );

export const editorialPostInputSchema = z
  .object({
    id: uuidSchema.optional(),
    slug: slugSchema,
    title: z
      .string()
      .trim()
      .min(2, "Tiêu đề phải có ít nhất 2 ký tự")
      .max(120, "Tiêu đề tối đa 120 ký tự"),
    excerpt: optionalTrimmed(300),
    body: z
      .string()
      .trim()
      .min(1, "Nội dung là bắt buộc")
      .max(20_000, "Nội dung tối đa 20.000 ký tự")
      .refine((value) => !/<\/?[a-z][^>]*>/i.test(value), "Nội dung không được chứa HTML"),
    coverPath: z.preprocess(
      (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
      mediaPath("editorial", "Ảnh bìa").nullable().optional().transform((value) => value ?? null),
    ),
    status: z.enum(["draft", "published"]).default("draft"),
    publishedAt: optionalIso,
  })
  .strict();

export type BannerInput = z.infer<typeof bannerInputSchema>;
export type FeaturedGroupInput = z.infer<typeof featuredGroupInputSchema>;
export type EditorialPostInput = z.infer<typeof editorialPostInputSchema>;
