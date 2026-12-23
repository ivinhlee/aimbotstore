import { Suspense, type ReactNode } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { AccountSkeleton } from "@/components/account/account-skeleton";
import { requireUser } from "@/server/auth";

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
