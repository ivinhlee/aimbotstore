import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OrderSummary } from "@/components/shop/order-summary";
import { toOrderView } from "@/lib/format/order-view";
import { getMyOrderById } from "@/server/queries/account";
import { notFound } from "next/navigation";

type AccountOrderPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AccountOrderPage({ params }: AccountOrderPageProps) {
  const { id } = await params;
  const order = await getMyOrderById(id);

  if (!order) notFound();

  return (
    <section aria-labelledby="account-order-heading">
      <Link
        href="/account/orders"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Quay lại đơn hàng
      </Link>
      <div className="mb-6 mt-5 border-b border-border pb-4">
        <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
          CHI TIẾT GIAO DỊCH
        </p>
        <h2 id="account-order-heading" className="mt-2 font-display text-3xl font-medium">
          Thông tin đơn hàng
        </h2>
      </div>
      <OrderSummary order={toOrderView(order)} />
    </section>
  );
}
