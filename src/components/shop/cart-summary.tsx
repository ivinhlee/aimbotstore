import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { formatVND } from "@/lib/format/money";

type CartSummaryProps = {
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  validLineCount: number;
  invalidLineCount: number;
};

const CHECKOUT_BLOCKED_REASON_ID = "cart-checkout-blocked-reason";

export function CartSummary({
  subtotal,
  shippingFee,
  freeShippingThreshold,
  validLineCount,
  invalidLineCount,
}: CartSummaryProps) {
  const isCartEmpty = validLineCount === 0 && invalidLineCount === 0;
  const hasNoValidLines = validLineCount === 0;
  const hasInvalidLines = invalidLineCount > 0;
  const canCheckout = !isCartEmpty && !hasNoValidLines && !hasInvalidLines;
  const total = subtotal + shippingFee;
  const blockedReason = hasInvalidLines
    ? `Có ${invalidLineCount} sản phẩm cần cập nhật hoặc xóa khỏi giỏ trước khi thanh toán.`
    : hasNoValidLines
      ? "Giỏ hàng chưa có sản phẩm hợp lệ để thanh toán."
      : null;

  return (
    <aside className="border border-border bg-card p-5 sm:p-7" aria-labelledby="cart-summary-heading">
      <h2
        id="cart-summary-heading"
        className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground"
      >
        TÓM TẮT ĐƠN HÀNG
      </h2>

      <dl className="mt-6 space-y-4 text-sm">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">Tạm tính</dt>
          <dd className="font-mono tabular-nums">{formatVND(subtotal)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">Phí vận chuyển dự kiến</dt>
          <dd className="font-mono tabular-nums">{formatVND(shippingFee)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
          <dt className="font-medium">Tổng dự kiến</dt>
          <dd className="font-mono text-lg font-semibold tabular-nums text-forest">
            {formatVND(total)}
          </dd>
        </div>
      </dl>

      {freeShippingThreshold > 0 ? (
        <p className="mt-5 border-l-2 border-champagne pl-3 text-xs leading-relaxed text-muted-foreground">
          {subtotal >= freeShippingThreshold
            ? "Đơn hàng đạt ngưỡng miễn phí vận chuyển."
            : `Mua thêm ${formatVND(freeShippingThreshold - subtotal)} để được miễn phí vận chuyển.`}
          {invalidLineCount > 0 ? " Ngưỡng được tính trên các sản phẩm hợp lệ." : ""}
        </p>
      ) : (
        <p className="mt-5 border-l-2 border-champagne pl-3 text-xs leading-relaxed text-muted-foreground">
          Cửa hàng hiện không áp dụng miễn phí vận chuyển; phí vận chuyển cố định được cộng vào tổng dự kiến.
        </p>
      )}

      {blockedReason ? (
        <p
          id={CHECKOUT_BLOCKED_REASON_ID}
          role="status"
          className="mt-4 text-xs leading-relaxed text-destructive"
        >
          {blockedReason}
        </p>
      ) : null}

      {canCheckout ? (
        <Link
          href="/checkout"
          className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-5 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
        >
          Tiến hành thanh toán
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </Link>
      ) : (
        <button
          type="button"
          disabled
          aria-describedby={blockedReason ? CHECKOUT_BLOCKED_REASON_ID : undefined}
          className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-5 text-sm font-medium tracking-wide text-primary-foreground opacity-45"
        >
          Tiến hành thanh toán
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </button>
      )}

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest" strokeWidth={1.5} />
        Giá, tồn kho và phí vận chuyển sẽ được xác nhận lại ở bước thanh toán.
      </p>
    </aside>
  );
}
