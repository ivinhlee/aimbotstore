import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import {
  DEFAULT_FEATURED_CAMPAIGN,
  FEATURED_CAMPAIGN_KEY,
  featuredCampaignSchema,
  type FeaturedCampaign,
} from "@/lib/validators/featured-campaign";
import { getFeaturedGroups } from "@/server/queries/public";
import type { ProductCard } from "@/types/domain";

export type FeaturedCampaignProduct = {
  product: ProductCard;
  category: { slug: string; name: string } | null;
};

type CampaignCategoryRow = { id: string; category_name: string | null; category_slug: string | null };

export async function getFeaturedCampaign(): Promise<FeaturedCampaign> {
  "use cache";
  cacheLife("minutes");
  cacheTag("featured-campaign");

  const { data, error } = await createPublicClient()
    .from("site_settings")
    .select("value")
    .eq("key", FEATURED_CAMPAIGN_KEY)
    .maybeSingle();
  if (error) throw new Error("Không thể tải cấu hình sự kiện nổi bật.");

  const result = featuredCampaignSchema.safeParse(data?.value);
  return result.success ? result.data : DEFAULT_FEATURED_CAMPAIGN;
}

export async function getFeaturedCampaignProducts(groupId: string | null): Promise<FeaturedCampaignProduct[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("featured", "products", "categories");

  if (!groupId) return [];
  const { groups } = await getFeaturedGroups();
  const group = groups.find(({ id }) => id === groupId);
  if (!group?.products.length) return [];

  const { data, error } = await createPublicClient()
    .from("catalog_products")
    .select("id, category_name, category_slug")
    .in("id", group.products.map(({ id }) => id));
  if (error) throw new Error("Không thể tải danh mục sản phẩm của sự kiện.");

  const rows: CampaignCategoryRow[] = data ?? [];
  const categories = new Map(rows.map((row) => [
    row.id,
    row.category_name && row.category_slug
      ? { name: row.category_name, slug: row.category_slug }
      : null,
  ]));

  return group.products
    .filter(({ id }) => categories.has(id))
    .map((product) => ({ product, category: categories.get(product.id) ?? null }));
}
