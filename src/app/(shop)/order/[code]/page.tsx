import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Landmark } from "lucide-react";
import { OrderSummary } from "@/components/shop/order-summary";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { toOrderView } from "@/lib/format/order-view";
import { formatVND } from "@/lib/format/money";
import { orderCodeSchema } from "@/lib/validators/common";
import { getOrderForConfirmation } from "@/server/queries/orders";
import { getSiteSettings } from "@/server/queries/public";
import { notFound } from "next/navigation";

// Trang xác nhận đơn là riêng tư (cookie/token hoặc chủ đơn) — không index.
export const metadata: Metadata = {
  title: "Xác nhận đơn hàng",
  robots: { index: false, follow: false },
};

type OrderPageProps = {
  params: Promise<{ code: string }>;
};

export default async function OrderPage({ params }: OrderPageProps) {
  const { code } = await params;
  const parsedCode = orderCodeSchema.safeParse(code);
  if (!parsedCode.success) notFound();

  const order = await getOrderForConfirmation(parsedCode.data);
  if (!order) {
    const lookupHref = `/track-order?code=${encodeURIComponent(parsedCode.data)}`;
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <p className="font-mono text-[0.65rem] tracking-[0.22em] text-champagne">
          AIMBOT / BẢO MẬT ĐƠN HÀNG
        </p>
        <div className="mt-5 border-y border-border py-8 sm:py-10">
          <h1 className="font-display text-4xl leading-tight font-medium sm:text-5xl">
            Xác minh đơn hàng
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            Vì quyền riêng tư, vui lòng xác minh bằng mã đơn và số điện thoại đặt hàng để xem thông tin.
            Trang này không xác nhận mã đơn có tồn tại hay không.
          </p>
          <Link
            href={lookupHref}
            className="mt-7 inline-flex min-h-11 items-center gap-3 bg-forest px-5 text-sm font-medium text-ivory transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Xác minh bằng số điện thoại
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    );
  }

  const view = toOrderView(order);
  const siteSettings =
    order.paymentMethod === "bank_transfer" ? await getSiteSettings() : null;

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <div className="mb-8 border-b border-border pb-7 sm:mb-10 sm:flex sm:items-end sm:justify-between sm:gap-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.22em] text-champagne">
            AIMBOT / XÁC NHẬN ĐƠN
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Đơn hàng đã được tiếp nhận
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Cảm ơn bạn đã tin chọn aimbot. Hãy lưu lại mã đơn để tiện theo dõi và liên hệ với chúng tôi.
          </p>
        </div>
        <div className="mt-5 sm:mt-0 sm:shrink-0">
          <OrderStatusBadge status={view.orderStatus} />
        </div>
      </div>

      {siteSettings ? (
        <section
          aria-labelledby="bank-transfer-heading"
          className="mb-8 border border-forest/25 bg-forest/[0.045] p-5 sm:mb-10 sm:p-8"
        >
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center border border-forest/20 bg-background text-forest">
              <Landmark aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[0.65rem] tracking-[0.18em] text-forest">
                THANH TOÁN CHUYỂN KHOẢN
              </p>
              <h2 id="bank-transfer-heading" className="mt-1 font-display text-2xl font-medium sm:text-3xl">
                Thông tin tài khoản ngân hàng
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Vui lòng nhập chính xác mã đơn ở phần nội dung chuyển khoản để shop đối soát.
              </p>

              {siteSettings.bankName || siteSettings.bankAccountNumber || siteSettings.bankAccountHolder ? (
                <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-forest/15 pt-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">Ngân hàng</dt>
                    <dd className="mt-1 font-medium">{siteSettings.bankName || "Đang cập nhật"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Số tài khoản</dt>
                    <dd className="mt-1 break-all font-mono text-base font-medium">
                      {siteSettings.bankAccountNumber || "Đang cập nhật"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Chủ tài khoản</dt>
                    <dd className="mt-1 font-medium">{siteSettings.bankAccountHolder || "Đang cập nhật"}</dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-5 border-t border-forest/15 pt-4 text-sm text-muted-foreground">
                  Thông tin ngân hàng hiện chưa được cấu hình. Vui lòng liên hệ shop trước khi chuyển khoản.
                </p>
              )}

              <dl className="mt-5 border-t border-forest/15 pt-4">
                <div>
                  <dt className="text-xs text-muted-foreground">Nội dung chuyển khoản</dt>
                  <dd className="mt-1 font-mono font-semibold tracking-wide text-forest">
                    {view.orderCode}
                  </dd>
                </div>
              </dl>

              {siteSettings.bankQrUrl ? (
                <a
                  href={siteSettings.bankQrUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex min-h-11 items-center border-b border-forest/40 text-sm font-medium text-forest underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Mở mã QR chuyển khoản
                </a>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <OrderSummary order={view} />
      {order.discountAmount > 0 ? (
        <p className="mt-4 border-l-2 border-champagne pl-4 text-sm text-muted-foreground">
          Mã giảm giá <span className="font-mono font-medium text-foreground">{order.voucherCode}</span>
          {order.voucherDiscountPercent ? ` · giảm ${order.voucherDiscountPercent}%` : ""} — đã giảm {formatVND(order.discountAmount)}.
        </p>
      ) : null}
      <p className="mt-6 text-sm leading-7 text-muted-foreground">
        Muốn xem lại đơn sau này? Hãy dùng mã đơn và số điện thoại đặt hàng tại{" "}
        <Link
          href={`/track-order?code=${encodeURIComponent(view.orderCode)}`}
          className="font-medium text-forest underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          trang tra cứu đơn hàng
        </Link>
        .
      </p>
    </section>
  );
}
