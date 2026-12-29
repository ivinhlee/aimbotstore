import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageOff } from "lucide-react";
import { FeaturedTabs, type FeaturedTab } from "@/components/shop/featured-tabs";
import { Price } from "@/components/shop/price";
import { ProductCard } from "@/components/shop/product-card";
import type { ProductCard as ProductCardData } from "@/types/domain";

export function HomeGearAlbum({
  products,
  groups,
}: {
  products: ProductCardData[];
  groups: FeaturedTab[];
}) {
  const [lead, ...rest] = products;
  const singleGroup = groups.length === 1 && lead ? groups[0] : null;
  const showGroupTabs = groups.length > 1 || (!lead && groups.length > 0);
  if (!lead && !showGroupTabs) return null;

  return (
    <section
      aria-labelledby="home-album-title"
      data-home-story
      className="border-b border-neutral-200 bg-white py-16 text-[#111111] sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div data-home-reveal>
            <h2 id="home-album-title" className="font-display text-4xl leading-none tracking-[-0.03em] sm:text-6xl">
              Mở album gear
            </h2>
            {singleGroup ? (
              <div className="mt-4 max-w-xl text-sm text-neutral-700">
                <p className="font-semibold">{singleGroup.name}</p>
                {singleGroup.description?.trim() ? (
                  <p className="mt-1">{singleGroup.description}</p>
                ) : null}
              </div>
            ) : null}
          </div>
          <Link
            href="/shop?sort=featured"
            className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f36b2b] sm:self-auto"
          >
            Xem toàn bộ sản phẩm
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {lead ? (
          <article
            data-home-reveal
            className="mt-9 grid overflow-hidden border border-neutral-200 lg:grid-cols-[1.1fr_0.9fr]"
          >
            <Link
              href={`/product/${lead.slug}`}
              aria-label={`Xem ${lead.name}`}
              className="relative aspect-square self-center overflow-hidden bg-neutral-50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#f36b2b]"
            >
              {lead.imageUrl ? (
                <Image
                  src={lead.imageUrl}
                  alt={lead.imageAlt.trim() || lead.name}
                  fill
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out hover:scale-[1.025]"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-neutral-500">
                  <ImageOff aria-hidden="true" className="size-8" />
                </div>
              )}
              {lead.stock <= 0 ? (
                <span className="absolute top-3 left-3 bg-[#111111] px-2 py-1 text-xs font-semibold text-white">
                  Hết hàng
                </span>
              ) : null}
            </Link>
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
              <h3 className="font-display text-4xl leading-tight tracking-[-0.025em] sm:text-5xl">
                {lead.name}
              </h3>
              {lead.brandName ? (
                <p className="mt-2 text-sm text-neutral-600">{lead.brandName}</p>
              ) : null}
              <div className="mt-6">
                <Price price={lead.price} salePrice={lead.salePrice} />
              </div>
              <Link
                href={`/product/${lead.slug}`}
                className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 bg-[#f36b2b] px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#ff8b52] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f36b2b]"
              >
                Xem chi tiết
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </article>
        ) : null}
        {showGroupTabs ? (
          <div className="mt-9 [&_.border-champagne]:border-[#f36b2b]">
            <FeaturedTabs tabs={groups} />
          </div>
        ) : rest.length > 0 ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {rest.map((product) => (
              <li key={product.id} data-home-reveal>
                <ProductCard
                  product={product}
                  imageSizes="(min-width: 640px) 25vw, 50vw"
                />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
