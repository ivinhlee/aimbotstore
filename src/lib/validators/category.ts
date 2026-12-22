import { z } from "zod";
import { slugSchema, uuidSchema } from "@/lib/validators/common";

const emptyStringToNull = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? null : value;

const optionalNullableText = (max: number, message: string) =>
  z.preprocess(
    emptyStringToNull,
    z.string().max(max, message).nullable().optional(),
  );

export const categoryInputSchema = z
  .object({
    id: uuidSchema.optional(),
    name: z
      .string()
      .trim()
      .min(2, "Tên danh mục phải có ít nhất 2 ký tự")
      .max(60, "Tên danh mục không được vượt quá 60 ký tự"),
    slug: slugSchema,
    description: optionalNullableText(1000, "Mô tả không được vượt quá 1.000 ký tự"),
    imagePath: optionalNullableText(300, "Đường dẫn ảnh không được vượt quá 300 ký tự"),
    sortOrder: z.number().int().min(0),
  })
  .strict();
