import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { CategoryManager } from "@/components/admin/category-manager";
import { getAdminCategories } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Danh mục",
  description: "Quản lý danh mục sản phẩm của aimbot.",
  robots: { index: false, follow: false },
};

function CategoriesLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh mục"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-72 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<CategoriesLoading />}>
        <AdminCategoriesContent />
      </Suspense>
    </>
  );
}

async function AdminCategoriesContent() {
  const categories = await getAdminCategories();

  return <CategoryManager categories={categories} />;
}
