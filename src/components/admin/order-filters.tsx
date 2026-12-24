"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/format/labels";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/domain";

export type OrderFiltersState = {
  q: string;
  status: OrderStatus | "";
  paymentStatus: PaymentStatus | "";
  paymentMethod: PaymentMethod | "";
};

type OrderFiltersProps = {
  initialFilters: OrderFiltersState;
};

const ORDER_STATUS_OPTIONS: readonly OrderStatus[] = [
  "pending",
  "confirmed",
  "shipping",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUS_OPTIONS: readonly PaymentStatus[] = ["unpaid", "paid", "failed"];

const PAYMENT_METHOD_OPTIONS: readonly PaymentMethod[] = [
  "cod",
  "bank_transfer",
  "mock_online",
];

const fieldClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const selectClassName = `${fieldClassName} block w-full px-3 text-foreground outline-none focus-visible:border-ring focus-visible:ring-2`;
const labelClassName = "text-xs font-medium tracking-wide text-muted-foreground";

function buildOrderQuery(filters: OrderFiltersState): string {
  const params = new URLSearchParams();
  const trimmedQuery = filters.q.trim().slice(0, 100);

  if (trimmedQuery) params.set("q", trimmedQuery);
  if (filters.status) params.set("status", filters.status);
  if (filters.paymentStatus) params.set("paymentStatus", filters.paymentStatus);
  if (filters.paymentMethod) params.set("paymentMethod", filters.paymentMethod);

  return params.toString();
}

export function OrderFilters({ initialFilters }: OrderFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialFilters.q);
  const [status, setStatus] = useState<OrderStatus | "">(initialFilters.status);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "">(
    initialFilters.paymentStatus,
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">(
    initialFilters.paymentMethod,
  );

  const currentFilters: OrderFiltersState = {
    q: query,
    status,
    paymentStatus,
    paymentMethod,
  };
  const hasFilters = Boolean(
    query.trim() || status || paymentStatus || paymentMethod,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const queryString = buildOrderQuery(currentFilters);
    router.push(queryString ? `/admin/orders?${queryString}` : "/admin/orders");
  }

  function clearFilters() {
    setQuery("");
    setStatus("");
    setPaymentStatus("");
    setPaymentMethod("");
    router.push("/admin/orders");
  }

  return (
    <section
      aria-label="Bộ lọc đơn hàng"
      className="border-y border-border bg-card px-4 py-4 sm:px-5"
    >
      <form
        method="get"
        action="/admin/orders"
        onSubmit={handleSubmit}
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1.6fr)_repeat(3,minmax(10rem,1fr))_auto] xl:items-end"
      >
        <div className="sm:col-span-2 xl:col-span-1">
          <label htmlFor="order-query" className={labelClassName}>
            TÌM MÃ ĐƠN / SỐ ĐIỆN THOẠI
          </label>
          <Input
            id="order-query"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={100}
            placeholder="Ví dụ: AB-20261224-XXXX hoặc 0901234567"
            className={fieldClassName}
          />
        </div>

        <div>
          <label htmlFor="order-status" className={labelClassName}>
            TRẠNG THÁI ĐƠN
          </label>
          <select
            id="order-status"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as OrderStatus | "")}
            className={selectClassName}
          >
            <option value="">Tất cả trạng thái</option>
            {ORDER_STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {ORDER_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="order-payment-status" className={labelClassName}>
            THANH TOÁN
          </label>
          <select
            id="order-payment-status"
            name="paymentStatus"
            value={paymentStatus}
            onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus | "")}
            className={selectClassName}
          >
            <option value="">Tất cả thanh toán</option>
            {PAYMENT_STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {PAYMENT_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="order-payment-method" className={labelClassName}>
            PHƯƠNG THỨC
          </label>
          <select
            id="order-payment-method"
            name="paymentMethod"
            value={paymentMethod}
            onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod | "")}
            className={selectClassName}
          >
            <option value="">Tất cả phương thức</option>
            {PAYMENT_METHOD_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {PAYMENT_METHOD_LABELS[option]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 sm:col-span-2 xl:col-span-1">
          <Button
            type="submit"
            className="min-h-11 flex-1 rounded-none bg-forest px-4 text-ivory hover:bg-obsidian xl:flex-none"
          >
            <Search aria-hidden="true" />
            Lọc đơn hàng
          </Button>
          {hasFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="min-h-11 rounded-none border-border px-3"
              aria-label="Xóa bộ lọc đơn hàng"
            >
              <X aria-hidden="true" />
              Xóa lọc
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
