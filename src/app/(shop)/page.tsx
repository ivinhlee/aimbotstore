import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, PackageOpen } from "lucide-react";
import { EmptyState } from "@/components/shop/empty-state";
import { EditorialStrip } from "@/components/shop/editorial-strip";
import { FeaturedTabs, type FeaturedTab } from "@/components/shop/featured-tabs";
import { HeroBanner } from "@/components/shop/hero-banner";
import { ProductGrid } from "@/components/shop/product-grid";
import { SectionHeading } from "@/components/shop/section-heading";
import { TrustStrip } from "@/components/shop/trust-strip";
import {
  getActiveBanners,
  getFeaturedGroups,
  getHomeData,
  getPublishedEditorialPosts,
} from "@/server/queries/public";

export const metadata: Metadata = {
  title: "Gaming gear tinh tuyển",
  description:
    "Chuột, bàn phím, tai nghe và phụ kiện gaming gear cao cấp được aimbot tuyển chọn cho sự chính xác trong từng chuyển động.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "aimbot",
    url: "/",
    title: "Gaming gear tinh tuyển | aimbot",
    description:
      "Chuột, bàn phím, tai nghe và phụ kiện gaming gear cao cấp được aimbot tuyển chọn cho sự chính xác trong từng chuyển động.",
  },
};

const MAX_CATEGORY_SHORTCUTS = 8;

const brandPillars = [
  {
    index: "01",
    title: "Tuyển chọn",
    description:
      "Mỗi thiết bị đều được cân nhắc về độ hoàn thiện, độ bền và cảm giác sử dụng trước khi xuất hiện tại aimbot.",
  },
  {
    index: "02",
    title: "Hiệu năng",
    description:
      "Ưu tiên những sản phẩm mang lại lợi thế thực tế cho từng phong cách chơi, thay vì chạy theo trào lưu nhất thời.",
  },
  {
    index: "03",
    title: "Minh bạch",
    description:
      "Giá bán, tình trạng tồn kho và phí vận chuyển luôn được hiển thị rõ ràng trước khi bạn quyết định đặt hàng.",
  },
] as const;

export default async function HomePage() {
  return (
    <div>
      <Suspense fallback={<HeroFallback />}>
        <HeroSection />
      </Suspense>
      <Suspense fallback={null}>
        <FeaturedSection />
      </Suspense>
      <Suspense fallback={null}>
        <EditorialSection />
      </Suspense>
      <Suspense fallback={null}>
        <CollectionsSection />
      </Suspense>
      <Suspense fallback={null}>
        <AboutSection />
      </Suspense>
      <TrustStrip />
    </div>
  );
}

function HeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="aspect-[4/5] w-full bg-obsidian sm:aspect-[16/10] md:aspect-[16/6]"
    />
  );
}

async function HeroSection() {
  const banners = await getActiveBanners();
  if (banners.length === 0) {
    return (
      <section
        aria-labelledby="home-title"
        className="relative isolate flex min-h-[min(74vh,48rem)] flex-col justify-center overflow-hidden border-b border-border bg-obsidian py-20 text-ivory sm:py-28"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.22em] text-champagne sm:text-xs">
            <span aria-hidden="true" className="h-px w-8 bg-champagne" />
            GAMING GEAR · TUYỂN CHỌN TINH TẾ
          </p>
          <h1
            id="home-title"
            className="mt-7 max-w-4xl font-display text-[clamp(3.2rem,12vw,7.5rem)] leading-[0.95] font-medium tracking-[-0.035em]"
          >
            Chính xác trong
            <br />
            từng chuyển động.
          </h1>
          <p className="mt-7 max-w-xl text-sm leading-7 text-ivory/75 sm:text-base sm:leading-8">
            Khám phá gaming gear hiệu năng cao, được tuyển chọn cho những phiên
            chơi tập trung và khác biệt.
          </p>
          <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center justify-center gap-3 bg-ivory px-6 text-sm font-medium tracking-[0.04em] text-obsidian transition-colors hover:bg-champagne focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
            >
              Khám phá cửa hàng
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/track-order"
              className="inline-flex min-h-12 items-center justify-center gap-3 border border-ivory/30 px-6 text-sm font-medium tracking-[0.04em] text-ivory transition-colors hover:bg-ivory/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
            >
              Tra cứu đơn hàng
            </Link>
          </div>
        </div>
      </section>
    );
  }
  return <HeroBanner banners={banners} />;
}

async function FeaturedSection() {
  const { groups, fallback } = await getFeaturedGroups();
  const tabs: FeaturedTab[] =
    groups.length > 0
      ? groups.slice(0, 4).map((group) => ({
          id: group.id,
          name: group.name,
          description: group.description,
          products: group.products,
        }))
      : fallback.length > 0
        ? [{ id: "featured", name: "Nổi bật", description: null, products: fallback }]
        : [];
  if (tabs.length === 0) return null;

  return (
    <section
      aria-labelledby="home-featured-heading"
      className="border-b border-border py-14 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          id="home-featured-heading"
          eyebrow="NỔI BẬT"
          title="Sản phẩm nổi bật"
          description="Những thiết bị được aimbot chọn lọc cho độ chính xác và cảm giác sử dụng vượt trội."
          action={{ href: "/shop?sort=featured", label: "Xem tất cả" }}
        />
        <div className="mt-9 sm:mt-12">
          <FeaturedTabs tabs={tabs} />
        </div>
      </div>
    </section>
  );
}

