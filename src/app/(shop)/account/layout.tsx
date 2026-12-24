import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { AccountSkeleton } from "@/components/account/account-skeleton";
import { requireUser } from "@/server/auth";

// Trang tài khoản là trang riêng tư — không index / không theo dõi.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

async function AccountGuard({ children }: { children: ReactNode }) {
  await requireUser();
  return <AccountShell>{children}</AccountShell>;
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <AccountGuard>{children}</AccountGuard>
    </Suspense>
  );
}
