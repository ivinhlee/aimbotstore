import "server-only";

import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export async function supportsFeaturedCombo(): Promise<boolean> {
  "use cache";
  cacheLife({ stale: 0, revalidate: 1, expire: 5 });

  const { error } = await createPublicClient()
    .from("featured_groups")
    .select("combo_discount_percent")
    .limit(0);
  if (error?.code === "42703") return false;
  if (error) throw new Error("Không thể kiểm tra cấu hình combo.");
  return true;
}

export async function withOrderComboColumns(columns: string): Promise<string> {
  return await supportsFeaturedCombo()
    ? `${columns}, combo_discount_amount, combo_group_name`
    : columns;
}
