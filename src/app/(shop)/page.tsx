import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, PackageOpen } from "lucide-react";
import { EmptyState } from "@/components/shop/empty-state";
import { EditorialStrip } from "@/components/shop/editorial-strip";
import { HeroBanner } from "@/components/shop/hero-banner";
import { HomeGearAlbum } from "@/components/shop/home-gear-album";
import { HomeCollaborationStory } from "@/components/shop/home-collaboration-story";
import { HomeScrollMotion } from "@/components/shop/home-scroll-motion";
import { Price } from "@/components/shop/price";
import { ProductGrid } from "@/components/shop/product-grid";
import { SectionHeading } from "@/components/shop/section-heading";
import { TrustStrip } from "@/components/shop/trust-strip";
import {
  getActiveBanners,
  getFeaturedGroups,
  getHomeData,
  getPublishedEditorialPosts,
} from "@/server/queries/public";
import { getFeaturedCampaign } from "@/server/queries/featured-campaign";
import { getFeaturedGroupHomeVisibility } from "@/server/queries/featured-home";
import "./home.css";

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
    <HomeScrollMotion>
      <div data-aimbot-home className="bg-white text-[#111111] [--accent:#f36b2b] [--background:#fff] [--border:#e5e5e5] [--card:#fff] [--foreground:#111] [--muted:#f5f5f5] [--muted-foreground:#525252] [--primary:#a63f14] [--primary-foreground:#fff] [--ring:#a63f14]">
        <Suspense fallback={<HeroFallback />}>
          <HeroSection />
        </Suspense>
        <HomeCollaborationStory />
        <Suspense fallback={null}>
          <FeaturedSection />
        </Suspense>
        <Suspense fallback={null}>
          <NewestSection />
        </Suspense>
        <Suspense fallback={null}>
          <CampaignSection />
        </Suspense>
        <Suspense fallback={null}>
          <EditorialSection />
        </Suspense>
        <Suspense fallback={null}>
          <AboutSection />
        </Suspense>
        <Suspense fallback={null}>
          <CategorySection />
        </Suspense>
        <div className="[&_.bg-champagne]:bg-[#f36b2b] [&_.text-champagne]:text-[#f36b2b]">
          <TrustStrip />
        </div>
      </div>
    </HomeScrollMotion>
  );
}

function HeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="aspect-[4/5] w-full bg-white sm:aspect-[16/10] md:aspect-[16/6]"
    />
  );
}

async function HeroSection() {
  const { featured } = await getHomeData();
  const product = featured[0];
  return (
    <section
      aria-labelledby="home-title"
      className="border-b border-neutral-200 bg-white text-[#111111]"
    >
      <div className="mx-auto grid min-h-[min(76vh,52rem)] w-full max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:px-10">
        <div>
          <h1
            id="home-title"
            className="mt-6 max-w-2xl font-display text-[clamp(3rem,7vw,6.25rem)] leading-[0.92] tracking-[-0.045em]"
          >
            Thiết bị gaming cho sự <span className="text-[#f36b2b]">chính xác.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-neutral-700">
            Khám phá gaming gear được chọn lọc cho khả năng kiểm soát và cảm
            giác nhất quán trong từng trận đấu.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center gap-3 bg-[#f36b2b] px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#ff8b52] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f36b2b]"
            >
              Mua sắm ngay
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/shop?sort=featured"
              className="inline-flex min-h-12 items-center gap-3 border border-[#111111] px-5 text-sm font-semibold transition-colors hover:bg-[#111111] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f36b2b]"
            >
              Xem gear nổi bật
            </Link>
          </div>
          {product ? (
            <p className="mt-8 text-sm text-neutral-600">
              Đang xem <span className="font-semibold text-[#111111]">{product.name}</span>
              <span className="mx-2 text-[#f36b2b]">/</span>
              <Price price={product.price} salePrice={product.salePrice} />
            </p>
          ) : null}
        </div>
        <div className="relative aspect-square overflow-hidden bg-neutral-50">
          {product?.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt.trim() || product.name}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-xs tracking-[0.2em] text-neutral-500">
              AIMBOT · GAMING GEAR
            </div>
          )}
          <span aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 h-2 w-24 bg-[#f36b2b] sm:w-36" />
        </div>
      </div>
    </section>
  );
}

async function CampaignSection() {
  const banners = await getActiveBanners();
  if (banners.length === 0) return null;
  return (
    <section aria-label="Chiến dịch đang diễn ra" className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
      <HeroBanner banners={banners} />
    </section>
  );
}

