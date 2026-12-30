import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Mail, MapPin, Phone, StickyNote, User } from "lucide-react";
import { Toaster } from "sonner";
import { OrderStatusActions } from "@/components/admin/order-status-actions";
import { PaymentStatusSelect } from "@/components/admin/payment-status-select";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { formatDateTime } from "@/lib/format/date";
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/format/labels";
import { formatVND } from "@/lib/format/money";
import { getAdminOrderById } from "@/server/queries/admin";
import type { PaymentStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Chi tiết đơn hàng",
  description: "Xem chi tiết và cập nhật trạng thái đơn hàng của aimbot.",
  robots: { index: false, follow: false },
};

type AdminOrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: "border-champagne/50 bg-champagne/10 text-foreground",
  paid: "border-forest/30 bg-forest/10 text-forest",
  failed: "border-destructive/35 bg-destructive/10 text-destructive",
};

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex min-h-8 items-center border px-3 text-xs font-medium tracking-wide ${paymentStatusStyles[status]}`}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}

function OrderDetailLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải chi tiết đơn hàng"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="h-96 animate-pulse border border-border bg-muted/30" />
        <div className="h-72 animate-pulse border border-border bg-muted/30" />
      </div>
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminOrderDetailPage({ params }: AdminOrderDetailPageProps) {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<OrderDetailLoading />}>
        <AdminOrderDetailContent params={params} />
      </Suspense>
    </>
  );
}

async function AdminOrderDetailContent({ params }: AdminOrderDetailPageProps) {
  const { id } = await params;
  const order = await getAdminOrderById(id);

  if (!order) notFound();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <Link
        href="/admin/orders"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Quay lại danh sách đơn
      </Link>

      <header className="mt-5 flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div className="min-w-0">
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / CHI TIẾT ĐƠN HÀNG
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Chi tiết đơn hàng
          </h1>
          <p className="mt-2 break-all font-mono text-sm font-medium tracking-wide text-foreground sm:text-base">
            {order.orderCode}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Đặt lúc{" "}
            <span className="font-mono text-foreground">{formatDateTime(order.createdAt)}</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Cập nhật gần nhất{" "}
            <span className="font-mono text-foreground">{formatDateTime(order.updatedAt)}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <OrderStatusBadge status={order.orderStatus} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </header>

      <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-start">
        <div className="min-w-0 space-y-7">
          <section aria-labelledby="order-items-heading" className="border border-border bg-card">
            <div className="border-b border-border px-4 py-4 sm:px-5">
              <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
                SẢN PHẨM TRONG ĐƠN
              </p>
              <h2 id="order-items-heading" className="mt-1 text-xl font-medium sm:text-2xl">
                Sản phẩm đã đặt
              </h2>
            </div>

            {order.items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-5">
                Đơn hàng không có sản phẩm nào.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="font-medium leading-5 text-foreground">{item.productName}</p>
                      {item.variantLabel ? (
                        <p className="mt-1 inline-flex border border-champagne/40 bg-champagne/10 px-2 py-1 text-xs font-medium text-foreground">
                          {item.variantLabel}
                        </p>
                      ) : null}
                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        {formatVND(item.productPrice)} <span aria-hidden="true">×</span>{" "}
                        {item.quantity}
                      </p>
                      <p className="mt-1 break-all font-mono text-[0.65rem] text-muted-foreground/80">
                        Mã SP: {item.productId}
                      </p>
                    </div>
                    <div className="shrink-0 sm:text-right">
                      <p className="font-mono text-sm font-medium">{formatVND(item.lineTotal)}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Số lượng {item.quantity}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-border bg-muted/20 px-4 py-4 sm:px-5">
              <dl className="ml-auto max-w-sm space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Tạm tính</dt>
                  <dd className="font-mono">{formatVND(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Phí vận chuyển</dt>
                  <dd className="font-mono">{formatVND(order.shippingFee)}</dd>
                </div>
                {order.comboDiscountAmount > 0 ? (
                  <div className="flex items-baseline justify-between gap-4 text-forest">
                    <dt>Giảm combo{order.comboGroupName ? ` (${order.comboGroupName})` : ""}</dt>
                    <dd className="font-mono">−{formatVND(order.comboDiscountAmount)}</dd>
                  </div>
                ) : null}
                {order.discountAmount > 0 ? (
                  <div className="flex items-baseline justify-between gap-4 text-forest">
                    <dt>
                      Giảm giá
                      {order.voucherCode ? ` (${order.voucherCode})` : ""}
                      {order.voucherDiscountPercent != null
                        ? ` · ${order.voucherDiscountPercent}%`
                        : ""}
                    </dt>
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

          <section
            aria-labelledby="order-customer-heading"
            className="border border-border bg-card p-4 sm:p-5"
          >
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              THÔNG TIN KHÁCH HÀNG
            </p>
            <h2 id="order-customer-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Khách hàng &amp; giao hàng
            </h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <User aria-hidden="true" className="size-3.5" />
                  Họ tên người nhận
                </dt>
                <dd className="mt-1 break-words font-medium">{order.customerName}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone aria-hidden="true" className="size-3.5" />
                  Số điện thoại
                </dt>
                <dd className="mt-1 font-mono">{order.phone}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Mail aria-hidden="true" className="size-3.5" />
                  Email
                </dt>
                <dd className="mt-1 break-all">
                  {order.email ?? (
                    <span className="text-muted-foreground">Không cung cấp</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phương thức thanh toán</dt>
                <dd className="mt-1">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  Địa chỉ giao hàng
                </dt>
                <dd className="mt-1 break-words">{order.shippingAddress}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <StickyNote aria-hidden="true" className="size-3.5" />
                  Ghi chú của khách
                </dt>
                <dd className="mt-1 break-words">
                  {order.note ? (
                    order.note
                  ) : (
                    <span className="text-muted-foreground">Không có ghi chú.</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="min-w-0 space-y-7" aria-label="Xử lý đơn hàng">
          <section
            aria-labelledby="order-actions-heading"
            className="border border-border bg-card p-4 sm:p-5"
          >
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-forest">
              XỬ LÝ ĐƠN HÀNG
            </p>
            <h2 id="order-actions-heading" className="mt-1 text-xl font-medium">
              Trạng thái đơn hàng
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">Hiện tại:</span>
              <OrderStatusBadge status={order.orderStatus} />
            </div>
            <div className="mt-4">
              <OrderStatusActions
                key={order.orderStatus}
                orderId={order.id}
                currentStatus={order.orderStatus}
              />
            </div>
          </section>

          <section
            aria-labelledby="payment-actions-heading"
            className="border border-border bg-card p-4 sm:p-5"
          >
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-forest">THANH TOÁN</p>
            <h2 id="payment-actions-heading" className="mt-1 text-xl font-medium">
              Trạng thái thanh toán
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">Hiện tại:</span>
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <div className="mt-4">
              <PaymentStatusSelect
                key={order.paymentStatus}
                orderId={order.id}
                currentPaymentStatus={order.paymentStatus}
                paymentMethod={order.paymentMethod}
              />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
