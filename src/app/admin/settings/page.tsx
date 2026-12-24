import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { SettingsForm } from "@/components/admin/settings-form";
import { getAdminSettings } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Cài đặt",
  description: "Cài đặt thông tin website và vận chuyển của aimbot.",
  robots: { index: false, follow: false },
};

function SettingsLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải cài đặt"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-96 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<SettingsLoading />}>
        <AdminSettingsContent />
      </Suspense>
    </>
  );
}

async function AdminSettingsContent() {
  const settings = await getAdminSettings();

  return <SettingsForm settings={settings} />;
}
