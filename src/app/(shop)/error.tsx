"use client";

import Link from "next/link";

type ShopErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function ShopError({ error, retry }: ShopErrorProps) {
  return (
    <main className="flex min-h-[55vh] items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full max-w-2xl text-center">
        <p className="font-mono text-xs tracking-[0.22em] text-primary">CÓ SỰ CỐ</p>
        <h1 className="mt-5 text-5xl leading-tight font-medium tracking-tight sm:text-7xl">
          Cửa hàng chưa thể tải.
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
          Nội dung đang gặp trục trặc. Vui lòng thử lại hoặc tiếp tục khám phá cửa hàng.
        </p>
        {error.digest ? (
          <p className="mt-4 font-mono text-xs text-muted-foreground">
            Mã sự cố: {error.digest}
          </p>
        ) : null}
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-12 items-center justify-center bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Thử tải lại
          </button>
          <Link
            href="/shop"
            className="inline-flex min-h-12 items-center justify-center border border-border px-6 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Về cửa hàng
          </Link>
        </div>
      </div>
    </main>
  );
}
