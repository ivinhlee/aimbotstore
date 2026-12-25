import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { BannerManager } from "@/components/admin/banner-manager";
import { getAdminBanners } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Banner trang chủ",
  description: "Quản lý banner trang chủ của aimbot.",
  robots: { index: false, follow: false },
};

function BannersLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải banner"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-72 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminBannersPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<BannersLoading />}>
        <AdminBannersContent />
      </Suspense>
    </>
  );
}

async function AdminBannersContent() {
  const banners = await getAdminBanners();
  return <BannerManager banners={banners} />;
}
