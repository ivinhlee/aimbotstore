"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validators/common";
import { getCurrentUser } from "@/server/auth";
import { FEATURED_HOME_TAG, featuredHomeSettingKey } from "@/server/queries/featured-home";
import type { ActionResult } from "@/types/domain";

const featuredGroupHomeVisibilitySchema = z.object({
  groupId: uuidSchema,
  showOnHome: z.boolean(),
});

export async function saveFeaturedGroupHomeVisibility(input: unknown): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, code: "UNAUTHENTICATED", error: "Vui lòng đăng nhập để tiếp tục." };
    if (user.role !== "admin") {
      return { ok: false, code: "FORBIDDEN", error: "Bạn không có quyền chỉnh sửa nhóm nổi bật." };
    }

    const parsed = featuredGroupHomeVisibilitySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, code: "VALIDATION_ERROR", error: "Tùy chọn hiển thị nhóm không hợp lệ." };
    }

    const { groupId, showOnHome } = parsed.data;
    const supabase = await createClient();
    const { data: group, error: groupError } = await supabase
      .from("featured_groups")
      .select("id")
      .eq("id", groupId)
      .maybeSingle();
    if (groupError) throw groupError;
    if (!group) return { ok: false, code: "NOT_FOUND", error: "Không tìm thấy nhóm nổi bật." };

    const { error } = await supabase
      .from("site_settings")
      .upsert({ key: featuredHomeSettingKey(groupId), value: showOnHome }, { onConflict: "key" });
    if (error) throw error;

    updateTag(FEATURED_HOME_TAG);
    return { ok: true, data: null };
  } catch {
    console.error("[featured-home.saveFeaturedGroupHomeVisibility] Cập nhật tùy chọn thất bại.");
    return { ok: false, code: "INTERNAL", error: "Không thể lưu tùy chọn hiển thị. Vui lòng thử lại." };
  }
}
