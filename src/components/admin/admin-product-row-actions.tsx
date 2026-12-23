"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Eye, EyeOff, LoaderCircle, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteProduct, setProductActive } from "@/server/actions/admin-products";

type AdminProductRowActionsProps = {
  productId: string;
  productName: string;
  isActive: boolean;
};

export function AdminProductRowActions({
  productId,
  productName,
  isActive,
}: AdminProductRowActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggleActive() {
    startTransition(async () => {
      const result = await setProductActive(productId, !isActive);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(isActive ? "Đã ẩn sản phẩm." : "Đã hiển thị sản phẩm.");
      router.refresh();
    });
  }

  function removeProduct() {
    if (
      !window.confirm(
        `Xóa vĩnh viễn “${productName}”? Thao tác này không thể hoàn tác. Sản phẩm đã có đơn hàng chỉ có thể ẩn.`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteProduct(productId);
      if (!result.ok) {
        toast.error(
          result.code === "PRODUCT_IN_USE"
            ? "Sản phẩm đã phát sinh đơn hàng, chỉ có thể ẩn."
            : result.error,
        );
        return;
      }

      toast.success("Đã xóa sản phẩm.");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Link
        href={`/admin/products/${productId}`}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Pencil aria-hidden="true" className="size-3.5" />
        Sửa
      </Link>
      <button
        type="button"
        onClick={toggleActive}
        disabled={pending}
        aria-label={`${isActive ? "Ẩn" : "Hiện"} ${productName}`}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? (
          <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
        ) : isActive ? (
          <EyeOff aria-hidden="true" className="size-3.5" />
        ) : (
          <Eye aria-hidden="true" className="size-3.5" />
        )}
        {isActive ? "Ẩn" : "Hiện"}
      </button>
      <button
        type="button"
        onClick={removeProduct}
        disabled={pending}
        aria-label={`Xóa ${productName}`}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 border border-destructive/30 px-2.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive disabled:cursor-wait disabled:opacity-60"
      >
        <Trash2 aria-hidden="true" className="size-3.5" />
        Xóa
      </button>
    </div>
  );
}
