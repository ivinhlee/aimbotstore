import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { StatsCards } from "@/components/admin/stats-cards";
import { formatDateTime } from "@/lib/format/date";
import { formatVND } from "@/lib/format/money";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/format/labels";
import { getDashboardStats, getRecentOrders } from "@/server/queries/admin";
import type { OrderStatus, PaymentStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

const orderStatusStyles: Record<OrderStatus, string> = {
  pending: "border-champagne/50 bg-champagne/10 text-foreground",
  confirmed: "border-forest/30 bg-forest/10 text-forest",
  shipping: "border-border bg-muted text-foreground",
  delivered: "border-forest/30 bg-forest text-ivory",
  cancelled: "border-destructive/30 bg-destructive/10 text-destructive",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: "text-muted-foreground",
  paid: "text-forest",
  failed: "text-destructive",
};

export default async function AdminDashboardPage() {
  const [stats, orders] = await Promise.all([
    getDashboardStats(),
    getRecentOrders(8),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / TỔNG QUAN
          </p>
          <h1 className="mt-3 text-4xl leading-tight font-medium sm:text-5xl">
            Dashboard
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Theo dõi nhịp vận hành và những đơn hàng mới nhất của cửa hàng.
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="inline-flex min-h-11 w-fit items-center gap-2 border border-border px-4 text-xs font-semibold tracking-[0.1em] transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          QUẢN LÝ ĐƠN HÀNG
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      <div className="pt-6 sm:pt-8">
        <StatsCards stats={stats} />
      </div>

      <section className="mt-10 sm:mt-12" aria-labelledby="recent-orders-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              CẬP NHẬT MỚI
            </p>
            <h2 id="recent-orders-heading" className="mt-1 text-2xl font-medium sm:text-3xl">
              Đơn hàng gần đây
            </h2>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold tracking-[0.08em] text-forest transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            TẤT CẢ ĐƠN HÀNG
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <p className="font-display text-2xl font-medium">Chưa có đơn hàng</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Đơn hàng mới sẽ xuất hiện tại đây khi khách hoàn tất đặt hàng.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
                <caption className="sr-only">Danh sách tối đa tám đơn hàng mới nhất</caption>
                <thead className="bg-muted/50">
                  <tr className="border-b border-border">
                    <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-[0.08em] text-muted-foreground sm:px-5">
                      MÃ ĐƠN / THỜI GIAN
                    </th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-[0.08em] text-muted-foreground">
                      SẢN PHẨM
                    </th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-[0.08em] text-muted-foreground">
                      TRẠNG THÁI
                    </th>
                    <th scope="col" className="px-4 py-3 text-right text-xs font-semibold tracking-[0.08em] text-muted-foreground">
                      TỔNG CỘNG
                    </th>
                    <th scope="col" className="px-4 py-3"><span className="sr-only">Xem chi tiết</span></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-border last:border-b-0">
                      <td className="px-4 py-4 sm:px-5">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-mono text-xs font-medium tracking-wide text-foreground underline-offset-4 hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          {order.orderCode}
                        </Link>
                        <p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium">{order.itemCount.toLocaleString("vi-VN")} sản phẩm</p>
                        <p className={`mt-1 text-xs ${paymentStatusStyles[order.paymentStatus]}`}>
                          {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex min-h-7 items-center border px-2.5 text-xs ${orderStatusStyles[order.orderStatus]}`}>
                          {ORDER_STATUS_LABELS[order.orderStatus]}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-xs font-medium">
                        {formatVND(order.total)}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          aria-label={`Xem đơn hàng ${order.orderCode}`}
                          className="inline-flex size-10 items-center justify-center text-muted-foreground transition-colors hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <ArrowUpRight aria-hidden="true" className="size-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
