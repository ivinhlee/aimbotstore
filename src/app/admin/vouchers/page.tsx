import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { VoucherManager } from "@/components/admin/voucher-manager";
import { getAdminVouchers } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Voucher giảm giá",
  description: "Quản lý mã giảm giá của aimbot.",
  robots: { index: false, follow: false },
};

function VouchersLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải voucher"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-72 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminVouchersPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<VouchersLoading />}>
        <AdminVouchersContent />
      </Suspense>
    </>
  );
}

async function AdminVouchersContent() {
  const vouchers = await getAdminVouchers();
  return <VoucherManager vouchers={vouchers} />;
}
