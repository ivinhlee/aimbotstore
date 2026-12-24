import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Inbox } from "lucide-react";
import { OrderFilters, type OrderFiltersState } from "@/components/admin/order-filters";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { formatDateTime } from "@/lib/format/date";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/format/labels";
import { formatVND } from "@/lib/format/money";
import {
  adminOrderFiltersSchema,
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
} from "@/lib/validators/order";
import type { z } from "zod";
import { getAdminOrders } from "@/server/queries/admin";
import type { PaymentStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Đơn hàng",
  description: "Quản lý và xử lý đơn hàng của aimbot.",
  robots: { index: false, follow: false },
};

type AdminOrderSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

type AdminOrderQuery = z.infer<typeof adminOrderFiltersSchema>;

type ParsedOrderQuery = {
  filters: OrderFiltersState;
  query: AdminOrderQuery;
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: "border-champagne/50 bg-champagne/10 text-foreground",
  paid: "border-forest/30 bg-forest/10 text-forest",
  failed: "border-destructive/35 bg-destructive/10 text-destructive",
};

function firstString(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function parseOrderQuery(
  raw: Record<string, string | string[] | undefined>,
): ParsedOrderQuery {
  const rawQ = firstString(raw.q)?.trim().slice(0, 100) ?? "";
  const rawStatus = orderStatusSchema.safeParse(firstString(raw.status));
  const rawPaymentStatus = paymentStatusSchema.safeParse(firstString(raw.paymentStatus));
  const rawPaymentMethod = paymentMethodSchema.safeParse(firstString(raw.paymentMethod));
  const rawPage = firstString(raw.page);
  const pageNumber = rawPage && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(pageNumber) && pageNumber >= 1 ? pageNumber : 1;

  const candidate = {
    ...(rawQ ? { q: rawQ } : {}),
    ...(rawStatus.success ? { status: rawStatus.data } : {}),
    ...(rawPaymentStatus.success ? { paymentStatus: rawPaymentStatus.data } : {}),
    ...(rawPaymentMethod.success ? { paymentMethod: rawPaymentMethod.data } : {}),
    page,
  };
  const parsed = adminOrderFiltersSchema.safeParse(candidate);
  const query: AdminOrderQuery = parsed.success ? parsed.data : { page: 1 };

  return {
    query,
    filters: {
      q: query.q ?? "",
      status: query.status ?? "",
      paymentStatus: query.paymentStatus ?? "",
      paymentMethod: query.paymentMethod ?? "",
    },
  };
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex min-h-7 items-center border px-2.5 text-xs ${paymentStatusStyles[status]}`}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}

function OrdersLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh sách đơn hàng"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-24 animate-pulse border-y border-border bg-muted/30" />
      <div className="mt-5 h-72 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: AdminOrderSearchParams;
}) {
  return (
    <Suspense fallback={<OrdersLoading />}>
      <AdminOrdersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: AdminOrderSearchParams;
}) {
  const rawSearchParams = await searchParams;
  const { filters, query } = parseOrderQuery(rawSearchParams);
  const orders = await getAdminOrders(query);
  const hasFilters = Boolean(
    filters.q || filters.status || filters.paymentStatus || filters.paymentMethod,
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / VẬN HÀNH ĐƠN HÀNG
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Đơn hàng
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Theo dõi đơn mới, xác nhận và cập nhật tiến trình giao hàng cho khách.
          </p>
        </div>
      </header>

      <div className="mt-6">
        <OrderFilters initialFilters={filters} />
      </div>

      <section className="mt-6" aria-labelledby="orders-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              SỔ ĐƠN HÀNG
            </p>
            <h2 id="orders-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách đơn hàng
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {orders.total.toLocaleString("vi-VN")} đơn hàng
          </p>
        </div>

        {orders.items.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <Inbox aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">
              {hasFilters ? "Không tìm thấy đơn hàng phù hợp" : "Chưa có đơn hàng"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {hasFilters
                ? "Hãy thử thay đổi từ khóa hoặc bộ lọc để xem thêm kết quả."
                : "Đơn hàng mới sẽ xuất hiện tại đây khi khách hoàn tất đặt hàng."}
            </p>
            {hasFilters ? (
              <Link
                href="/admin/orders"
                className="mt-5 inline-flex min-h-11 items-center justify-center border border-border px-4 text-xs font-semibold tracking-wide transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                XÓA BỘ LỌC
              </Link>
            ) : null}
          </div>
        ) : (
          <>
            <div className="overflow-hidden border border-border bg-card md:hidden">
              <ul aria-label="Danh sách đơn hàng" className="divide-y divide-border">
                {orders.items.map((order) => (
                  <li key={order.id} className="min-w-0 px-4 py-4">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="break-all font-mono text-sm font-medium tracking-wide text-foreground underline-offset-4 hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          {order.orderCode}
                        </Link>
                        <p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.orderStatus} />
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                      <div className="min-w-0">
                        <dt className="text-[0.62rem] tracking-wide text-muted-foreground">KHÁCH HÀNG</dt>
                        <dd className="mt-1 truncate font-medium text-foreground">{order.customerName}</dd>
                        <dd className="mt-0.5 font-mono text-[0.68rem] text-muted-foreground">{order.phone}</dd>
                      </div>
                      <div>
                        <dt className="text-[0.62rem] tracking-wide text-muted-foreground">TỔNG CỘNG</dt>
                        <dd className="mt-1 font-mono text-sm font-medium">{formatVND(order.total)}</dd>
                      </div>
                      <div>
                        <dt className="text-[0.62rem] tracking-wide text-muted-foreground">THANH TOÁN</dt>
                        <dd className="mt-1.5"><PaymentStatusBadge status={order.paymentStatus} /></dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[0.62rem] tracking-wide text-muted-foreground">PHƯƠNG THỨC</dt>
                        <dd className="mt-1 text-sm leading-5">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd>
                      </div>
                    </dl>
                    <div className="mt-4 border-t border-border/70 pt-3">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex min-h-10 w-full items-center justify-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        XEM CHI TIẾT ĐƠN
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden overflow-hidden border border-border bg-card md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[66rem] border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Danh sách đơn hàng, tối đa 20 đơn hàng mỗi trang
                  </caption>
                  <thead className="bg-muted/50">
                    <tr className="border-b border-border">
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">
                        MÃ ĐƠN / NGÀY
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">
                        KHÁCH HÀNG
                      </th>
                      <th scope="col" className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground">
                        TỔNG CỘNG
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">
                        TRẠNG THÁI ĐƠN
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">
                        THANH TOÁN
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">
                        PHƯƠNG THỨC
                      </th>
                      <th scope="col" className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-muted-foreground">
                        <span className="sr-only">Xem chi tiết</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.items.map((order) => (
                      <tr key={order.id} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                        <td className="px-4 py-3">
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
                        <td className="px-4 py-3">
                          <p className="max-w-48 truncate font-medium">{order.customerName}</p>
                          <p className="mt-0.5 font-mono text-[0.68rem] text-muted-foreground">{order.phone}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-medium">
                          {formatVND(order.total)}
                        </td>
                        <td className="px-4 py-3">
                          <OrderStatusBadge status={order.orderStatus} />
                        </td>
                        <td className="px-4 py-3">
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="max-w-52 px-4 py-3 text-xs leading-5">
                          {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            aria-label={`Xem chi tiết đơn hàng ${order.orderCode} — ${ORDER_STATUS_LABELS[order.orderStatus]}`}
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
          </>
        )}

        {orders.totalPages > 1 ? (
          <Pagination
            filters={filters}
            page={orders.page}
            pageSize={orders.pageSize}
            totalPages={orders.totalPages}
            total={orders.total}
          />
        ) : null}
      </section>
    </div>
  );
}

function Pagination({
  filters,
  page,
  pageSize,
  totalPages,
  total,
}: {
  filters: OrderFiltersState;
  page: number;
  pageSize: number;
  totalPages: number;
  total: number;
}) {
  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.status) params.set("status", filters.status);
    if (filters.paymentStatus) params.set("paymentStatus", filters.paymentStatus);
    if (filters.paymentMethod) params.set("paymentMethod", filters.paymentMethod);
    params.set("page", String(targetPage));
    return `/admin/orders?${params.toString()}`;
  }

  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label="Phân trang đơn hàng"
      className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-mono text-xs text-muted-foreground">
        Hiển thị {firstItem.toLocaleString("vi-VN")}–{lastItem.toLocaleString("vi-VN")} trong {total.toLocaleString("vi-VN")}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link
            href={pageHref(page - 1)}
            rel="prev"
            className="inline-flex min-h-11 items-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Trang trước
          </Link>
        ) : null}
        <span className="min-h-11 content-center px-2 font-mono text-xs text-muted-foreground" aria-current="page">
          Trang {page} / {totalPages}
        </span>
        {page < totalPages ? (
          <Link
            href={pageHref(page + 1)}
            rel="next"
            className="inline-flex min-h-11 items-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Trang sau
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
