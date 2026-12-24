import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const primaryActionClassName =
  "inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 text-sm font-medium tracking-[0.04em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const secondaryActionClassName =
  "inline-flex min-h-12 items-center justify-center gap-3 border border-border px-6 text-sm font-medium tracking-[0.04em] text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default function ProductNotFound() {
  return (
    <section
      aria-labelledby="product-not-found-heading"
      className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 py-16 text-center sm:px-8 sm:py-24"
    >
      <p className="flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.22em] text-primary sm:text-xs">
        <span aria-hidden="true" className="h-px w-8 bg-champagne" />
        404 / KHÔNG TÌM THẤY SẢN PHẨM
        <span aria-hidden="true" className="h-px w-8 bg-champagne" />
      </p>

      <h1
        id="product-not-found-heading"
        className="mt-6 max-w-2xl font-display text-[clamp(2.5rem,8vw,4.5rem)] leading-[1.02] font-medium tracking-[-0.03em] text-foreground"
      >
        Không tìm thấy sản phẩm.
      </h1>

      <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
        Sản phẩm này có thể đã ngừng kinh doanh, tạm thời được ẩn hoặc đường
        dẫn không còn hợp lệ. Hãy quay lại cửa hàng để tiếp tục khám phá những
        thiết bị phù hợp khác của aimbot.
      </p>

      <div className="mt-9 flex w-full flex-col justify-center gap-3 min-[420px]:w-auto min-[420px]:flex-row">
        <Link href="/shop" className={primaryActionClassName}>
          Khám phá cửa hàng
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
        <Link href="/" className={secondaryActionClassName}>
          Về trang chủ
        </Link>
      </div>

      <p className="mt-12 font-mono text-[0.62rem] tracking-[0.2em] text-muted-foreground uppercase">
        aimbot — Gaming gear tinh tuyển
      </p>
    </section>
  );
}
