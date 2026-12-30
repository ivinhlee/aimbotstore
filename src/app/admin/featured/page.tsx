import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { FeaturedGroupManager } from "@/components/admin/featured-group-manager";
import { getAdminFeaturedGroups, getAdminFeaturedProductOptions } from "@/server/queries/admin";
import { getFeaturedCampaign } from "@/server/queries/featured-campaign";
import { getFeaturedGroupHomeVisibility } from "@/server/queries/featured-home";
import { supportsFeaturedCombo } from "@/server/queries/featured-combo";
import { FeaturedCampaignForm } from "@/components/admin/featured-campaign-form";

export const metadata: Metadata = {
  title: "Nhóm nổi bật",
  description: "Quản lý nhóm sản phẩm nổi bật trên trang chủ của aimbot.",
  robots: { index: false, follow: false },
};

function FeaturedLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải nhóm nổi bật"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-72 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminFeaturedPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<FeaturedLoading />}>
        <AdminFeaturedContent />
      </Suspense>
    </>
  );
}

async function AdminFeaturedContent() {
  const [groups, products, campaign, comboSupported] = await Promise.all([
    getAdminFeaturedGroups(),
    getAdminFeaturedProductOptions(),
    getFeaturedCampaign(),
    supportsFeaturedCombo(),
  ]);
  const homeVisibility = await getFeaturedGroupHomeVisibility(groups.map(({ id }) => id));

  return (
    <FeaturedGroupManager
      groups={groups}
      campaignPanel={<FeaturedCampaignForm campaign={campaign} groups={groups} />}
      products={products}
      homeVisibility={homeVisibility}
      campaignGroupId={campaign.groupId}
      comboSupported={comboSupported}
    />
  );
}
