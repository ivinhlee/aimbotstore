import { formatVND } from "@/lib/format/money";
import type { OrderItemSnapshot } from "@/types/domain";

export function OrderItemsList({ items }: { items: OrderItemSnapshot[] }) {
  return (
    <ul className="mt-4 divide-y divide-border">
      {items.map((item) => (
        <li key={item.id} className="flex flex-col gap-2 py-4 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <p className="break-words font-medium text-foreground">{item.productName}</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {formatVND(item.productPrice)} <span aria-hidden="true">×</span> {item.quantity}
            </p>
            {item.variantLabel ? <p className="mt-1 break-words text-xs text-muted-foreground">{item.variantLabel}</p> : null}
          </div>
          <p className="shrink-0 font-mono text-sm font-medium sm:text-right">{formatVND(item.lineTotal)}</p>
        </li>
      ))}
    </ul>
  );
}
