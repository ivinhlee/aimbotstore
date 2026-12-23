import {
  Activity,
  Banknote,
  CheckCheck,
  ClipboardList,
  PackageCheck,
  Truck,
} from "lucide-react";
import type { DashboardStats } from "@/types/domain";
import { formatVND } from "@/lib/format/money";

type StatCard = {
  label: string;
  value: string;
  detail: string;
  icon: typeof ClipboardList;
  accent?: boolean;
};

export function StatsCards({ stats }: { stats: DashboardStats }) {
  const cards: StatCard[] = [
    {
      label: "Tổng đơn hàng",
      value: stats.totalOrders.toLocaleString("vi-VN"),
      detail: "Tất cả đơn đã ghi nhận",
      icon: ClipboardList,
    },
    {
      label: "Chờ xác nhận",
      value: stats.pendingOrders.toLocaleString("vi-VN"),
      detail: "Đơn cần được xử lý",
      icon: Activity,
    },
    {
      label: "Đang giao",
      value: stats.shippingOrders.toLocaleString("vi-VN"),
      detail: "Đơn đang trên đường",
      icon: Truck,
    },
    {
      label: "Đã giao",
      value: stats.deliveredOrders.toLocaleString("vi-VN"),
      detail: "Đơn giao thành công",
      icon: CheckCheck,
    },
    {
      label: "Doanh thu",
      value: formatVND(stats.revenue),
      detail: "Không tính đơn đã hủy",
      icon: Banknote,
      accent: true,
    },
    {
      label: "Sản phẩm hoạt động",
      value: stats.activeProducts.toLocaleString("vi-VN"),
      detail: `${stats.totalProducts.toLocaleString("vi-VN")} sản phẩm trong danh mục`,
      icon: PackageCheck,
    },
  ];

  return (
    <section aria-label="Thống kê cửa hàng">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, detail, icon: Icon, accent }) => (
          <article
            key={label}
            className="min-w-0 border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground">
                {label}
              </p>
              <Icon
                aria-hidden="true"
                className={`mt-0.5 size-4 shrink-0 ${accent ? "text-champagne" : "text-forest"}`}
                strokeWidth={1.6}
              />
            </div>
            <p
              className={`mt-5 break-words font-mono text-2xl leading-tight tracking-tight sm:text-[1.7rem] ${accent ? "text-forest" : "text-foreground"}`}
            >
              {value}
            </p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