async function EditorialSection() {
  const posts = await getPublishedEditorialPosts(3);
  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
      <EditorialStrip posts={posts} />
    </div>
  );
}

async function CollectionsSection() {
  const { newest, categories } = await getHomeData();
  const categoryShortcuts = categories.slice(0, MAX_CATEGORY_SHORTCUTS);
  const newestProducts = newest.slice(0, 8);
  const isEmpty = categoryShortcuts.length === 0 && newestProducts.length === 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
      {categoryShortcuts.length > 0 ? (
        <section
          aria-labelledby="home-categories-heading"
          className="border-b border-border py-14 sm:py-20"
        >
          <SectionHeading
            id="home-categories-heading"
            eyebrow="DANH MỤC"
            title="Chọn theo phong cách chơi"
            description="Từ chuột, bàn phím đến tai nghe — bắt đầu từ danh mục bạn cần cho trận đấu tiếp theo."
            action={{ href: "/shop", label: "Xem tất cả sản phẩm" }}
          />
          <ul
            role="list"
            className="mt-9 grid grid-cols-1 gap-3 sm:mt-11 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
          >
            {categoryShortcuts.map((category, index) => (
              <li key={category.id} className="h-full">
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="group flex h-full min-h-40 flex-col justify-between gap-6 border border-border bg-card p-5 transition-colors hover:border-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-44 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      aria-hidden="true"
                      className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-[1.65rem] leading-tight font-medium tracking-[-0.01em] text-foreground sm:text-2xl">
                      {category.name}
                    </h3>
                    {category.description?.trim() ? (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-muted-foreground sm:text-sm">
                        {category.description.trim()}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {newestProducts.length > 0 ? (
        <section
          aria-labelledby="home-newest-heading"
          className="border-b border-border py-14 sm:py-20"
        >
          <SectionHeading
            id="home-newest-heading"
            eyebrow="MỚI NHẤT"
            title="Sản phẩm mới"
            description="Những thiết bị mới nhất vừa được bổ sung vào bộ sưu tập của aimbot."
            action={{ href: "/shop?sort=newest", label: "Xem tất cả" }}
          />
          <ProductGrid products={newestProducts} className="mt-9 sm:mt-12" />
        </section>
      ) : null}

      {isEmpty ? (
        <section aria-label="Sản phẩm" className="border-b border-border py-14 sm:py-20">
          <EmptyState
            icon={PackageOpen}
            title="Sản phẩm đang được cập nhật"
            description="aimbot đang tuyển chọn những thiết bị đầu tiên. Ghé lại sớm hoặc khám phá cửa hàng để xem những sản phẩm hiện có."
            action={
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 text-sm font-medium tracking-[0.04em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                Khám phá cửa hàng
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            }
          />
        </section>
      ) : null}
    </div>
  );
}

async function AboutSection() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
      <section aria-labelledby="home-about-heading">
        <div className="overflow-hidden bg-forest px-6 py-12 text-ivory sm:px-10 sm:py-16 lg:px-14">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <p className="font-mono text-[0.65rem] font-medium tracking-[0.22em] text-champagne">
                TRIẾT LÝ AIMBOT
              </p>
              <h2
                id="home-about-heading"
                className="mt-4 font-display text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-5xl"
              >
                Thiết bị đúng, cho từng thao tác có chủ đích.
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-ivory/75 sm:text-base sm:leading-8">
                aimbot tin rằng một bộ gear tốt không cần ồn ào. Mỗi sản phẩm
                đều được chọn lọc dựa trên độ hoàn thiện, cảm giác sử dụng và sự
                ổn định trong những phút giây quan trọng nhất.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-7 text-ivory/75 sm:text-base sm:leading-8">
                Từ lúc chọn thiết bị đến khi đơn hàng được giao tới tay, mọi chi
                tiết đều được chuẩn bị để bạn tập trung trọn vẹn vào trận đấu.
              </p>
              <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
                <Link
                  href="/shop"
                  className="inline-flex min-h-12 items-center justify-center gap-3 bg-ivory px-6 text-sm font-medium tracking-[0.04em] text-obsidian transition-colors hover:bg-ivory/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
                >
                  Khám phá bộ sưu tập
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/track-order"
                  className="inline-flex min-h-12 items-center justify-center border border-ivory/30 px-6 text-sm font-medium tracking-[0.04em] text-ivory transition-colors hover:bg-ivory/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
                >
                  Tra cứu đơn hàng
                </Link>
              </div>
            </div>

            <ul
              role="list"
              className="border-t border-ivory/15 lg:border-t-0 lg:border-l lg:pl-12"
            >
              {brandPillars.map((pillar) => (
                <li
                  key={pillar.index}
                  className="border-b border-ivory/15 py-5 last:border-b-0 last:pb-0 lg:py-6"
                >
                  <p className="font-mono text-[0.65rem] font-medium tracking-[0.2em] text-champagne">
                    {pillar.index}
                  </p>
                  <h3 className="mt-2 font-display text-2xl leading-tight font-medium tracking-[-0.01em]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-7 text-ivory/75">
                    {pillar.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
