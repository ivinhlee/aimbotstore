import { z } from "zod";
import { uuidSchema } from "@/lib/validators/common";

export const voucherCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{3,20}$/, "Mã giảm giá không hợp lệ");

const optionalIso = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.coerce.date().nullable(),
);

export const voucherAdminSchema = z
  .object({
    id: uuidSchema.optional(),
    code: voucherCodeSchema,
    discountPercent: z
      .number()
      .int()
      .min(1, "Phần trăm giảm giá phải từ 1 đến 100")
      .max(100, "Phần trăm giảm giá phải từ 1 đến 100"),
    minSubtotal: z
      .number()
      .int()
      .min(0, "Ngưỡng đơn tối thiểu không được âm")
      .max(999_999_999, "Ngưỡng đơn tối thiểu quá lớn")
      .default(0),
    maxDiscount: z.preprocess(
      (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
      z
        .number()
        .int()
        .positive("Trần giảm giá phải lớn hơn 0")
        .nullable()
        .optional()
        .transform((value) => value ?? null),
    ),
    usageLimit: z.preprocess(
      (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
      z
        .number()
        .int()
        .min(1, "Giới hạn lượt dùng phải từ 1 trở lên")
        .max(1_000_000, "Giới hạn lượt dùng quá lớn")
        .nullable()
        .optional()
        .transform((value) => value ?? null),
    ),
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

export type VoucherAdminInput = z.infer<typeof voucherAdminSchema>;
