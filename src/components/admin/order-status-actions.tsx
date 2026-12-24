"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, LoaderCircle, PackageCheck, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_LABELS } from "@/lib/format/labels";
import { updateOrderStatus } from "@/server/actions/admin-orders";
import { getNextStatuses } from "@/server/lib/order-status";
import type { OrderStatus } from "@/types/domain";

type OrderStatusActionsProps = {
  orderId: string;
  currentStatus: OrderStatus;
};

const ACTION_LABELS: Record<OrderStatus, string> = {
  pending: "Đưa về chờ xác nhận",
  confirmed: "Xác nhận đơn",
  shipping: "Bắt đầu giao hàng",
  delivered: "Đánh dấu đã giao",
  cancelled: "Hủy đơn",
};

function ActionIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case "confirmed":
      return <Check aria-hidden="true" className="size-4" />;
    case "shipping":
      return <Truck aria-hidden="true" className="size-4" />;
    case "delivered":
      return <PackageCheck aria-hidden="true" className="size-4" />;
    case "cancelled":
      return <XCircle aria-hidden="true" className="size-4" />;
    default:
      return null;
  }
}

export function OrderStatusActions({ orderId, currentStatus }: OrderStatusActionsProps) {
  const router = useRouter();
  const [pendingTarget, setPendingTarget] = useState<OrderStatus | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const nextStatuses = getNextStatuses(currentStatus);

  function handleAction(target: OrderStatus) {
    if (pending) return;

    if (target === "cancelled") {
      const confirmed = window.confirm(
        "Hủy đơn hàng này? Toàn bộ tồn kho của sản phẩm trong đơn sẽ được hoàn lại và thao tác này không thể hoàn tác.",
      );
      if (!confirmed) return;
    }

    setErrorMessage(null);
    setPendingTarget(target);
    startTransition(async () => {
      try {
        const result = await updateOrderStatus({ orderId, status: target });
        if (!result.ok) {
          const message =
            result.code === "INVALID_TRANSITION"
              ? `${result.error} Hãy tải lại trang để xem trạng thái mới nhất của đơn.`
              : result.error;
          setErrorMessage(message);
          toast.error(result.error);
          return;
        }

        toast.success(
          `Đã chuyển đơn sang “${ORDER_STATUS_LABELS[result.data.orderStatus]}”.`,
        );
        router.refresh();
      } catch {
        const message = "Không thể cập nhật trạng thái đơn hàng. Vui lòng thử lại.";
        setErrorMessage(message);
        toast.error(message);
      } finally {
        setPendingTarget(null);
      }
    });
  }

  if (nextStatuses.length === 0) {
    return (
      <p className="text-sm leading-6 text-muted-foreground">
        Đơn hàng đang ở trạng thái cuối “{ORDER_STATUS_LABELS[currentStatus]}”, không thể chuyển
        tiếp.
      </p>
    );
  }

  return (
    <div>
      <p className="text-xs leading-5 text-muted-foreground">
        Chỉ hiển thị các bước hợp lệ tiếp theo của đơn hàng hiện tại.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {nextStatuses.map((status) => {
          const isCancelled = status === "cancelled";
          const isPendingTarget = pendingTarget === status;

          return (
            <Button
              key={status}
              type="button"
              variant={isCancelled ? "outline" : "default"}
              onClick={() => handleAction(status)}
              disabled={pending}
              aria-busy={isPendingTarget}
              className={
                isCancelled
                  ? "min-h-11 w-full rounded-none border-destructive/40 px-4 text-xs font-semibold tracking-[0.08em] text-destructive uppercase hover:bg-destructive/10 hover:text-destructive sm:w-auto"
                  : "min-h-11 w-full rounded-none bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory uppercase hover:bg-obsidian sm:w-auto"
              }
            >
              {isPendingTarget ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <ActionIcon status={status} />
              )}
              {isPendingTarget ? "Đang cập nhật…" : ACTION_LABELS[status]}
            </Button>
          );
        })}
      </div>
      {errorMessage ? (
        <p
          role="alert"
          className="mt-3 border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
