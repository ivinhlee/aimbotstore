import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import { Price } from "@/components/shop/price";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/types/domain";

const DEFAULT_IMAGE_SIZES =
  "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";

type ProductCardProps = {
  product: ProductCardData;
  imageSizes?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
  campaignTone?: boolean;
};

function getDiscountPercent(price: number, salePrice: number | null): number | null {
  if (salePrice === null || price <= 0 || salePrice <= 0 || salePrice >= price) {
    return null;
  }

  const percent = Math.round((1 - salePrice / price) * 100);
  return percent > 0 ? percent : null;
}

export function ProductCard({
  product,
  imageSizes = DEFAULT_IMAGE_SIZES,
  headingLevel = "h3",
  className,
  campaignTone = false,
}: ProductCardProps) {
  const Heading = headingLevel;
  const isOutOfStock = product.stock <= 0;
  const imageAlt = product.imageAlt.trim() || product.name;
  const discountPercent = getDiscountPercent(product.price, product.salePrice);
  const brandName = product.brandName?.trim();

  return (
    <article className={cn("h-full", className)}>
      <Link
        href={`/product/${product.slug}`}
        className={cn("group flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring", campaignTone && "focus-visible:outline-[var(--campaign-focus)]")}
      >
        <div className={cn("relative aspect-square overflow-hidden border transition-colors", campaignTone ? "border-[var(--campaign-border)] bg-[var(--campaign-placeholder)] group-hover:border-[var(--campaign-accent)]" : "border-border bg-muted group-hover:border-champagne")}>
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={imageAlt}
              fill
              sizes={imageSizes}
              loading="lazy"
              className={cn(
                "object-cover transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.03]",
                isOutOfStock && "opacity-70",
              )}
            />
          ) : (
              <div
              aria-hidden="true"
                className={cn("flex h-full flex-col items-center justify-center gap-2.5", campaignTone ? "text-[var(--campaign-muted)]" : "text-muted-foreground")}
            >
              <ImageOff className="size-6" strokeWidth={1.25} />
              <span className="font-mono text-[0.6rem] tracking-[0.24em] uppercase">
                aimbot
              </span>
            </div>
          )}

          {discountPercent !== null || isOutOfStock ? (
            <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
              {discountPercent !== null ? (
                <span className={cn("inline-flex min-h-6 items-center border px-2 font-mono text-[0.62rem] font-medium tracking-[0.06em]", campaignTone ? "border-[var(--campaign-accent)] bg-[var(--campaign-accent)] text-[var(--campaign-accent-contrast)]" : "border-champagne bg-champagne text-obsidian")}>
                  Giảm {discountPercent}%
                </span>
              ) : null}
              {isOutOfStock ? (
                <span className="inline-flex min-h-6 items-center border border-obsidian bg-obsidian px-2 font-mono text-[0.62rem] font-medium tracking-[0.06em] text-ivory">
                  Hết hàng
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col pt-4">
          {brandName ? (
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground uppercase">
              {brandName}
            </p>
          ) : null}
          <Heading
            className={cn(
              "text-[1.4rem] leading-snug font-medium tracking-[-0.01em] break-words text-foreground transition-colors group-hover:text-primary",
              brandName ? "mt-1.5" : "mt-0",
            )}
          >
            {product.name}
          </Heading>
          <div className="mt-auto pt-3">
              <Price price={product.price} salePrice={product.salePrice} />
          </div>
        </div>
      </Link>
    </article>
  );
}
