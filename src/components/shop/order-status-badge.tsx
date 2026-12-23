import {
  ORDER_STATUS_LABELS,
} from "@/lib/format/labels";
import type { OrderStatus } from "@/types/domain";

type OrderStatusBadgeProps = {
  status: OrderStatus;
};

const statusStyles: Record<OrderStatus, string> = {
  pending: "border-champagne/50 bg-champagne/10 text-foreground",
  confirmed: "border-forest/30 bg-forest/10 text-forest",
  shipping: "border-forest/30 bg-transparent text-forest",
  delivered: "border-forest bg-forest text-ivory",
  cancelled: "border-destructive/35 bg-destructive/10 text-destructive",
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={`inline-flex min-h-8 items-center border px-3 text-xs font-medium tracking-wide ${statusStyles[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
