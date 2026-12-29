"use client";

import { useState, useTransition, type FormEvent } from "react";
import { ArrowRight, LoaderCircle, SearchCheck } from "lucide-react";
import { lookupOrder } from "@/server/actions/orders";
import { OrderSummary } from "@/components/shop/order-summary";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toOrderView, type OrderView } from "@/lib/format/order-view";
import { lookupOrderSchema } from "@/lib/validators/checkout";

type LookupOrderFormProps = {
  initialCode: string;
};

type LookupField = "orderCode" | "phone";
type FieldErrors = Partial<Record<LookupField, string>>;

export function LookupOrderForm({ initialCode }: LookupOrderFormProps) {
  const [orderCode, setOrderCode] = useState(initialCode.toUpperCase());
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOrder(null);
    setMessage(null);

    const parsedInput = lookupOrderSchema.safeParse({ orderCode, phone });
    if (!parsedInput.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsedInput.error.issues) {
        const field = issue.path[0];
        if ((field === "orderCode" || field === "phone") && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await lookupOrder(parsedInput.data);
        if (!result.ok) {
          setMessage(result.error);
          return;
        }
        setOrder(toOrderView(result.data));
      } catch {
        setMessage("Đã có lỗi xảy ra, vui lòng thử lại.");
      }
    });
  }

  function updateOrderCode(value: string) {
    setOrderCode(value.toUpperCase());
    setFieldErrors((current) => ({ ...current, orderCode: undefined }));
    setMessage(null);
    setOrder(null);
  }

  function updatePhone(value: string) {
    setPhone(value);
    setFieldErrors((current) => ({ ...current, phone: undefined }));
    setMessage(null);
    setOrder(null);
  }

  return (
    <div className="space-y-8">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="border border-border bg-card p-5 sm:p-8"
        aria-busy={isPending}
      >
        <div className="grid gap-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div className="space-y-2">
            <Label htmlFor="lookup-order-code">Mã đơn hàng</Label>
            <Input
              id="lookup-order-code"
              name="orderCode"
              value={orderCode}
              onChange={(event) => updateOrderCode(event.currentTarget.value)}
              placeholder="AB-20261223-7K9Q"
              autoComplete="off"
              maxLength={16}
              required
              aria-invalid={Boolean(fieldErrors.orderCode)}
              aria-describedby={fieldErrors.orderCode ? "lookup-order-code-error" : "lookup-order-code-help"}
              className="min-h-11 rounded-none font-mono uppercase tracking-wide"
              disabled={isPending}
            />
            <p id="lookup-order-code-help" className="text-xs text-muted-foreground">
              Mã đơn có trong tin nhắn xác nhận sau khi đặt hàng.
            </p>
            {fieldErrors.orderCode ? (
              <p id="lookup-order-code-error" className="text-xs text-destructive" role="alert">
                {fieldErrors.orderCode}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lookup-order-phone">Số điện thoại đặt hàng</Label>
            <Input
              id="lookup-order-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => updatePhone(event.currentTarget.value)}
              placeholder="Nhập số điện thoại của bạn"
              required
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? "lookup-order-phone-error" : undefined}
              className="min-h-11 rounded-none"
              disabled={isPending}
            />
            {fieldErrors.phone ? (
              <p id="lookup-order-phone-error" className="text-xs text-destructive" role="alert">
                {fieldErrors.phone}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                Đang tra cứu
              </>
            ) : (
              <>
                Tra cứu đơn hàng
                <ArrowRight aria-hidden="true" className="size-4" />
              </>
            )}
          </button>
        </div>

        {message ? (
          <p className="mt-5 border-l-2 border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
            {message}
          </p>
        ) : null}
        {isPending ? (
          <p className="sr-only" role="status" aria-live="polite">
            Đang xác minh thông tin đơn hàng.
          </p>
        ) : null}
      </form>

      {order ? (
        <section aria-live="polite" aria-label="Kết quả tra cứu đơn hàng" className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-forest">
            <SearchCheck aria-hidden="true" className="size-5" />
            <p>Thông tin đơn hàng đã được xác minh.</p>
          </div>
          <OrderSummary order={order} />
        </section>
      ) : null}
    </div>
  );
}
