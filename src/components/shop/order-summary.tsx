import { formatDateTime } from "@/lib/format/date";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/format/labels";
import { formatVND } from "@/lib/format/money";
import type { OrderView } from "@/lib/format/order-view";
import type { PaymentStatus } from "@/types/domain";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";

type OrderSummaryProps = {
  order: OrderView;
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: "border-champagne/50 bg-champagne/10 text-foreground",
  paid: "border-forest/30 bg-forest/10 text-forest",
  failed: "border-destructive/35 bg-destructive/10 text-destructive",
};

export function OrderSummary({ order }: OrderSummaryProps) {
  const discountPercent =
    order.voucherDiscountPercent != null ? `${order.voucherDiscountPercent}%` : null;
  const discountLabel = order.voucherCode
    ? `Giảm giá (${[order.voucherCode, discountPercent].filter(Boolean).join(" · ")})`
    : discountPercent
      ? `Giảm giá · ${discountPercent}`
      : "Giảm giá";

  return (
    <article className="border border-border bg-card">
      <header className="flex flex-col gap-5 border-b border-border p-5 sm:flex-row sm:items-start sm:justify-between sm:p-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
            MÃ ĐƠN HÀNG
          </p>
          <h2 className="mt-2 break-all font-mono text-lg font-medium tracking-wide sm:text-xl">
            {order.orderCode}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Đặt lúc {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <OrderStatusBadge status={order.orderStatus} />
          <span
            className={`inline-flex min-h-8 items-center border px-3 text-xs font-medium tracking-wide ${paymentStatusStyles[order.paymentStatus]}`}
          >
            {PAYMENT_STATUS_LABELS[order.paymentStatus]}
          </span>
        </div>
      </header>

      <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.3fr_0.7fr]">
        <section aria-labelledby="order-items-heading">
          <h3
            id="order-items-heading"
            className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground"
          >
            SẢN PHẨM ĐÃ ĐẶT
          </h3>
          <ul className="mt-4 divide-y divide-border">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-4 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{item.productName}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {formatVND(item.productPrice)} <span aria-hidden="true">×</span> {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 font-mono text-sm font-medium sm:text-right">
                  {formatVND(item.lineTotal)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="order-details-heading" className="space-y-7">
          <div>
            <h3
              id="order-details-heading"
              className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground"
            >
              THÔNG TIN NHẬN HÀNG
            </h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Người nhận</dt>
                <dd className="mt-0.5 font-medium">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Địa chỉ giao hàng</dt>
                <dd className="mt-0.5 break-words">{order.shippingAddress}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Số điện thoại</dt>
                <dd className="mt-0.5 font-mono">{order.phoneDisplay}</dd>
              </div>
              {order.emailDisplay ? (
                <div>
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="mt-0.5 break-all">{order.emailDisplay}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-xs text-muted-foreground">Phương thức thanh toán</dt>
                <dd className="mt-0.5">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd>
              </div>
              {order.note ? (
                <div>
                  <dt className="text-xs text-muted-foreground">Ghi chú giao hàng</dt>
                  <dd className="mt-0.5 break-words">{order.note}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="border-t border-border pt-5">
            <h3 className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
              TỔNG THANH TOÁN
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Tạm tính</dt>
                <dd className="font-mono">{formatVND(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Vận chuyển</dt>
                <dd className="font-mono">{formatVND(order.shippingFee)}</dd>
              </div>
              {order.discountAmount > 0 ? (
                <div className="flex items-baseline justify-between gap-4 text-forest">
                  <dt>{discountLabel}</dt>
                  <dd className="font-mono">−{formatVND(order.discountAmount)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                <dt className="font-medium">Tổng cộng</dt>
                <dd className="font-mono text-lg font-semibold text-forest">
                  {formatVND(order.total)}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </article>
  );
}
