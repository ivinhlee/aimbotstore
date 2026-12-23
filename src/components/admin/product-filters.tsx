"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FilterBar } from "@/components/admin/filter-bar";
import type { AdminCategoryItem } from "@/types/domain";

type ProductStatus = "all" | "active" | "inactive";

type ProductFiltersProps = {
  categories: AdminCategoryItem[];
  initialFilters: {
    q: string;
    categoryId: string;
    status: ProductStatus;
  };
};

const fieldClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";

export function ProductFilters({ categories, initialFilters }: ProductFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialFilters.q);
  const [categoryId, setCategoryId] = useState(initialFilters.categoryId);
  const [status, setStatus] = useState<ProductStatus>(initialFilters.status);

  function updateUrl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    const trimmedQuery = query.trim().slice(0, 100);

    if (trimmedQuery) params.set("q", trimmedQuery);
    if (categoryId) params.set("categoryId", categoryId);
    if (status !== "all") params.set("status", status);

    const queryString = params.toString();
    router.push(queryString ? `/admin/products?${queryString}` : "/admin/products");
  }

  function clearFilters() {
    setQuery("");
    setCategoryId("");
    setStatus("all");
    router.push("/admin/products");
  }

  const hasFilters = Boolean(query || categoryId || status !== "all");

  return (
    <FilterBar>
      <form
        onSubmit={updateUrl}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,1.5fr)_minmax(12rem,1fr)_minmax(10rem,0.8fr)_auto] lg:items-end"
      >
        <div>
          <label htmlFor="product-query" className="text-xs font-medium tracking-wide text-muted-foreground">
            TÌM THEO TÊN
          </label>
          <Input
            id="product-query"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={100}
            placeholder="Ví dụ: ATK F1 Ultimate"
            className={fieldClassName}
          />
        </div>

        <div>
          <label htmlFor="product-category" className="text-xs font-medium tracking-wide text-muted-foreground">
            DANH MỤC
          </label>
          <select
            id="product-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={`${fieldClassName} block w-full px-3 text-foreground outline-none focus-visible:border-ring focus-visible:ring-2`}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="product-status" className="text-xs font-medium tracking-wide text-muted-foreground">
            TRẠNG THÁI
          </label>
          <select
            id="product-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as ProductStatus)}
            className={`${fieldClassName} block w-full px-3 text-foreground outline-none focus-visible:border-ring focus-visible:ring-2`}
          >
            <option value="all">Tất cả sản phẩm</option>
            <option value="active">Đang hiển thị</option>
            <option value="inactive">Đang ẩn</option>
          </select>
        </div>

        <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
          <Button
            type="submit"
            className="min-h-11 flex-1 rounded-none bg-forest px-4 text-ivory hover:bg-obsidian lg:flex-none"
          >
            <Search aria-hidden="true" />
            Lọc sản phẩm
          </Button>
          {hasFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="min-h-11 rounded-none border-border px-3"
              aria-label="Xóa bộ lọc"
            >
              <X aria-hidden="true" />
              <span className="sm:hidden">Xóa lọc</span>
              <span className="hidden sm:inline">Xóa lọc</span>
            </Button>
          ) : null}
        </div>
      </form>
    </FilterBar>
  );
}
