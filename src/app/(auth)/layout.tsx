import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "../(shop)/purchase-theme.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="purchase-theme flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between border-b border-border/80 px-5 py-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="aimbot — về trang chủ"
          className="font-display text-3xl font-semibold leading-none tracking-[0.08em] text-foreground focus-visible:outline-offset-4"
        >
          aimbot<span className="text-[#b94313]">.</span>
        </Link>
        <Link
          href="/shop"
          className="text-xs font-medium tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
        >
          KHÁM PHÁ CỬA HÀNG <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(24rem,1.1fr)] lg:gap-20 lg:px-12 lg:py-20">
        <aside className="hidden max-w-lg lg:block">
          <p className="mb-6 flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.24em] text-muted-foreground">
            <span className="h-px w-9 bg-accent" />
            HIỆU NĂNG, ĐƯỢC TINH CHỈNH
          </p>
          <p className="font-display text-5xl font-medium leading-[1.08] tracking-[-0.025em] xl:text-6xl">
            Tập trung vào
            <br />
            từng <span className="italic text-[#f36b2b]">chuyển động.</span>
          </p>
          <p className="mt-7 max-w-sm text-sm leading-7 text-muted-foreground">
            Không gian dành cho những lựa chọn chính xác — từ thiết bị phù hợp
            đến trải nghiệm chơi trọn vẹn hơn.
          </p>
          <p className="mt-14 border-t border-border pt-5 font-mono text-[0.65rem] tracking-[0.16em] text-muted-foreground">
            ĐƯỢC CHỌN LỌC · SẴN SÀNG CHO TRẬN ĐẤU
          </p>
        </aside>

        <section className="mx-auto w-full max-w-md lg:mx-0 lg:ml-auto">
          {children}
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-7xl items-center justify-between border-t border-border/80 px-5 py-4 text-[0.65rem] tracking-[0.1em] text-muted-foreground sm:px-8 lg:px-12">
        <span>© aimbot</span>
        <span className="font-mono">PRECISION IN EVERY DETAIL</span>
      </footer>
    </div>
  );
}
