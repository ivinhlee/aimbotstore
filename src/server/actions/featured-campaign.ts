"use server";

import { updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { FEATURED_CAMPAIGN_KEY, featuredCampaignSchema } from "@/lib/validators/featured-campaign";
import { getCurrentUser } from "@/server/auth";
import type { ActionResult } from "@/types/domain";

export async function saveFeaturedCampaign(input: unknown): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, code: "UNAUTHENTICATED", error: "Vui lòng đăng nhập để tiếp tục." };
    if (user.role !== "admin") {
      return { ok: false, code: "FORBIDDEN", error: "Bạn không có quyền chỉnh sửa sự kiện." };
    }

    const parsed = featuredCampaignSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "_form");
        (fieldErrors[field] ??= []).push(issue.message);
      }
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Vui lòng kiểm tra lại thông tin sự kiện.",
        fieldErrors,
      };
    }

    const supabase = await createClient();
    if (parsed.data.groupId) {
      const { data: group, error: groupError } = await supabase
        .from("featured_groups")
        .select("id")
        .eq("id", parsed.data.groupId)
        .eq("is_active", true)
        .maybeSingle();
      if (groupError) throw new Error("Không thể kiểm tra nhóm nổi bật.");
      if (!group) {
        const message = "Chọn nhóm nổi bật đang hoạt động hoặc bỏ chọn nhóm.";
        return { ok: false, code: "VALIDATION_ERROR", error: message, fieldErrors: { groupId: [message] } };
      }
    }

    const { error } = await supabase.from("site_settings").upsert({
      key: FEATURED_CAMPAIGN_KEY,
      value: parsed.data,
    }, { onConflict: "key" });
    if (error) {
      console.error("[featured-campaign.saveFeaturedCampaign] Cập nhật cấu hình thất bại.");
      return { ok: false, code: "INTERNAL", error: "Không thể lưu sự kiện. Vui lòng thử lại." };
    }

    updateTag("featured-campaign");
    return { ok: true, data: null };
  } catch {
    console.error("[featured-campaign.saveFeaturedCampaign] Lỗi xử lý cấu hình.");
    return { ok: false, code: "INTERNAL", error: "Không thể lưu sự kiện. Vui lòng thử lại." };
  }
}
