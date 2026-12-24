"use client";

import { Banknote, CreditCard, Landmark, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PaymentMethod, SiteSettings } from "@/types/domain";

export type MockOnlineOutcome = "success" | "failure";

type BankInfo = Pick<
  SiteSettings,
  "bankName" | "bankAccountNumber" | "bankAccountHolder" | "bankQrUrl"
>;

type PaymentMethodSelectorProps = {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
  mockOutcome: MockOnlineOutcome;
  onMockOutcomeChange: (outcome: MockOnlineOutcome) => void;
  bankInfo: BankInfo;
  disabled?: boolean;
};

const PAYMENT_OPTIONS: ReadonlyArray<{
  value: PaymentMethod;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    value: "cod",
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Thanh toán bằng tiền mặt khi nhận hàng. Bạn có thể kiểm tra sản phẩm trước khi thanh toán.",
    icon: Banknote,
  },
  {
    value: "bank_transfer",
    label: "Chuyển khoản ngân hàng",
    description: "Chuyển khoản theo thông tin bên dưới. Shop sẽ xác nhận sau khi nhận được thanh toán.",
    icon: Landmark,
  },
  {
    value: "mock_online",
    label: "Thanh toán online (mô phỏng)",
    description: "Mô phỏng cổng thanh toán để thử luồng đặt hàng — không phát sinh giao dịch thật.",
    icon: CreditCard,
  },
];

const MOCK_OUTCOME_OPTIONS: ReadonlyArray<{
  value: MockOnlineOutcome;
  label: string;
  description: string;
}> = [
  {
    value: "success",
    label: "Thành công",
    description: "Đơn hàng được tạo và ghi nhận đã thanh toán.",
  },
  {
    value: "failure",
    label: "Thất bại",
    description: "Không tạo đơn hàng; giỏ hàng được giữ nguyên để thử lại.",
  },
];

function BankTransferPanel({ id, bankInfo }: { id: string; bankInfo: BankInfo }) {
  const hasBankInfo = Boolean(
    bankInfo.bankName || bankInfo.bankAccountNumber || bankInfo.bankAccountHolder,
  );

  return (
    <div
      id={id}
      className="mt-2 border border-forest/25 bg-forest/[0.035] p-4 sm:p-5"
    >
      <p className="font-mono text-[0.65rem] tracking-[0.18em] text-forest">
        THÔNG TIN CHUYỂN KHOẢN
      </p>

      {hasBankInfo ? (
        <dl className="mt-4 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Ngân hàng</dt>
            <dd className="mt-0.5 font-medium">{bankInfo.bankName || "Đang cập nhật"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Số tài khoản</dt>
            <dd className="mt-0.5 font-mono font-medium break-all">
              {bankInfo.bankAccountNumber || "Đang cập nhật"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Chủ tài khoản</dt>
            <dd className="mt-0.5 font-medium">{bankInfo.bankAccountHolder || "Đang cập nhật"}</dd>
          </div>
        </dl>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Thông tin ngân hàng hiện chưa được cấu hình. Vui lòng liên hệ shop trước khi chuyển khoản.
        </p>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Mã đơn hàng sẽ được dùng làm nội dung chuyển khoản và hiển thị ở trang xác nhận sau khi đặt hàng.
      </p>

      {bankInfo.bankQrUrl ? (
        <a
          href={bankInfo.bankQrUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex min-h-11 items-center border-b border-forest/40 text-sm font-medium text-forest underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Mở mã QR chuyển khoản
        </a>
      ) : null}
    </div>
  );
}

function MockOnlinePanel({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string;
  value: MockOnlineOutcome;
  onChange: (outcome: MockOnlineOutcome) => void;
  disabled?: boolean;
}) {
  return (
    <div id={id} className="mt-2 border border-border bg-background p-4 sm:p-5">
      <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
        KẾT QUẢ THANH TOÁN MÔ PHỎNG
      </p>

      <div
        role="radiogroup"
        aria-label="Kết quả thanh toán mô phỏng"
        className="mt-4 grid gap-3 sm:grid-cols-2"
      >
        {MOCK_OUTCOME_OPTIONS.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 border p-3.5 transition-colors",
                checked
                  ? "border-forest bg-forest/[0.045]"
                  : "border-border bg-card hover:border-forest/40",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <input
                type="radio"
                name="mock-online-outcome"
                value={option.value}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(option.value)}
                className="mt-1 size-4 shrink-0 accent-forest"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">{option.label}</span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {value === "failure" ? (
        <p className="mt-3 border-l-2 border-destructive pl-3 text-xs leading-relaxed text-destructive">
          Bạn đang chọn kết quả &ldquo;Thất bại&rdquo;: khi bấm đặt hàng, hệ thống sẽ báo lỗi thanh toán và
          không tạo đơn hàng.
        </p>
      ) : null}
    </div>
  );
}

export function PaymentMethodSelector({
  value,
  onChange,
  mockOutcome,
  onMockOutcomeChange,
  bankInfo,
  disabled = false,
}: PaymentMethodSelectorProps) {
  return (
    <fieldset className="min-w-0 border-0 p-0" disabled={disabled}>
      <legend className="sr-only">Chọn phương thức thanh toán</legend>

      <ul className="space-y-3">
        {PAYMENT_OPTIONS.map((option) => {
          const checked = value === option.value;
          const Icon = option.icon;
          const panelId = `checkout-payment-panel-${option.value}`;

          return (
            <li key={option.value}>
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 border p-4 transition-colors sm:p-5",
                  checked
                    ? "border-forest bg-forest/[0.045]"
                    : "border-border bg-background hover:border-forest/40",
                  disabled && "cursor-not-allowed opacity-60",
                )}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option.value}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onChange(option.value)}
                  aria-controls={checked ? panelId : undefined}
                  className="mt-1 size-4 shrink-0 accent-forest"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Icon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-forest"
                      strokeWidth={1.5}
                    />
                    {option.label}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    {option.description}
                  </span>
                </span>
              </label>

              {checked && option.value === "bank_transfer" ? (
                <BankTransferPanel id={panelId} bankInfo={bankInfo} />
              ) : null}

              {checked && option.value === "mock_online" ? (
                <MockOnlinePanel
                  id={panelId}
                  value={mockOutcome}
                  onChange={onMockOutcomeChange}
                  disabled={disabled}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
