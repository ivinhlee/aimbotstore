import Link from "next/link";
import { ArrowLeft, ArrowRight, PackageSearch } from "lucide-react";
import { formatDate } from "@/lib/format/date";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/format/labels";
import { formatVND } from "@/lib/format/money";
import type { OrderSummary, PaymentStatus } from "@/types/domain";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";

type OrdersListProps = {
  items: OrderSummary[];
  page: number;
  totalPages: number;
  total: number;
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: "border-champagne/50 bg-champagne/10 text-foreground",
  paid: "border-emerald-700/30 bg-emerald-50 text-emerald-800",
  failed: "border-destructive/35 bg-destructive/10 text-destructive",
};

export function OrdersList({ items, page, totalPages, total }: OrdersListProps) {
  if (items.length === 0) {
    return (
      <div className="border-y border-border py-12 text-center sm:py-16">
        <PackageSearch aria-hidden="true" className="mx-auto size-8 text-champagne" strokeWidth={1.5} />
        <h2 className="mt-4 font-display text-2xl font-medium">Bạn chưa có đơn hàng</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Những đơn hàng gắn với tài khoản của bạn sẽ xuất hiện tại đây.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-11 items-center gap-3 bg-primary px-5 text-xs font-semibold tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          KHÁM PHÁ SẢN PHẨM
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">
        {total} đơn hàng · Trang {page} / {totalPages}
      </p>
      <ul className="divide-y divide-border border-y border-border">
        {items.map((order) => (
          <li key={order.id}>
            <article className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:py-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="font-mono text-sm font-medium tracking-wide text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    {order.orderCode}
                  </Link>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <p className="mt-2 font-mono text-sm font-medium text-forest">
                  {formatVND(order.total)}
                  <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
                    · {order.itemCount} sản phẩm
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <OrderStatusBadge status={order.orderStatus} />
                <span
                  className={`inline-flex min-h-8 items-center border px-3 text-xs font-medium tracking-wide ${paymentStatusStyles[order.paymentStatus]}`}
                  aria-label={`Thanh toán: ${PAYMENT_STATUS_LABELS[order.paymentStatus]}`}
                >
                  {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                </span>
                <span className="sr-only">Trạng thái đơn: {ORDER_STATUS_LABELS[order.orderStatus]}</span>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {totalPages > 1 ? (
        <nav aria-label="Phân trang đơn hàng" className="mt-6 flex items-center justify-between gap-4">
          {page > 1 ? (
            <Link
              href={`/account/orders?page=${page - 1}`}
              className="inline-flex min-h-11 items-center gap-2 text-sm text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Trang trước
            </Link>
          ) : (
            <span />
          )}
          <span className="font-mono text-xs text-muted-foreground" aria-current="page">
            {page} / {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={`/account/orders?page=${page + 1}`}
              className="inline-flex min-h-11 items-center gap-2 text-sm text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Trang sau
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