async function FeaturedSection() {
  const { groups, fallback } = await getFeaturedGroups();
  if (groups.length === 0) {
    return <HomeGearAlbum products={fallback} groups={groups} />;
  }

  const [campaign, visibility] = await Promise.all([
    getFeaturedCampaign(),
    getFeaturedGroupHomeVisibility(groups.map(({ id }) => id)),
  ]);
  const visibleGroups = groups.filter(
    ({ id }) => visibility[id] ?? id !== campaign.groupId,
  );
  if (visibleGroups.length === 0) return null;

  return <HomeGearAlbum products={visibleGroups[0].products} groups={visibleGroups} />;
}

async function EditorialSection() {
  const posts = await getPublishedEditorialPosts(3);
  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
      <EditorialStrip posts={posts} />
    </div>
  );
}

async function CategorySection() {
  const { categories } = await getHomeData();
  const categoryShortcuts = categories.slice(0, MAX_CATEGORY_SHORTCUTS);
  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
      {categoryShortcuts.length > 0 ? (
        <section
          aria-labelledby="home-categories-heading"
          data-home-story
          className="border-t border-neutral-200 py-14 sm:py-20"
        >
          <SectionHeading
            id="home-categories-heading"
            eyebrow="DANH MỤC"
            title="Chọn theo phong cách chơi"
            action={{ href: "/shop", label: "Xem tất cả sản phẩm" }}
          />
          <ul
            role="list"
            data-home-reveal
            className="mt-9 grid grid-cols-1 gap-3 sm:mt-11 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
          >
            {categoryShortcuts.map((category) => (
              <li key={category.id} className="h-full">
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="group flex h-full min-h-40 flex-col justify-between gap-6 border border-neutral-200 bg-white p-5 transition-colors hover:border-[#f36b2b] hover:bg-orange-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f36b2b] sm:min-h-44 sm:p-6"
                >
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 shrink-0 self-end text-[#b94313] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="font-display text-[1.65rem] leading-tight font-medium tracking-[-0.01em] text-[#111111] sm:text-2xl">
                      {category.name}
                    </h3>
                    {category.description?.trim() ? (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-neutral-600 sm:text-sm">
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
    </div>
  );
}

async function NewestSection() {
  const { newest, categories } = await getHomeData();
  const newestProducts = newest.slice(0, 8);
  const isEmpty = categories.length === 0 && newestProducts.length === 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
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
        <div className="overflow-hidden bg-[#111111] px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-14">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <p className="font-mono text-[0.65rem] font-medium tracking-[0.22em] text-[#f36b2b]">
                TRIẾT LÝ AIMBOT
              </p>
              <h2
                id="home-about-heading"
                className="mt-4 font-display text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-5xl"
              >
                Thiết bị đúng, cho từng thao tác có chủ đích.
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-neutral-300 sm:text-base sm:leading-8">
                aimbot tin rằng một bộ gear tốt không cần ồn ào. Mỗi sản phẩm
                đều được chọn lọc dựa trên độ hoàn thiện, cảm giác sử dụng và sự
                ổn định trong những phút giây quan trọng nhất.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-7 text-neutral-300 sm:text-base sm:leading-8">
                Từ lúc chọn thiết bị đến khi đơn hàng được giao tới tay, mọi chi
                tiết đều được chuẩn bị để bạn tập trung trọn vẹn vào trận đấu.
              </p>
              <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
                <Link
                  href="/shop"
                  className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#f36b2b] px-6 text-sm font-medium tracking-[0.04em] text-[#111111] transition-colors hover:bg-[#ff8b52] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f36b2b]"
                >
                  Khám phá bộ sưu tập
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/track-order"
                  className="inline-flex min-h-12 items-center justify-center border border-white/30 px-6 text-sm font-medium tracking-[0.04em] text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f36b2b]"
                >
                  Tra cứu đơn hàng
                </Link>
              </div>
            </div>

            <ul
              role="list"
              className="border-t border-white/15 lg:border-t-0 lg:border-l lg:pl-12"
            >
              {brandPillars.map((pillar) => (
                <li
                  key={pillar.index}
                  className="border-b border-white/15 py-5 last:border-b-0 last:pb-0 lg:py-6"
                >
                  <p className="font-mono text-[0.65rem] font-medium tracking-[0.2em] text-[#f36b2b]">
                    {pillar.index}
                  </p>
                  <h3 className="mt-2 font-display text-2xl leading-tight font-medium tracking-[-0.01em]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-7 text-neutral-300">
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
