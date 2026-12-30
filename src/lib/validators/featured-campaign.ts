import { z } from "zod";
import { uuidSchema } from "@/lib/validators/common";

export const FEATURED_CAMPAIGN_KEY = "featured_campaign";

const campaignImageUrlSchema = z.string().trim().max(500).refine((value) => {
  if (!/^https:\/\//i.test(value) || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}, "Nhập đường dẫn ảnh HTTPS hợp lệ.");

const hexColorSchema = z.string().regex(/^#[0-9a-f]{6}$/i, "Chọn màu theo mã HEX gồm 6 chữ số.");

export const featuredCampaignSchema = z.object({
  title: z.string().trim().min(1, "Nhập tiêu đề sự kiện.").max(100, "Tiêu đề tối đa 100 ký tự."),
  description: z.string().trim().max(600, "Mô tả tối đa 600 ký tự."),
  imageUrl: campaignImageUrlSchema.nullable(),
  endsAt: z.iso.datetime({ error: "Thời gian kết thúc không hợp lệ." }).nullable(),
  groupId: uuidSchema.nullable(),
  backgroundMode: z.enum(["solid", "gradient"], { error: "Kiểu nền không hợp lệ." }).default("solid"),
  backgroundColor: hexColorSchema,
  gradientEndColor: hexColorSchema.default("#FFFFFF"),
  gradientType: z.enum(["linear", "radial"], { error: "Kiểu chuyển màu không hợp lệ." }).default("linear"),
  accentColor: hexColorSchema,
  layout: z.enum(["grid", "rail"], { error: "Bố cục không hợp lệ." }),
});

export type FeaturedCampaign = z.infer<typeof featuredCampaignSchema>;

export const DEFAULT_FEATURED_CAMPAIGN: FeaturedCampaign = {
  title: "AIMBOT × TenZ",
  description: "Thông tin bộ sưu tập sẽ được cập nhật.",
  imageUrl: null,
  endsAt: null,
  groupId: null,
  backgroundMode: "solid",
  backgroundColor: "#FFFFFF",
  gradientEndColor: "#FFFFFF",
  gradientType: "linear",
  accentColor: "#F36B2B",
  layout: "grid",
};
