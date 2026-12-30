import type { Metadata } from "next";
import { FeaturedCampaign } from "@/components/shop/featured-campaign";
import { getFeaturedCampaign, getFeaturedCampaignProducts } from "@/server/queries/featured-campaign";

export const metadata: Metadata = {
  title: "AIMBOT × TenZ | Bộ sưu tập nổi bật",
  description: "Khám phá gear trong bộ sưu tập nổi bật của AIMBOT.",
};

export default async function FeaturedPage() {
  const campaign = await getFeaturedCampaign();
  const products = await getFeaturedCampaignProducts(campaign.groupId);
  return <FeaturedCampaign campaign={campaign} products={products} />;
}
