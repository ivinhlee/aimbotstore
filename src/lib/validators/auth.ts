import { z } from "zod";
import { emailSchema, fullNameSchema } from "@/lib/validators/common";

const passwordSchema = z
  .string()
  .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
  .max(72, "Mật khẩu không được vượt quá 72 ký tự");

export const registerSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .strict()
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu xác nhận không khớp",
  });

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1, "Vui lòng nhập mật khẩu"),
    next: z.string().optional(),
  })
  .strict();
