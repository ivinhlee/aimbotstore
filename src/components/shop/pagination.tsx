import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ShopParams } from "@/types/domain";

type PaginationProps = {
  params: ShopParams;
  page: number;
  totalPages: number;
  className?: string;
};

type PageItem = number | "ellipsis";

export function buildShopHref(params: ShopParams, page: number): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  if (params.brand) search.set("brand", params.brand);
  if (params.min !== null) search.set("min", String(params.min));
  if (params.max !== null) search.set("max", String(params.max));
  if (params.sort !== "newest") search.set("sort", params.sort);
  if (page > 1) search.set("page", String(page));

  const queryString = search.toString();
  return queryString ? `/shop?${queryString}` : "/shop";
}

function getPageItems(current: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, current]);
  for (let offset = -1; offset <= 1; offset += 1) {
    const candidate = current + offset;
    if (candidate > 1 && candidate < totalPages) pages.add(candidate);
  }
  if (current <= 3) {
    for (const candidate of [2, 3, 4]) {
      if (candidate < totalPages) pages.add(candidate);
    }
  }
  if (current >= totalPages - 2) {
    for (const candidate of [totalPages - 1, totalPages - 2, totalPages - 3]) {
      if (candidate > 1) pages.add(candidate);
    }
  }

  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  let previous = 0;
  for (const value of sorted) {
    if (previous > 0 && value - previous > 1) items.push("ellipsis");
    items.push(value);
    previous = value;
  }
  return items;
}

const baseControlClassName =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Pagination({ params, page, totalPages, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const current = Math.min(Math.max(page, 1), totalPages);
  const items = getPageItems(current, totalPages);
  const hasPrevious = current > 1;
  const hasNext = current < totalPages;

  return (
    <nav
      aria-label="Phân trang sản phẩm"
      className={cn("flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2", className)}
    >
      {hasPrevious ? (
        <Link
          href={buildShopHref(params, current - 1)}
          rel="prev"
          aria-label="Trang trước"
          className={cn(
            baseControlClassName,
            "border-border bg-background text-foreground hover:bg-muted",
          )}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Trước</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          aria-label="Trang trước"
          className={cn(
            baseControlClassName,
            "cursor-not-allowed border-border/60 bg-background text-muted-foreground/50",
          )}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Trước</span>
        </span>
      )}

      <ol role="list" className="flex flex-wrap items-center justify-center gap-1.5">
        {items.map((item, index) => {
          if (item === "ellipsis") {
            return (
              <li key={`ellipsis-${index}`} aria-hidden="true">
                <span className="inline-flex min-h-11 min-w-8 items-center justify-center font-mono text-sm text-muted-foreground">
                  …
                </span>
              </li>
            );
          }

          const isCurrent = item === current;
          return (
            <li key={item}>
              {isCurrent ? (
                <span
                  aria-current="page"
                  aria-label={`Trang ${item}, trang hiện tại`}
                  className={cn(
                    baseControlClassName,
                    "border-primary bg-primary font-mono font-medium text-primary-foreground",
                  )}
                >
                  {item}
                </span>
              ) : (
                <Link
                  href={buildShopHref(params, item)}
                  aria-label={`Trang ${item}`}
                  className={cn(
                    baseControlClassName,
                    "border-border bg-background font-mono text-foreground hover:bg-muted",
                  )}
                >
                  {item}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      {hasNext ? (
        <Link
          href={buildShopHref(params, current + 1)}
          rel="next"
          aria-label="Trang sau"
          className={cn(
            baseControlClassName,
            "border-border bg-background text-foreground hover:bg-muted",
          )}
        >
          <span className="hidden sm:inline">Sau</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          aria-label="Trang sau"
          className={cn(
            baseControlClassName,
            "cursor-not-allowed border-border/60 bg-background text-muted-foreground/50",
          )}
        >
          <span className="hidden sm:inline">Sau</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </span>
      )}
    </nav>
  );
}
