import { formatVND } from "@/lib/format/money";
import { cn } from "@/lib/utils";

type PriceSize = "sm" | "default" | "lg";

type PriceProps = {
  price: number;
  salePrice: number | null;
  size?: PriceSize;
  className?: string;
};

const currentPriceSizeClasses: Record<PriceSize, string> = {
  sm: "text-xs",
  default: "text-sm sm:text-[0.95rem]",
  lg: "text-xl sm:text-2xl",
};

const originalPriceSizeClasses: Record<PriceSize, string> = {
  sm: "text-[0.65rem]",
  default: "text-xs",
  lg: "text-sm",
};

export function Price({
  price,
  salePrice,
  size = "default",
  className,
}: PriceProps) {
  const discountPrice =
    salePrice !== null &&
    Number.isFinite(salePrice) &&
    salePrice > 0 &&
    price > 0 &&
    salePrice < price
      ? salePrice
      : null;
  const currentPrice = discountPrice ?? price;
  const hasDiscount = discountPrice !== null;

  return (
    <span
      className={cn(
        "flex flex-wrap items-baseline gap-x-2 gap-y-0.5",
        className,
      )}
    >
      <span
        className={cn(
          "font-mono font-medium tracking-tight text-foreground tabular-nums",
          currentPriceSizeClasses[size],
        )}
      >
        {formatVND(currentPrice)}
      </span>
      {hasDiscount ? (
        <span
          className={cn(
            "font-mono font-normal text-muted-foreground line-through decoration-muted-foreground/70 tabular-nums",
            originalPriceSizeClasses[size],
          )}
        >
          <span className="sr-only">Giá gốc: </span>
          {formatVND(price)}
        </span>
      ) : null}
    </span>
  );
}
