"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { CartLineItem } from "@/components/shop/cart-line-item";
import { CartSummary } from "@/components/shop/cart-summary";
import {
  sanitizeIsActive,
  sanitizeStock,
  useCart,
} from "@/hooks/use-cart";
import { computeShippingFee } from "@/server/lib/pricing";
import { formatVND } from "@/lib/format/money";
import type { CartLine, SiteSettings } from "@/types/domain";

type CartViewProps = {
  siteSettings: SiteSettings;
};

type CheckedCartLine = {
  item: CartLine;
  isInvalid: boolean;
  invalidReason?: string;
  needsConfirmation: boolean;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Phân loại một dòng giỏ theo D-030 (§7.2 /cart).
 * Snapshot `stock`/`isActive` sai kiểu/không hợp lệ được coi là thiếu (`undefined`).
 * Thứ tự: invalid (dừng ở lỗi đầu tiên) → needsConfirmation → dòng hợp lệ đầy đủ.
 */
function checkCartLine(item: CartLine): CheckedCartLine {
  if (!UUID_PATTERN.test(item.productId)) {
    return {
      item,
      isInvalid: true,
      invalidReason: "Mã sản phẩm không hợp lệ.",
      needsConfirmation: false,
    };
  }

  if (
    typeof item.slug !== "string" ||
    !item.slug.trim() ||
    item.slug.length > 120 ||
    typeof item.name !== "string" ||
    !item.name.trim() ||
    item.name.length > 120
  ) {
    return {
      item,
      isInvalid: true,
      invalidReason: "Thông tin sản phẩm không đầy đủ.",
      needsConfirmation: false,
    };
  }

  if (
    typeof item.unitPrice !== "number" ||
    !Number.isSafeInteger(item.unitPrice) ||
    item.unitPrice <= 0
  ) {
    return {
      item,
      isInvalid: true,
      invalidReason: "Giá sản phẩm chưa hợp lệ.",
      needsConfirmation: false,
    };
  }

  if (
    typeof item.quantity !== "number" ||
    !Number.isInteger(item.quantity) ||
    item.quantity < 1 ||
    item.quantity > 99
  ) {
    return {
      item,
      isInvalid: true,
      invalidReason: "Số lượng cần nằm trong khoảng 1–99.",
      needsConfirmation: false,
    };
  }

  const stock = sanitizeStock(item.stock);
  const isActive = sanitizeIsActive(item.isActive);

  if (isActive === false) {
    return {
      item,
      isInvalid: true,
      invalidReason: "Sản phẩm đã ẩn, vui lòng xóa khỏi giỏ.",
      needsConfirmation: false,
    };
  }

  if (stock !== undefined) {
    if (stock <= 0) {
      return {
        item,
        isInvalid: true,
        invalidReason: "Sản phẩm đã hết hàng.",
        needsConfirmation: false,
      };
    }

    if (stock < item.quantity) {
      return {
        item,
        isInvalid: true,
        invalidReason: `Chỉ còn ${stock} sản phẩm.`,
        needsConfirmation: false,
      };
    }
  }

  const needsConfirmation = stock === undefined || isActive === undefined;

  return {
    item,
    isInvalid: false,
    needsConfirmation,
  };
}

function CartLoadingSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Đang tải giỏ hàng">
      <span className="sr-only">Đang tải giỏ hàng…</span>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="space-y-6">
          {[0, 1].map((item) => (
            <div key={item} className="flex gap-5 border-b border-border py-5">
              <div className="aspect-square w-24 animate-pulse bg-muted sm:w-28" />
              <div className="flex flex-1 flex-col gap-3 py-1">
                <div className="h-4 w-2/3 animate-pulse bg-muted" />
                <div className="h-3 w-1/3 animate-pulse bg-muted" />
                <div className="mt-auto h-10 w-32 animate-pulse bg-muted" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-72 animate-pulse border border-border bg-card p-7">
          <div className="h-3 w-1/2 bg-muted" />
          <div className="mt-8 space-y-5">
            <div className="h-4 bg-muted" />
            <div className="h-4 bg-muted" />
            <div className="h-12 bg-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartView({ siteSettings }: CartViewProps) {
  const { items, updateQuantity, removeItem, hydrated } = useCart();

  if (!hydrated) {
    return (
      <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20">
        <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
          AIMBOT / GIỎ HÀNG
        </p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight sm:text-5xl">Giỏ hàng</h1>
        <div className="mt-10 sm:mt-14">
          <CartLoadingSkeleton />
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[65vh] w-full max-w-7xl flex-col items-center justify-center px-5 py-16 text-center sm:px-8">
        <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
          AIMBOT / GIỎ HÀNG
        </p>
        <span className="mt-7 inline-flex size-16 items-center justify-center border border-border text-forest">
          <ShoppingBag aria-hidden="true" className="size-7" strokeWidth={1.25} />
        </span>
        <h1 className="mt-6 text-4xl font-medium tracking-tight sm:text-5xl">
          Giỏ hàng đang trống
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Khám phá những món gaming gear được tuyển chọn cho từng chuyển động chính xác.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 bg-primary px-6 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
        >
          Khám phá cửa hàng
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </Link>
      </section>
    );
  }

  const checkedLines = items.map(checkCartLine);
  const validLines = checkedLines.filter((line) => !line.isInvalid);
  const invalidLines = checkedLines.filter((line) => line.isInvalid);
  const validQuantity = validLines.reduce(
    (total, { item }) => total + item.quantity,
    0,
  );
  const subtotalDongHopLe = validLines.reduce(
    (total, { item }) => total + item.unitPrice * item.quantity,
    0,
  );
  const shippingFee = computeShippingFee(subtotalDongHopLe, siteSettings);

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20">
      <div className="border-b border-border pb-7 sm:pb-9">
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center gap-2 text-xs tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
          TIẾP TỤC MUA SẮM
        </Link>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
              AIMBOT / GIỎ HÀNG
            </p>
            <h1 className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">
              Giỏ hàng
            </h1>
          </div>
          <p className="font-mono text-xs tracking-wide text-muted-foreground">
            {validQuantity.toLocaleString("vi-VN")} sản phẩm
            {invalidLines.length > 0 ? ` · ${invalidLines.length} dòng cần xử lý` : ""}
          </p>
        </div>
      </div>

      {invalidLines.length > 0 ? (
        <div
          role="alert"
          className="mt-6 border border-destructive/35 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:px-5"
        >
          Có {invalidLines.length} sản phẩm cần cập nhật hoặc xóa khỏi giỏ trước khi thanh toán.
        </div>
      ) : null}

      <div className="mt-7 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div>
          <ul aria-label="Sản phẩm trong giỏ hàng" className="divide-y divide-border">
            {checkedLines.map(({ item, isInvalid, invalidReason, needsConfirmation }) => (
              <CartLineItem
                key={`${item.productId}:${item.variantId ?? ""}`}
                item={item}
                isInvalid={isInvalid}
                invalidReason={invalidReason}
                needsConfirmation={needsConfirmation}
                onQuantityChange={(quantity) => updateQuantity(item.productId, quantity, item.variantId)}
                onRemove={() => removeItem(item.productId, item.variantId)}
              />
            ))}
          </ul>
          <p className="mt-5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            Giá hiển thị được lưu trên thiết bị và chỉ mang tính tham khảo. Tình trạng còn hàng
            và giá hiện tại sẽ được xác nhận ở bước thanh toán.
          </p>
        </div>

        <CartSummary
          subtotal={subtotalDongHopLe}
          shippingFee={shippingFee}
          freeShippingThreshold={siteSettings.freeShippingThreshold}
          validLineCount={validLines.length}
          invalidLineCount={invalidLines.length}
        />
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Tạm tính giỏ hàng: {formatVND(subtotalDongHopLe)}
      </p>
    </section>
  );
}
