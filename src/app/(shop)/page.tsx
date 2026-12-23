import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
      <section
        aria-labelledby="home-title"
        className="relative isolate flex min-h-[min(74vh,48rem)] flex-col justify-center overflow-hidden border-b border-border py-20 sm:py-28"
      >
        <div
          aria-hidden="true"
          className="absolute -top-20 right-[-8rem] -z-10 size-[min(75vw,42rem)] rounded-full border border-champagne/30 sm:right-[-5rem]"
        />
        <div
          aria-hidden="true"
          className="absolute top-[18%] right-[4%] -z-10 size-[min(55vw,30rem)] rounded-full border border-forest/20"
        />

        <p className="flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.22em] text-primary sm:text-xs">
          <span aria-hidden="true" className="h-px w-8 bg-champagne" />
          GAMING GEAR · TUYỂN CHỌN TINH TẾ
        </p>
        <h1
          id="home-title"
          className="mt-7 max-w-4xl text-[clamp(3.2rem,12vw,7.5rem)] leading-[0.95] font-medium tracking-[-0.035em] text-foreground"
        >
          Chính xác trong
          <br />
          từng chuyển động.
        </h1>
        <p className="mt-7 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
          Khám phá gaming gear hiệu năng cao, được tuyển chọn cho những phiên
          chơi tập trung và khác biệt.
        </p>
        <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
          <Link
            href="/shop"
            className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 text-sm font-medium tracking-[0.04em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Khám phá cửa hàng
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/track-order"
            className="inline-flex min-h-12 items-center justify-center gap-3 border border-border px-6 text-sm font-medium tracking-[0.04em] text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Tra cứu đơn hàng
          </Link>
        </div>

        <div className="mt-16 flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground sm:mt-20">
          <ArrowDownRight aria-hidden="true" className="size-4 text-champagne" />
          <span>ĐANG HOÀN THIỆN TRẢI NGHIỆM MUA SẮM</span>
        </div>
      </section>

      <section aria-label="Thông tin ra mắt" className="grid gap-8 py-12 sm:grid-cols-3 sm:gap-6 sm:py-16">
        <div className="border-l border-champagne pl-4">
          <p className="font-display text-2xl">Tuyển chọn</p>
          <p className="mt-1 text-sm text-muted-foreground">Thiết bị cho từng phong cách chơi.</p>
        </div>
        <div className="border-l border-border pl-4">
          <p className="font-display text-2xl">Hiệu năng</p>
          <p className="mt-1 text-sm text-muted-foreground">Tập trung vào trải nghiệm thực tế.</p>
        </div>
        <div className="border-l border-border pl-4">
          <p className="font-display text-2xl">Sắp ra mắt</p>
          <p className="mt-1 text-sm text-muted-foreground">Danh mục sản phẩm đang được cập nhật.</p>
        </div>
      </section>
    </div>
  );
}
