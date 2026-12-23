"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { toast, Toaster } from "sonner";
import { signOut } from "@/server/actions/auth";

export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const isOrdersPage = pathname.startsWith("/account/orders");

  function handleSignOut() {
    setSignOutError(null);
    startTransition(async () => {
      const result = await signOut();
      if (!result.ok) {
        setSignOutError(result.error);
        toast.error(result.error);
        return;
      }

      router.push("/");
      router.refresh();
    });
  }

  return (
    <>
      <Toaster position="top-right" />
      <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <header className="border-b border-border pb-7 sm:pb-9">
          <p className="font-mono text-[0.65rem] tracking-[0.22em] text-champagne">
            AIMBOT / TÀI KHOẢN CỦA BẠN
          </p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-4xl leading-tight font-medium sm:text-5xl">
                Không gian cá nhân
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Quản lý hồ sơ và theo dõi những đơn hàng của bạn.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={pending}
              className="inline-flex min-h-11 w-fit items-center justify-center border border-border px-4 text-xs font-semibold tracking-[0.12em] text-foreground transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? "ĐANG ĐĂNG XUẤT…" : "ĐĂNG XUẤT"}
            </button>
          </div>
          {signOutError ? (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {signOutError}
            </p>
          ) : null}
        </header>

        <div className="grid gap-8 pt-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12 lg:pt-8">
          <nav aria-label="Điều hướng tài khoản" className="lg:pt-1">
            <ul className="flex gap-2 border-b border-border sm:gap-4 lg:flex-col lg:border-b-0">
              <li>
                <Link
                  href="/account"
                  aria-current={pathname === "/account" ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center border-b-2 px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:w-full lg:border-b-0 lg:border-l-2 lg:px-4 ${
                    pathname === "/account"
                      ? "border-forest font-medium text-forest"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Tổng quan
                </Link>
              </li>
              <li>
                <Link
                  href="/account/orders"
                  aria-current={isOrdersPage ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center border-b-2 px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:w-full lg:border-b-0 lg:border-l-2 lg:px-4 ${
                    isOrdersPage
                      ? "border-forest font-medium text-forest"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Đơn hàng
                </Link>
              </li>
            </ul>
          </nav>
          <div className="min-w-0">{children}</div>
        </div>
      </section>
    </>
  );
}
