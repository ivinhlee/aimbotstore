"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { BrandItem, CategoryItem, ShopParams } from "@/types/domain";

const SORT_OPTIONS = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá tăng dần" },
  { value: "price_desc", label: "Giá giảm dần" },
  { value: "featured", label: "Nổi bật" },
] as const satisfies ReadonlyArray<{ value: ShopParams["sort"]; label: string }>;

const fieldLabelClassName =
  "block text-[0.68rem] font-medium tracking-[0.16em] text-muted-foreground uppercase";

const fieldControlClassName =
  "mt-2 h-11 min-h-11 w-full rounded-none border-border bg-background text-sm text-foreground focus-visible:ring-forest/30";

const selectClassName =
  "mt-2 block h-11 min-h-11 w-full rounded-none border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50";

type ShopFiltersProps = {
  categories: CategoryItem[];
  brands: BrandItem[];
  filters: ShopParams;
};

function firstFieldValue(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

type ParsedPriceInput = {
  value: number | null;
  invalid: boolean;
};

function parsePriceInput(value: string): ParsedPriceInput {
  const trimmed = value.trim();
  if (trimmed === "") return { value: null, invalid: false };
  if (!/^\d+$/.test(trimmed)) return { value: null, invalid: true };
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) return { value: null, invalid: true };
  return { value: parsed, invalid: false };
}

function hasActiveFilterValues(filters: ShopParams): boolean {
  return (
    filters.q.length > 0 ||
    filters.category !== null ||
    filters.brand !== null ||
    filters.min !== null ||
    filters.max !== null ||
    filters.sort !== "newest"
  );
}

export function ShopFilters({ categories, brands, filters }: ShopFiltersProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [priceError, setPriceError] = useState<string | null>(null);

  const hasActiveFilters = hasActiveFilterValues(filters);
  const categoryIsKnown =
    filters.category === null ||
    categories.some((category) => category.slug === filters.category);
  const brandIsKnown =
    filters.brand === null || brands.some((brand) => brand.slug === filters.brand);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const q = firstFieldValue(formData, "q").trim().slice(0, 100);
    const category = firstFieldValue(formData, "category").trim();
    const brand = firstFieldValue(formData, "brand").trim();
    const sortValue = firstFieldValue(formData, "sort");
    const sort = SORT_OPTIONS.some((option) => option.value === sortValue)
      ? (sortValue as ShopParams["sort"])
      : "newest";
    const minParsed = parsePriceInput(firstFieldValue(formData, "min"));
    const maxParsed = parsePriceInput(firstFieldValue(formData, "max"));

    if (minParsed.invalid || maxParsed.invalid) {
      setPriceError("Giá phải là số nguyên không âm (ví dụ: 500000).");
      return;
    }
    const min = minParsed.value;
    const max = maxParsed.value;

    if (min !== null && max !== null && min > max) {
      setPriceError("Giá tối thiểu không được lớn hơn giá tối đa.");
      return;
    }
    setPriceError(null);

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (brand) params.set("brand", brand);
    if (min !== null) params.set("min", String(min));
    if (max !== null) params.set("max", String(max));
    if (sort !== "newest") params.set("sort", sort);

    const queryString = params.toString();
    const href = queryString ? `/shop?${queryString}` : "/shop";

    startTransition(() => {
      router.push(href);
    });
  }

  return (
    <section
      aria-label="Bộ lọc sản phẩm"
      className="mt-8 border-y border-border bg-card px-4 py-5 sm:px-6 sm:py-6"
    >
      <form
        action="/shop"
        method="get"
        onSubmit={handleSubmit}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
      >
        <div className="sm:col-span-2 lg:col-span-6">
          <label htmlFor="shop-q" className={fieldLabelClassName}>
            Tìm kiếm
          </label>
          <Input
            id="shop-q"
            name="q"
            type="search"
            defaultValue={filters.q}
            maxLength={100}
            placeholder="Tìm theo tên sản phẩm…"
            className={fieldControlClassName}
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="shop-category" className={fieldLabelClassName}>
            Danh mục
          </label>
          <select
            id="shop-category"
            name="category"
            defaultValue={filters.category ?? ""}
            className={selectClassName}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
            {!categoryIsKnown && filters.category ? (
              <option value={filters.category}>{filters.category}</option>
            ) : null}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="shop-brand" className={fieldLabelClassName}>
            Thương hiệu
          </label>
          <select
            id="shop-brand"
            name="brand"
            defaultValue={filters.brand ?? ""}
            className={selectClassName}
          >
            <option value="">Tất cả thương hiệu</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.slug}>
                {brand.name}
              </option>
            ))}
            {!brandIsKnown && filters.brand ? (
              <option value={filters.brand}>{filters.brand}</option>
            ) : null}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="shop-min" className={fieldLabelClassName}>
            Giá từ (₫)
          </label>
          <Input
            id="shop-min"
            name="min"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={filters.min ?? ""}
            placeholder="0"
            aria-invalid={priceError !== null}
            aria-describedby={priceError ? "shop-price-error" : undefined}
            onChange={() => {
              if (priceError !== null) setPriceError(null);
            }}
            className={fieldControlClassName}
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="shop-max" className={fieldLabelClassName}>
            Giá đến (₫)
          </label>
          <Input
            id="shop-max"
            name="max"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={filters.max ?? ""}
            placeholder="Không giới hạn"
            aria-invalid={priceError !== null}
            aria-describedby={priceError ? "shop-price-error" : undefined}
            onChange={() => {
              if (priceError !== null) setPriceError(null);
            }}
            className={fieldControlClassName}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="shop-sort" className={fieldLabelClassName}>
            Sắp xếp
          </label>
          <select
            id="shop-sort"
            name="sort"
            defaultValue={filters.sort}
            className={selectClassName}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <Button
            type="submit"
            disabled={pending}
            className="min-h-11 flex-1 rounded-none bg-forest px-4 text-sm font-medium text-ivory hover:bg-obsidian disabled:opacity-60"
          >
            <Search aria-hidden="true" className="size-4" />
            {pending ? "Đang lọc…" : "Áp dụng"}
          </Button>
          {hasActiveFilters ? (
            <Link
              href="/shop"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X aria-hidden="true" className="size-4" />
              Xóa bộ lọc
            </Link>
          ) : null}
        </div>

        {priceError ? (
          <p
            id="shop-price-error"
            role="alert"
            className={cn(
              "text-sm leading-6 text-destructive",
              "sm:col-span-2 lg:col-span-12",
            )}
          >
            {priceError}
          </p>
        ) : null}
      </form>
    </section>
  );
}
