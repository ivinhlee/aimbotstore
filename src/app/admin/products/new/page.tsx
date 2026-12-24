import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Toaster } from "sonner";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminBrands, getAdminCategories } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Thêm sản phẩm",
  description: "Tạo sản phẩm mới cho cửa hàng aimbot.",
  robots: { index: false, follow: false },
};

function NewProductLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải biểu mẫu thêm sản phẩm"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-8 h-96 animate-pulse border border-border bg-muted/30" />
      <div className="mt-6 h-64 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminNewProductPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<NewProductLoading />}>
        <AdminNewProductContent />
      </Suspense>
    </>
  );
}

async function AdminNewProductContent() {
  const [categories, brands] = await Promise.all([
    getAdminCategories(),
    getAdminBrands(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <nav aria-label="Đường dẫn trang">
        <Link
          href="/admin/products"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Quay lại danh sách sản phẩm
        </Link>
      </nav>

      <header className="mt-5 border-b border-border pb-7 sm:pb-8">
        <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
          AIMBOT / QUẢN TRỊ SẢN PHẨM
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
          Thêm sản phẩm
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Nhập thông tin sản phẩm, giá bán, thông số kỹ thuật và thư viện ảnh. Tên sản phẩm,
          slug, danh mục, giá gốc và tồn kho là bắt buộc.
        </p>
      </header>

      <div className="mt-8">
        <ProductForm mode="create" categories={categories} brands={brands} />
      </div>
    </div>
  );
}
