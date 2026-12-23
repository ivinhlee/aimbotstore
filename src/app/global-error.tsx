"use client";

import Link from "next/link";
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  fallback: ["Playfair Display", "Georgia", "serif"],
  display: "swap",
});

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  fallback: ["Inter", "Arial", "sans-serif"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  fallback: ["ui-monospace", "monospace"],
  display: "swap",
});

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset?: () => void;
  retry?: () => void;
};

export default function GlobalError({
  error,
  reset,
  retry,
}: GlobalErrorProps) {
  const handleReset = reset ?? retry ?? (() => window.location.reload());
  return (
    <html
      lang="vi"
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="flex min-h-dvh items-center justify-center bg-background px-5 py-16 text-foreground sm:px-8">
        <main
          aria-labelledby="global-error-title"
          className="w-full max-w-2xl text-center"
        >
          <p className="font-mono text-xs tracking-[0.24em] text-primary">
            CÓ SỰ CỐ
          </p>
          <h1
            id="global-error-title"
            className="mt-5 text-5xl leading-tight font-medium tracking-tight sm:text-7xl"
          >
            Đã xảy ra lỗi hệ thống
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
            Nội dung chưa thể tải do một lỗi không mong muốn. Vui lòng thử lại
            hoặc tiếp tục khám phá cửa hàng.
          </p>
          {error.digest ? (
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              Mã sự cố: {error.digest}
            </p>
          ) : null}
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-11 items-center justify-center border border-primary bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Thử tải lại
            </button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center border border-border px-6 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Về trang chủ
            </Link>
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center justify-center border border-border px-6 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Về cửa hàng
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
