"use client";

import {
  ArrowUpRight,
  Award,
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Settings,
  Star,
  Store,
  Tags,
  TicketPercent,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { signOut } from "@/server/actions/auth";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Sản phẩm", icon: Boxes },
  { href: "/admin/categories", label: "Danh mục", icon: Tags },
  { href: "/admin/brands", label: "Thương hiệu", icon: Award },
  { href: "/admin/banners", label: "Banner", icon: ImageIcon },
  { href: "/admin/featured", label: "Nổi bật", icon: Star },
  { href: "/admin/editorial", label: "Bài viết", icon: Newspaper },
  { href: "/admin/vouchers", label: "Voucher", icon: TicketPercent },
  { href: "/admin/orders", label: "Đơn hàng", icon: ClipboardList },
  { href: "/admin/settings", label: "Cài đặt", icon: Settings },
] as const;

function isLinkActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [signOutError, setSignOutError] = useState<string | null>(null);

  function handleSignOut() {
    setSignOutError(null);
    startTransition(async () => {
      const result = await signOut();
      if (!result.ok) {
        setSignOutError(result.error);
        return;
      }

      router.push("/");
      router.refresh();
    });
  }

  return (
    <div data-admin className="min-h-screen bg-background lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="hidden min-h-screen flex-col bg-obsidian text-ivory lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Link
          href="/admin"
          aria-label="aimbot — Dashboard quản trị"
          className="flex min-h-24 items-center gap-3 border-b border-white/10 px-7 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-champagne"
        >
          <span className="flex size-10 items-center justify-center border border-champagne font-display text-2xl font-semibold text-champagne">
            a
          </span>
          <span>
            <span className="block text-lg font-semibold tracking-[0.12em]">aimbot</span>
            <span className="mt-0.5 block font-mono text-[0.6rem] tracking-[0.2em] text-ivory/55">
              QUẢN TRỊ CỬA HÀNG
            </span>
          </span>
        </Link>

        <nav aria-label="Điều hướng quản trị" className="flex-1 px-4 py-8">
          <p className="mb-3 px-3 font-mono text-[0.62rem] tracking-[0.18em] text-ivory/45">
            KHÔNG GIAN VẬN HÀNH
          </p>
          <ul className="space-y-1">
            {adminLinks.map(({ href, label, icon: Icon }) => {
              const active = isLinkActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 border-l-2 px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-champagne ${
                      active
                        ? "border-champagne bg-white/10 text-ivory"
                        : "border-transparent text-ivory/65 hover:bg-white/5 hover:text-ivory"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-4" strokeWidth={1.7} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-3 px-3 text-sm text-ivory/65 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
          >
            <Store aria-hidden="true" className="size-4" strokeWidth={1.7} />
            Về cửa hàng
            <ArrowUpRight aria-hidden="true" className="ml-auto size-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={pending}
            className="flex min-h-11 w-full items-center gap-3 px-3 text-left text-sm text-ivory/65 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="size-4" strokeWidth={1.7} />
            {pending ? "Đang đăng xuất…" : "Đăng xuất"}
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-border bg-card px-5 sm:px-8 lg:px-10">
          <Link
            href="/admin"
            className="flex items-center gap-2 font-semibold tracking-[0.1em] lg:hidden"
          >
            <span className="flex size-8 items-center justify-center border border-champagne bg-obsidian font-display text-xl text-champagne">
              a
            </span>
            aimbot
          </Link>
          <div className="hidden items-center gap-2 text-xs tracking-[0.08em] text-muted-foreground lg:flex">
            <ChartNoAxesCombined aria-hidden="true" className="size-4 text-forest" />
            TRUNG TÂM VẬN HÀNH
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="hidden sm:inline">Xem cửa hàng</span>
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={pending}
              className="inline-flex min-h-11 items-center gap-2 border-l border-border pl-3 text-xs font-semibold tracking-[0.08em] text-foreground transition-colors hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60 lg:hidden"
            >
              <LogOut aria-hidden="true" className="size-4" />
              <span className="sr-only">{pending ? "Đang đăng xuất" : "Đăng xuất"}</span>
            </button>
          </div>
        </header>

        <nav
          aria-label="Điều hướng quản trị trên thiết bị di động"
          className="overflow-x-auto border-b border-border bg-card px-3 lg:hidden"
        >
          <ul className="flex min-w-max gap-1">
            {adminLinks.map(({ href, label }) => {
              const active = isLinkActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-12 items-center border-b-2 px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring ${
                      active
                        ? "border-forest text-forest"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {signOutError ? (
          <p role="alert" className="border-b border-destructive/30 bg-destructive/10 px-5 py-3 text-sm text-destructive sm:px-8 lg:px-10">
            {signOutError}
          </p>
        ) : null}

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
