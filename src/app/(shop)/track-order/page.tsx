import type { Metadata, ResolvingMetadata } from "next";
import { Suspense } from "react";
import { LookupOrderForm } from "@/components/shop/lookup-order-form";
import "../purchase-theme.css";

const TRACK_ORDER_DESCRIPTION =
  "Tra cứu đơn hàng aimbot bằng mã đơn và số điện thoại đã dùng khi đặt hàng — xem lại trạng thái giao hàng và thanh toán bất cứ lúc nào.";

export async function generateMetadata(
  _props: TrackOrderPageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  // `openGraph` cấp page ghi đè (shallow merge) `openGraph` của segment cha,
  // nên cần giữ lại ảnh OG file-based từ `(shop)/opengraph-image.tsx`.
  const inheritedImages = (await parent).openGraph?.images ?? [];

  return {
    title: "Tra cứu đơn hàng",
    description: TRACK_ORDER_DESCRIPTION,
    alternates: {
      canonical: "/track-order",
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: "aimbot",
      url: "/track-order",
      title: "Tra cứu đơn hàng | aimbot",
      description: TRACK_ORDER_DESCRIPTION,
      ...(inheritedImages.length > 0 ? { images: inheritedImages } : {}),
    },
  };
}

type TrackOrderPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

async function LookupOrderSection({
  searchParams,
}: TrackOrderPageProps) {
  const query = await searchParams;
  const code = query.code;
  const initialCode = typeof code === "string" ? code.slice(0, 16).toUpperCase() : "";

  return <LookupOrderForm initialCode={initialCode} />;
}

function LookupOrderFallback() {
  return (
    <div
      className="animate-pulse border border-border bg-card p-5 sm:p-8"
      role="status"
      aria-busy="true"
      aria-label="Đang chuẩn bị biểu mẫu tra cứu"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-muted" />
          <div className="h-11 bg-muted" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-48 bg-muted" />
          <div className="h-11 bg-muted" />
        </div>
      </div>
      <span className="sr-only">Đang tải biểu mẫu tra cứu đơn hàng.</span>
    </div>
  );
}

export default function TrackOrderPage({ searchParams }: TrackOrderPageProps) {
  return (
    <section className="purchase-theme mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <div className="mx-auto max-w-3xl">
        <p className="font-mono text-[0.65rem] tracking-[0.22em] text-champagne">
          AIMBOT / THEO DÕI ĐƠN HÀNG
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
          Tra cứu đơn hàng
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          Nhập mã đơn và số điện thoại đã dùng khi đặt hàng. Thông tin chỉ hiển thị sau khi cả hai dữ liệu được xác minh.
        </p>
        <div className="mt-8">
          <Suspense fallback={<LookupOrderFallback />}>
            <LookupOrderSection searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
