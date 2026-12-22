import { z } from "zod";
import { slugSchema, uuidSchema } from "@/lib/validators/common";

const optionalLogoPathSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().max(300, "Đường dẫn logo không được vượt quá 300 ký tự").nullable().optional(),
);

export const brandInputSchema = z
  .object({
    id: uuidSchema.optional(),
    name: z
      .string()
      .trim()
      .min(2, "Tên thương hiệu phải có ít nhất 2 ký tự")
      .max(60, "Tên thương hiệu không được vượt quá 60 ký tự"),
    slug: slugSchema,
    logoPath: optionalLogoPathSchema,
  })
  .strict();
