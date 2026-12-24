import { ProductGrid } from "@/components/shop/product-grid";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/types/domain";

type RelatedProductsProps = {
  products: ProductCardData[];
  className?: string;
};

export function RelatedProducts({
  products,
  className,
}: RelatedProductsProps) {
  if (products.length === 0) return null;

  return (
    <section
      aria-labelledby="related-products-heading"
      className={cn("min-w-0", className)}
    >
      <p className="flex items-center gap-3 font-mono text-[0.65rem] font-medium tracking-[0.22em] text-primary sm:text-xs">
        <span aria-hidden="true" className="h-px w-6 shrink-0 bg-champagne" />
        CÙNG DANH MỤC
      </p>
      <h2
        id="related-products-heading"
        className="mt-3 font-display text-3xl leading-tight font-medium tracking-[-0.02em] text-foreground sm:text-4xl"
      >
        Sản phẩm liên quan
      </h2>
      <ProductGrid
        products={products}
        headingLevel="h3"
        className="mt-8 sm:mt-10"
      />
    </section>
  );
}
