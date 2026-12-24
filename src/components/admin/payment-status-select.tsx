"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PAYMENT_STATUS_LABELS } from "@/lib/format/labels";
import { updatePaymentStatus } from "@/server/actions/admin-orders";
import type { PaymentMethod, PaymentStatus } from "@/types/domain";

type PaymentStatusSelectProps = {
  orderId: string;
  currentPaymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
};

const PAYMENT_STATUS_OPTIONS: readonly PaymentStatus[] = ["unpaid", "paid", "failed"];

const PAYMENT_WORKFLOW_HINTS: Record<PaymentMethod, string> = {
  cod: "Quy trình gợi ý: đơn COD chuyển sang “Đã thanh toán” sau khi giao hàng thành công; chọn “Thất bại” nếu khách từ chối nhận hàng.",
  bank_transfer:
    "Quy trình gợi ý: đơn chuyển khoản chuyển sang “Đã thanh toán” khi nhận được tiền, hoặc “Thất bại” nếu giao dịch không thành công.",
  mock_online:
    "Quy trình gợi ý: đơn thanh toán online mô phỏng thường ở “Đã thanh toán” ngay khi đặt; chỉ chọn “Thất bại” khi cần ghi nhận giao dịch lỗi.",
};

const selectClassName =
  "mt-1.5 block min-h-11 w-full rounded-none border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-forest/30";

export function PaymentStatusSelect({
  orderId,
  currentPaymentStatus,
  paymentMethod,
}: PaymentStatusSelectProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<PaymentStatus>(currentPaymentStatus);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const unchanged = selected === currentPaymentStatus;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || unchanged) return;

    setErrorMessage(null);
    startTransition(async () => {
      try {
        const result = await updatePaymentStatus({ orderId, paymentStatus: selected });
        if (!result.ok) {
          setErrorMessage(result.error);
          toast.error(result.error);
          return;
        }

        setSelected(result.data.paymentStatus);
        toast.success(
          `Đã cập nhật thanh toán: ${PAYMENT_STATUS_LABELS[result.data.paymentStatus]}.`,
        );
        router.refresh();
      } catch {
        const message = "Không thể cập nhật trạng thái thanh toán. Vui lòng thử lại.";
        setErrorMessage(message);
        toast.error(message);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label
        htmlFor="payment-status-select"
        className="text-xs font-medium tracking-wide text-foreground"
      >
        TRẠNG THÁI THANH TOÁN
      </label>
      <select
        id="payment-status-select"
        value={selected}
        onChange={(event) => {
          setSelected(event.target.value as PaymentStatus);
          setErrorMessage(null);
        }}
        disabled={pending}
        aria-describedby="payment-status-hint"
        className={selectClassName}
      >
        {PAYMENT_STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {PAYMENT_STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      <p id="payment-status-hint" className="mt-1.5 text-xs leading-5 text-muted-foreground">
        {PAYMENT_WORKFLOW_HINTS[paymentMethod]}
      </p>
      <Button
        type="submit"
        disabled={pending || unchanged}
        className="mt-3 min-h-11 w-full rounded-none bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian"
      >
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <Save aria-hidden="true" />
        )}
        {pending ? "Đang cập nhật…" : "LƯU TRẠNG THÁI THANH TOÁN"}
      </Button>
      {errorMessage ? (
        <p
          role="alert"
          className="mt-3 border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
        >
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
