import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, ImageOff, PackagePlus } from "lucide-react";
import { Toaster } from "sonner";
import { AdminProductRowActions } from "@/components/admin/admin-product-row-actions";
import { ProductFilters } from "@/components/admin/product-filters";
import { formatVND } from "@/lib/format/money";
import { adminProductFiltersSchema } from "@/lib/validators/product";
import { getAdminCategories, getAdminProducts } from "@/server/queries/admin";
import type { AdminProductRow } from "@/types/domain";

export const metadata: Metadata = {
  title: "Sản phẩm",
  description: "Quản lý danh sách sản phẩm của aimbot.",
  robots: { index: false, follow: false },
};

type AdminProductSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

type ProductFilters = {
  q: string;
  categoryId: string;
  status: "all" | "active" | "inactive";
};

function ProductImage({ product }: { product: AdminProductRow }) {
  return (
    <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted/50 sm:size-[4.5rem]">
      {product.primaryImageUrl ? (
        <Image
          src={product.primaryImageUrl}
          alt={`Ảnh sản phẩm ${product.name}`}
          fill
          sizes="72px"
          className="object-cover"
        />
      ) : (
        <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
      )}
    </div>
  );
}

function ProductPrice({ product }: { product: AdminProductRow }) {
  return (
    <div className="font-mono text-xs leading-5">
      {product.salePrice !== null ? (
        <>
          <span className="block font-medium text-forest">{formatVND(product.salePrice)}</span>
          <span className="block text-[0.68rem] text-muted-foreground line-through">
            {formatVND(product.price)}
          </span>
        </>
      ) : (
        <span className="font-medium text-foreground">{formatVND(product.price)}</span>
      )}
    </div>
  );
}

function ProductStatus({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex min-h-7 items-center gap-2 border px-2.5 text-xs ${
        isActive
          ? "border-forest/30 bg-forest/10 text-forest"
          : "border-border bg-muted text-muted-foreground"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${isActive ? "bg-forest" : "bg-muted-foreground"}`}
      />
      {isActive ? "Đang hiển thị" : "Đang ẩn"}
    </span>
  );
}

function ProductCard({ product }: { product: AdminProductRow }) {
  return (
    <li className="min-w-0 border-b border-border px-4 py-4 last:border-b-0">
      <div className="flex min-w-0 items-start gap-3">
        <ProductImage product={product} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/admin/products/${product.id}`}
                className="line-clamp-2 font-medium leading-5 text-foreground underline-offset-4 hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {product.name}
              </Link>
              <p className="mt-1 truncate font-mono text-[0.65rem] text-muted-foreground">
                /{product.slug}
              </p>
            </div>
            <ProductStatus isActive={product.isActive} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
            <div>
              <p className="text-[0.62rem] tracking-wide text-muted-foreground">GIÁ BÁN</p>
              <ProductPrice product={product} />
            </div>
            <div>
              <p className="text-[0.62rem] tracking-wide text-muted-foreground">TỒN KHO</p>
              <p className="mt-1.5 font-mono text-xs">
                {product.stock.toLocaleString("vi-VN")} <span className="font-sans text-muted-foreground">sản phẩm</span>
              </p>
            </div>
            <div className="col-span-2 min-w-0">
              <p className="text-[0.62rem] tracking-wide text-muted-foreground">DANH MỤC</p>
              <p className="mt-1 truncate text-sm">{product.categoryName}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 border-t border-border/70 pt-3">
        <AdminProductRowActions
          productId={product.id}
          productName={product.name}
          isActive={product.isActive}
        />
      </div>
    </li>
  );
}

function ProductsLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10" role="status" aria-busy="true" aria-label="Đang tải danh sách sản phẩm">
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-24 animate-pulse border-y border-border bg-muted/30" />
      <div className="mt-5 h-72 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: AdminProductSearchParams;
}) {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<ProductsLoading />}>
        <AdminProductsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function AdminProductsContent({
  searchParams,
}: {
  searchParams: AdminProductSearchParams;
}) {
  const rawSearchParams = await searchParams;
  const parsedFilters = adminProductFiltersSchema.parse({
    q: typeof rawSearchParams.q === "string" ? rawSearchParams.q : undefined,
    categoryId:
      typeof rawSearchParams.categoryId === "string"
        ? rawSearchParams.categoryId
        : undefined,
    status: typeof rawSearchParams.status === "string" ? rawSearchParams.status : undefined,
    page: typeof rawSearchParams.page === "string" ? rawSearchParams.page : undefined,
  });
  const filters: ProductFilters = {
    q: parsedFilters.q ?? "",
    categoryId: parsedFilters.categoryId ?? "",
    status: parsedFilters.status,
  };

  const [products, categories] = await Promise.all([
    getAdminProducts(parsedFilters),
    getAdminCategories(),
  ]);
  const hasFilters = Boolean(filters.q || filters.categoryId || filters.status !== "all");

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / DANH MỤC SẢN PHẨM
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Sản phẩm
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Theo dõi giá bán, tồn kho và trạng thái hiển thị trong cửa hàng.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-11 w-fit items-center justify-center gap-2 bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory transition-colors hover:bg-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <PackagePlus aria-hidden="true" className="size-4" />
          THÊM SẢN PHẨM
        </Link>
      </header>

      <div className="mt-6">
        <ProductFilters categories={categories} initialFilters={filters} />
      </div>

      <section className="mt-6" aria-labelledby="products-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              KHO SẢN PHẨM
            </p>
            <h2 id="products-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách sản phẩm
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {products.total.toLocaleString("vi-VN")} sản phẩm
          </p>
        </div>

        {products.items.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <PackagePlus aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">
              {hasFilters ? "Không tìm thấy sản phẩm phù hợp" : "Chưa có sản phẩm"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {hasFilters
                ? "Hãy thử thay đổi từ khóa hoặc bộ lọc để xem thêm kết quả."
                : "Thêm sản phẩm đầu tiên để bắt đầu xây dựng danh mục cửa hàng."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {hasFilters ? (
                <Link
                  href="/admin/products"
                  className="inline-flex min-h-11 items-center justify-center border border-border px-4 text-xs font-semibold tracking-wide transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  XÓA BỘ LỌC
                </Link>
              ) : null}
              <Link
                href="/admin/products/new"
                className="inline-flex min-h-11 items-center justify-center gap-2 bg-forest px-4 text-xs font-semibold tracking-wide text-ivory transition-colors hover:bg-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <PackagePlus aria-hidden="true" className="size-4" />
                THÊM SẢN PHẨM
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-hidden border border-border bg-card md:hidden">
              <ul aria-label="Danh sách sản phẩm" className="divide-y divide-border">
                {products.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </ul>
            </div>

            <div className="hidden overflow-hidden border border-border bg-card md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[58rem] border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Danh sách sản phẩm, tối đa 20 sản phẩm mỗi trang
                  </caption>
                  <thead className="bg-muted/50">
                    <tr className="border-b border-border">
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">SẢN PHẨM</th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">GIÁ BÁN</th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">TỒN KHO</th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">DANH MỤC</th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">TRẠNG THÁI</th>
                      <th scope="col" className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.items.map((product) => (
                      <tr key={product.id} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="flex min-w-56 items-center gap-3">
                            <ProductImage product={product} />
                            <div className="min-w-0">
                              <Link
                                href={`/admin/products/${product.id}`}
                                className="line-clamp-2 font-medium leading-5 underline-offset-4 hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                              >
                                {product.name}
                              </Link>
                              <p className="mt-1 truncate font-mono text-[0.65rem] text-muted-foreground">/{product.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3"><ProductPrice product={product} /></td>
                        <td className="px-4 py-3 font-mono text-xs">
                          {product.stock.toLocaleString("vi-VN")}
                          <span className="ml-1 font-sans text-muted-foreground">sản phẩm</span>
                        </td>
                        <td className="max-w-40 truncate px-4 py-3">{product.categoryName}</td>
                        <td className="px-4 py-3"><ProductStatus isActive={product.isActive} /></td>
                        <td className="px-4 py-3">
                          <AdminProductRowActions
                            productId={product.id}
                            productName={product.name}
                            isActive={product.isActive}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {products.totalPages > 1 ? (
          <Pagination
            filters={filters}
            page={products.page}
            totalPages={products.totalPages}
            total={products.total}
          />
        ) : null}
      </section>
    </div>
  );
}

function Pagination({
  filters,
  page,
  totalPages,
  total,
}: {
  filters: ProductFilters;
  page: number;
  totalPages: number;
  total: number;
}) {
  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.categoryId) params.set("categoryId", filters.categoryId);
    if (filters.status !== "all") params.set("status", filters.status);
    params.set("page", String(targetPage));
    return `/admin/products?${params.toString()}`;
  }

  const firstItem = (page - 1) * 20 + 1;
  const lastItem = Math.min(page * 20, total);

  return (
    <nav
      aria-label="Phân trang sản phẩm"
      className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-mono text-xs text-muted-foreground">
        Hiển thị {firstItem.toLocaleString("vi-VN")}–{lastItem.toLocaleString("vi-VN")} trong {total.toLocaleString("vi-VN")}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link
            href={pageHref(page - 1)}
            rel="prev"
            className="inline-flex min-h-11 items-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Trang trước
          </Link>
        ) : null}
        <span className="min-h-11 content-center px-2 font-mono text-xs text-muted-foreground" aria-current="page">
          Trang {page} / {totalPages}
        </span>
        {page < totalPages ? (
          <Link
            href={pageHref(page + 1)}
            rel="next"
            className="inline-flex min-h-11 items-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Trang sau
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
