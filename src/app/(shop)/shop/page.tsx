import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, RotateCcw, SearchX } from "lucide-react";
import { EmptyState } from "@/components/shop/empty-state";
import { Pagination, buildShopHref } from "@/components/shop/pagination";
import { ProductGrid } from "@/components/shop/product-grid";
import { ShopFilters } from "@/components/shop/shop-filters";
import { Skeleton } from "@/components/ui/skeleton";
import { parseShopParams } from "@/lib/validators/shop";
import { PAGINATION } from "@/server/constants";
import { getBrands, getCategories, getShopProducts } from "@/server/queries/public";
import type { ShopParams } from "@/types/domain";
import "../purchase-theme.css";

const SHOP_DESCRIPTION =
  "Khám phá chuột, bàn phím, tai nghe, lót chuột và phụ kiện gaming gear cao cấp tại aimbot. Lọc theo danh mục, thương hiệu, khoảng giá và sắp xếp theo nhu cầu.";

export async function generateMetadata(
  _props: ShopPageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  // `openGraph` cấp page ghi đè (shallow merge) `openGraph` của segment cha,
  // nên cần giữ lại ảnh OG file-based từ `(shop)/opengraph-image.tsx`.
  const inheritedImages = (await parent).openGraph?.images ?? [];

  return {
    title: "Cửa hàng",
    description: SHOP_DESCRIPTION,
    alternates: {
      canonical: "/shop",
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: "aimbot",
      url: "/shop",
      title: "Cửa hàng | aimbot",
      description: SHOP_DESCRIPTION,
      ...(inheritedImages.length > 0 ? { images: inheritedImages } : {}),
    },
  };
}

type ShopPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const primaryActionClassName =
  "inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 text-sm font-medium tracking-[0.04em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const secondaryActionClassName =
  "inline-flex min-h-12 items-center justify-center gap-3 border border-border px-6 text-sm font-medium tracking-[0.04em] text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

function hasActiveFilterValues(params: ShopParams): boolean {
  return (
    params.q.length > 0 ||
    params.category !== null ||
    params.brand !== null ||
    params.min !== null ||
    params.max !== null ||
    params.sort !== "newest"
  );
}

// Native GET form fallback may submit empty fields (e.g. `min=&max=500000`).
// `parseShopParams` currently treats `""` as an invalid number and drops both price
// bounds, so strip empty/whitespace-only entries before parsing. Backend should
// trim and normalize empty strings to undefined in `parseShopParams` (T-207).
function stripEmptySearchParams(
  raw: Record<string, string | string[] | undefined>,
): Record<string, string | string[] | undefined> {
  const cleaned: Record<string, string | string[] | undefined> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") {
      if (value.trim() !== "") cleaned[key] = value;
      continue;
    }
    if (Array.isArray(value)) {
      const nonEmpty = value.filter((item) => item.trim() !== "");
      if (nonEmpty.length > 0) cleaned[key] = nonEmpty;
    }
  }
  return cleaned;
}

function filtersKey(params: ShopParams): string {
  return [
    params.q,
    params.category ?? "",
    params.brand ?? "",
    params.min ?? "",
    params.max ?? "",
    params.sort,
    params.page,
  ].join("|");
}

function ShopResultsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải sản phẩm">
      <span className="sr-only">Đang tải danh sách sản phẩm…</span>

      <div
        aria-hidden="true"
        className="mt-8 border-y border-border bg-card px-4 py-5 sm:px-6 sm:py-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-6">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-24 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-16 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <Skeleton className="h-11 w-full rounded-none" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-8 flex items-center justify-between gap-4 border-b border-border pb-4"
      >
        <Skeleton className="h-4 w-32 rounded-none" />
        <Skeleton className="h-4 w-24 rounded-none" />
      </div>

      <div
        aria-hidden="true"
        className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index}>
            <Skeleton className="aspect-square w-full rounded-none" />
            <Skeleton className="mt-4 h-3 w-16 rounded-none" />
            <Skeleton className="mt-2 h-5 w-4/5 rounded-none" />
            <Skeleton className="mt-3 h-4 w-24 rounded-none" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function ShopResults({ searchParams }: ShopPageProps) {
  const rawSearchParams = await searchParams;
  const params = parseShopParams(stripEmptySearchParams(rawSearchParams));

  // `getShopProducts` throws when `(page - 1) * pageSize` overflows safe integers.
  // Treat such an extreme page as out of range and read page 1 only to obtain totals.
  const pageOffsetIsSafe = Number.isSafeInteger(
    (params.page - 1) * PAGINATION.shopProducts,
  );
  const queryParams: ShopParams = pageOffsetIsSafe ? params : { ...params, page: 1 };

  const [result, categories, brands] = await Promise.all([
    getShopProducts(queryParams),
    getCategories(),
    getBrands(),
  ]);

  const hasActiveFilters = hasActiveFilterValues(params);
  const hasResults = pageOffsetIsSafe && result.items.length > 0;
  const pageOutOfRange =
    !hasResults && result.total > 0 && params.page > result.totalPages;

  const emptyDescription = pageOutOfRange
    ? `Trang bạn đang xem vượt quá số trang hiện có (tối đa ${result.totalPages} trang). Quay lại trang đầu${hasActiveFilters ? " hoặc xóa bộ lọc" : ""} để xem sản phẩm.`
    : hasActiveFilters
      ? "Thử nới khoảng giá, bỏ bớt bộ lọc hoặc xóa toàn bộ để xem tất cả sản phẩm của aimbot."
      : "Cửa hàng đang cập nhật sản phẩm. Ghé lại sớm hoặc khám phá trang chủ để biết thêm thông tin.";

  return (
    <>
      <ShopFilters
        key={filtersKey(params)}
        categories={categories}
        brands={brands}
        filters={params}
      />

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-border pb-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-mono font-medium text-foreground">{result.total}</span> sản phẩm
          {params.q ? <span> · từ khóa “{params.q}”</span> : null}
        </p>
        {result.totalPages > 0 ? (
          <p className="font-mono text-[0.68rem] tracking-[0.14em] text-muted-foreground uppercase">
            Trang {Math.min(params.page, result.totalPages)} / {result.totalPages}
          </p>
        ) : null}
      </div>

      {hasResults ? (
        <>
          <ProductGrid
            products={result.items}
            headingLevel="h2"
            className="mt-8 sm:mt-10"
          />
          <Pagination
            params={params}
            page={params.page}
            totalPages={result.totalPages}
            className="mt-12 border-t border-border pt-8 sm:mt-14"
          />
        </>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={SearchX}
            title="Không tìm thấy sản phẩm phù hợp"
            description={emptyDescription}
            action={
              <>
                {hasActiveFilters ? (
                  <Link href="/shop" className={primaryActionClassName}>
                    <RotateCcw aria-hidden="true" className="size-4" />
                    Xóa bộ lọc
                  </Link>
                ) : null}
                {pageOutOfRange ? (
                  <Link
                    href={buildShopHref(params, 1)}
                    className={
                      hasActiveFilters ? secondaryActionClassName : primaryActionClassName
                    }
                  >
                    Về trang đầu
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                ) : null}
                {!hasActiveFilters && !pageOutOfRange ? (
                  <Link href="/" className={secondaryActionClassName}>
                    Về trang chủ
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                ) : null}
              </>
            }
          />
        </div>
      )}
    </>
  );
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <div className="purchase-theme mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <header className="border-b border-border pb-8 sm:pb-10">
        <p className="flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.22em] text-primary sm:text-xs">
          <span aria-hidden="true" className="h-px w-8 bg-champagne" />
          AIMBOT / CỬA HÀNG
        </p>
        <h1
          id="shop-title"
          className="mt-5 max-w-3xl font-display text-[clamp(2.75rem,8vw,5rem)] leading-[0.98] font-medium tracking-[-0.03em] text-foreground"
        >
          Cửa hàng
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
          Tuyển tập gaming gear được chọn lọc cho độ chính xác và cảm giác sử dụng
          vượt trội. Lọc theo danh mục, thương hiệu và khoảng giá để tìm thiết bị
          phù hợp với phong cách chơi của bạn.
        </p>
      </header>

      <Suspense fallback={<ShopResultsSkeleton />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
