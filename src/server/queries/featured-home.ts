import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export const FEATURED_HOME_TAG = "featured-home";

export function featuredHomeSettingKey(groupId: string): string {
  return `featured_home_${groupId.toLowerCase().replaceAll("-", "")}`;
}

export async function getFeaturedGroupHomeVisibility(
  groupIds: string[],
): Promise<Record<string, boolean>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(FEATURED_HOME_TAG);

  if (!groupIds.length) return {};

  const idsByKey = new Map(groupIds.map((id) => [featuredHomeSettingKey(id), id]));
  const { data, error } = await createPublicClient()
    .from("site_settings")
    .select("key, value")
    .in("key", [...idsByKey.keys()]);
  if (error) throw new Error("Không thể tải tùy chọn hiển thị nhóm nổi bật.");

  const visibility: Record<string, boolean> = {};
  for (const { key, value } of data ?? []) {
    const id = idsByKey.get(key);
    if (id && typeof value === "boolean") visibility[id] = value;
  }
  return visibility;
}
