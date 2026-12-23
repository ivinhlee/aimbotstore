"use client";

import Link from "next/link";

type ErrorBoundaryProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function Error({ retry }: ErrorBoundaryProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full max-w-2xl text-center">
        <p className="font-mono text-xs tracking-[0.24em] text-muted-foreground">
          CÓ SỰ CỐ
        </p>
        <h1 className="mt-5 text-5xl leading-tight font-medium tracking-tight sm:text-7xl">
          Rất tiếc, trang chưa thể tải.
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
          Đã có lỗi xảy ra khi hiển thị nội dung. Bạn có thể thử tải lại hoặc
          quay về cửa hàng.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-11 items-center justify-center border border-primary bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-ring"
          >
            Thử lại
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center border border-border px-6 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-ring"
          >
            Về trang chủ
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center justify-center border border-border px-6 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-ring"
          >
            Về cửa hàng
          </Link>
        </div>
      </div>
    </main>
  );
}
