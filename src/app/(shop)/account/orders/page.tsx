import { OrdersList } from "@/components/account/orders-list";
import { pageSchema } from "@/lib/validators/common";
import { getMyOrders } from "@/server/queries/account";

type OrdersPageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

export default async function AccountOrdersPage({ searchParams }: OrdersPageProps) {
  const params = await searchParams;
  const parsedPage = pageSchema.safeParse(params.page);
  const page = parsedPage.success ? parsedPage.data : 1;
  const result = await getMyOrders(page);

  return (
    <section aria-labelledby="orders-heading">
      <div className="mb-6 border-b border-border pb-4">
        <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
          LỊCH SỬ GIAO DỊCH
        </p>
        <h2 id="orders-heading" className="mt-2 font-display text-3xl font-medium">
          Đơn hàng của tôi
        </h2>
      </div>
      <OrdersList
        items={result.items}
        page={result.page}
        totalPages={result.totalPages}
        total={result.total}
      />
    </section>
  );
}
