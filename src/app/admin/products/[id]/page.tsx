import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Toaster } from "sonner";
import { ProductForm } from "@/components/admin/product-form";
import {
  getAdminBrands,
  getAdminCategories,
  getAdminProductById,
} from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Chỉnh sửa sản phẩm",
  description: "Cập nhật thông tin sản phẩm của cửa hàng aimbot.",
  robots: { index: false, follow: false },
};

type AdminEditProductPageProps = {
  params: Promise<{ id: string }>;
};

function EditProductLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải biểu mẫu chỉnh sửa sản phẩm"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-8 h-96 animate-pulse border border-border bg-muted/30" />
      <div className="mt-6 h-64 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminEditProductPage({ params }: AdminEditProductPageProps) {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<EditProductLoading />}>
        <AdminEditProductContent params={params} />
      </Suspense>
    </>
  );
}

async function AdminEditProductContent({ params }: AdminEditProductPageProps) {
  const { id } = await params;
  const product = await getAdminProductById(id);

  if (!product) notFound();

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
          Chỉnh sửa sản phẩm
        </h1>
        <p className="mt-2 break-words text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{product.name}</span>
          <span aria-hidden="true" className="mx-2">
            ·
          </span>
          <span className="font-mono text-xs">/{product.slug}</span>
        </p>
      </header>

      <div className="mt-8">
        <ProductForm
          key={product.id}
          mode="edit"
          product={product}
          categories={categories}
          brands={brands}
        />
      </div>
    </div>
  );
}
