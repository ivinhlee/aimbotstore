import { ProductCard } from "@/components/shop/product-card";
import { cn } from "@/lib/utils";
import type { ProductCard as ProductCardData } from "@/types/domain";

const DEFAULT_IMAGE_SIZES =
  "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";

type ProductGridProps = {
  products: ProductCardData[];
  className?: string;
  imageSizes?: string;
  headingLevel?: "h2" | "h3";
};

export function ProductGrid({
  products,
  className,
  imageSizes = DEFAULT_IMAGE_SIZES,
  headingLevel = "h3",
}: ProductGridProps) {
  if (products.length === 0) return null;

  return (
    <ul
      role="list"
      className={cn(
        "grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12",
        className,
      )}
    >
      {products.map((product) => (
        <li key={product.id} className="h-full">
          <ProductCard
            product={product}
            imageSizes={imageSizes}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  );
}
