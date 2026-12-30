"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import {
  PaymentMethodSelector,
  type MockOnlineOutcome,
} from "@/components/shop/payment-method-selector";
import { useCart } from "@/hooks/use-cart";
import { formatVND } from "@/lib/format/money";
import { cn } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validators/checkout";
import { createOrder, previewCheckout } from "@/server/actions/checkout";
import type {
  ActionResult,
  CheckoutLine,
  CheckoutSummary,
  PaymentMethod,
  SiteSettings,
} from "@/types/domain";

export type CheckoutPrefill = {
  fullName: string;
  email: string;
  phone: string;
};

type CheckoutFormProps = {
  siteSettings: SiteSettings;
  prefill: CheckoutPrefill | null;
};

type PreviewItem = {
  productId: string;
  variantId?: string | null;
  quantity: number;
};

type PreviewResult =
  | { key: string; ok: true; summary: CheckoutSummary }
  | { key: string; ok: false; message: string; code?: string };

type PreviewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; summary: CheckoutSummary }
  | { status: "error"; message: string };

type OrderFailure = Extract<ActionResult<{ orderCode: string }>, { ok: false }>;

const FORM_FIELDS = ["customerName", "phone", "email", "shippingAddress", "note"] as const;
type FormField = (typeof FORM_FIELDS)[number];
type FormValues = Record<FormField, string>;
type FormErrors = Partial<Record<FormField, string>>;

const VOUCHER_ERRORS: Record<string, string> = {
  VOUCHER_NOT_FOUND: "Mã giảm giá không tồn tại.",
  VOUCHER_INACTIVE: "Mã giảm giá hiện không còn hiệu lực.",
  VOUCHER_EXPIRED: "Mã giảm giá đã hết hạn hoặc chưa đến thời gian áp dụng.",
  VOUCHER_MIN_SUBTOTAL: "Đơn hàng chưa đạt giá trị tối thiểu để dùng mã giảm giá.",
  VOUCHER_EXHAUSTED: "Mã giảm giá đã hết lượt sử dụng.",
  VOUCHER_ALREADY_USED: "Tài khoản của bạn đã sử dụng mã giảm giá này.",
};

function voucherError(code: string | undefined, fallback: string): string {
  return (code && VOUCHER_ERRORS[code]) || fallback;
}

const FIELD_IDS: Record<FormField, string> = {
  customerName: "checkout-customer-name",
  phone: "checkout-phone",
  email: "checkout-email",
  shippingAddress: "checkout-shipping-address",
  note: "checkout-note",
};

const SUBMIT_BLOCKED_REASON_ID = "checkout-submit-blocked-reason";

const MOCK_FAILURE_MESSAGE =
  "Thanh toán online mô phỏng thất bại. Đơn hàng chưa được tạo và giỏ hàng vẫn được giữ nguyên — vui lòng thử lại.";
const PREVIEW_FALLBACK_ERROR =
  "Không thể kiểm tra giỏ hàng. Vui lòng kiểm tra kết nối và thử lại.";
const ORDER_CALL_ERROR =
  "Không thể kết nối đến máy chủ để đặt hàng. Vui lòng kiểm tra mạng và thử lại.";
const INVALID_CART_MESSAGE =
  "Có sản phẩm không đủ điều kiện trong giỏ. Vui lòng quay lại giỏ hàng để điều chỉnh trước khi đặt hàng.";

const inputClassName =
  "mt-2 block min-h-12 w-full rounded-none border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

function isFormField(value: unknown): value is FormField {
  return typeof value === "string" && (FORM_FIELDS as readonly string[]).includes(value);
}

function parseCartSignature(signature: string): PreviewItem[] {
  if (!signature) return [];

  const items: PreviewItem[] = [];
  for (const entry of signature.split("|")) {
    const [productId, variantId, rawQuantity] = entry.split(":");
    const quantity = Number(rawQuantity);
    if (!productId || !Number.isInteger(quantity) || quantity < 1) continue;
    items.push({ productId, ...(variantId ? { variantId } : {}), quantity });
  }

  return items;
}

function createClientToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getInvalidLineMessage(line: CheckoutLine): string | null {
  switch (line.status) {
    case "ok":
      return null;
    case "not_found":
      return "Sản phẩm không còn tồn tại trong cửa hàng.";
    case "inactive":
      return "Sản phẩm đã ngừng bán.";
    case "out_of_stock":
      return "Sản phẩm đã hết hàng.";
    case "insufficient_stock":
      return `Chỉ còn ${line.available} sản phẩm, bạn đang chọn ${line.quantity}.`;
    default:
      return null;
  }
}

function formatOrderErrorMessage(failure: OrderFailure): string {
  const details = failure.details;

  if (failure.code === "OUT_OF_STOCK" && details?.productName) {
    const stockMessage =
      typeof details.available === "number"
        ? `Sản phẩm "${details.productName}" chỉ còn ${details.available} sản phẩm.`
        : `Sản phẩm "${details.productName}" không đủ tồn kho.`;
    return `${stockMessage} Vui lòng cập nhật lại giỏ hàng trước khi đặt hàng.`;
  }

  if (failure.code === "PRODUCT_UNAVAILABLE" && details?.productName) {
    return `Sản phẩm "${details.productName}" không còn bán. Vui lòng cập nhật lại giỏ hàng trước khi đặt hàng.`;
  }

  return failure.error;
}

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-xs leading-5 text-destructive">
      {message}
    </p>
  );
}

function PreviewSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang kiểm tra giỏ hàng"
      className="mt-5 animate-pulse space-y-4"
    >
      <span className="sr-only">Đang kiểm tra giỏ hàng…</span>
      {[0, 1].map((item) => (
        <div key={item} className="flex items-center gap-3">
          <div className="size-14 shrink-0 bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 bg-muted" />
            <div className="h-3 w-1/3 bg-muted" />
          </div>
        </div>
      ))}
      <div className="h-4 bg-muted" />
      <div className="h-4 bg-muted" />
      <div className="h-12 bg-muted" />
    </div>
  );
}

function CheckoutBodySkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải giỏ hàng"
      className="grid animate-pulse items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16"
    >
      <span className="sr-only">Đang tải giỏ hàng…</span>
      <div className="space-y-10">
        <div className="border border-border bg-card p-5 sm:p-8">
          <div className="h-3 w-40 bg-muted" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-12 bg-muted" />
            ))}
            <div className="h-28 bg-muted sm:col-span-2" />
          </div>
        </div>
        <div className="border border-border bg-card p-5 sm:p-8">
          <div className="h-3 w-44 bg-muted" />
          <div className="mt-8 space-y-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-16 bg-muted" />
            ))}
          </div>
        </div>
      </div>
      <div className="border border-border bg-card p-5 sm:p-7">
        <div className="h-3 w-32 bg-muted" />
        <div className="mt-7 space-y-5">
          {[0, 1].map((item) => (
            <div key={item} className="h-14 bg-muted" />
          ))}
          <div className="h-4 bg-muted" />
          <div className="h-4 bg-muted" />
          <div className="h-12 bg-muted" />
        </div>
      </div>
    </div>
  );
}

function CheckoutLineRow({ line }: { line: CheckoutLine }) {
  const invalidMessage = getInvalidLineMessage(line);

  return (
    <li className={cn("py-4 first:pt-0", invalidMessage && "bg-destructive/[0.035]")}>
      <div className="flex items-start gap-3">
        <span className="relative block aspect-square w-14 shrink-0 overflow-hidden bg-muted">
          {line.imageUrl ? (
            <Image
              src={line.imageUrl}
              alt={line.name}
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center font-mono text-[0.5rem] tracking-[0.12em] text-muted-foreground">
              AIMBOT
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-medium text-foreground">{line.name}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {line.quantity} <span aria-hidden="true">×</span> {formatVND(line.unitPrice)}
          </p>
          {line.variantLabel ? <p className="mt-1 break-words text-xs text-muted-foreground">{line.variantLabel}</p> : null}
        </div>
        <p className="shrink-0 font-mono text-sm tabular-nums">{formatVND(line.lineTotal)}</p>
      </div>
      {invalidMessage ? (
        <p className="mt-2 border-l-2 border-destructive pl-3 text-xs leading-relaxed text-destructive">
          {invalidMessage}
        </p>
      ) : null}
    </li>
  );
}

export function CheckoutForm({ siteSettings, prefill }: CheckoutFormProps) {
  const router = useRouter();
  const { items, clearCart, hydrated } = useCart();

  const [values, setValues] = useState<FormValues>(() => ({
    customerName: prefill?.fullName ?? "",
    phone: prefill?.phone ?? "",
    email: prefill?.email ?? "",
    shippingAddress: "",
    note: "",
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [mockOutcome, setMockOutcome] = useState<MockOnlineOutcome>("success");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [canRefreshCart, setCanRefreshCart] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [previewResult, setPreviewResult] = useState<PreviewResult | null>(null);
  const [previewNonce, setPreviewNonce] = useState(0);
  const [voucherInput, setVoucherInput] = useState("");
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [voucherErrorMessage, setVoucherErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submitLockRef = useRef(false);
  const tokenRef = useRef<string | null>(null);
  const tokenSignatureRef = useRef<string | null>(null);

  // Khóa giỏ theo sản phẩm và biến thể — ổn định qua các lần render khi giỏ không đổi.
  const cartSignature = items.map((item) => `${item.productId}:${item.variantId ?? ""}:${item.quantity}`).join("|");
  const previewItems = useMemo(() => parseCartSignature(cartSignature), [cartSignature]);
  const requestKey = `${cartSignature}#${previewNonce}#${voucherCode ?? ""}`;

  // Sinh clientToken một lần trên client (tránh hydration mismatch) và đổi khi giỏ thay đổi.
  useEffect(() => {
    if (tokenRef.current === null || tokenSignatureRef.current !== cartSignature) {
      tokenRef.current = createClientToken();
      tokenSignatureRef.current = cartSignature;
    }
  }, [cartSignature]);

  useEffect(() => {
    if (!hydrated || previewItems.length === 0) return;

    let cancelled = false;
    previewCheckout(previewItems, voucherCode)
      .then((result) => {
        if (cancelled) return;
        if (result.ok) {
          setPreviewResult({ key: requestKey, ok: true, summary: result.data });
        } else {
          setPreviewResult({ key: requestKey, ok: false, message: result.error, code: result.code });
          if (result.code?.startsWith("VOUCHER_")) {
            setVoucherErrorMessage(voucherError(result.code, result.error));
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewResult({ key: requestKey, ok: false, message: PREVIEW_FALLBACK_ERROR });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, previewItems, requestKey, voucherCode]);

  // Trạng thái preview suy ra từ kết quả khớp với yêu cầu hiện tại (không setState trong effect).
  const previewState: PreviewState =
    !hydrated || previewItems.length === 0
      ? { status: "idle" }
      : previewResult && previewResult.key === requestKey
        ? previewResult.ok
          ? { status: "ready", summary: previewResult.summary }
          : { status: "error", message: previewResult.message }
        : { status: "loading" };

  const summary = previewState.status === "ready" ? previewState.summary : null;
  const invalidLines = summary ? summary.lines.filter((line) => line.status !== "ok") : [];
  const isSubmitting = isPending || orderPlaced;
  const canSubmit = Boolean(
    hydrated && summary && !summary.hasInvalidLines && previewItems.length > 0,
  );
  const submitDisabled = isSubmitting || !canSubmit;

  let blockedReason: string | null = null;
  if (hydrated && previewState.status === "loading") {
    blockedReason = "Đang xác nhận thông tin giỏ hàng…";
  } else if (previewState.status === "error") {
    blockedReason = "Chưa thể xác nhận giỏ hàng. Vui lòng thử lại.";
  } else if (summary?.hasInvalidLines) {
    blockedReason = `Có ${invalidLines.length} sản phẩm không đủ điều kiện trong giỏ. Vui lòng quay lại giỏ hàng để điều chỉnh trước khi đặt hàng.`;
  }

  function clearSubmitError() {
    setSubmitError(null);
    setCanRefreshCart(false);
  }

  function focusField(field: FormField) {
    requestAnimationFrame(() => {
      document.getElementById(FIELD_IDS[field])?.focus();
    });
  }

  function updateField(field: FormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    clearSubmitError();
  }

  function handlePaymentMethodChange(next: PaymentMethod) {
    setPaymentMethod(next);
    clearSubmitError();
  }

  function handleMockOutcomeChange(next: MockOnlineOutcome) {
    setMockOutcome(next);
    clearSubmitError();
  }

  function handleRetryPreview() {
    clearSubmitError();
    setPreviewNonce((current) => current + 1);
  }

  function applyOrderFailure(failure: OrderFailure) {
    const nextErrors: FormErrors = {};
    const serverFieldErrors = failure.fieldErrors ?? {};
    for (const field of FORM_FIELDS) {
      const message = serverFieldErrors[field]?.[0];
      if (message) nextErrors[field] = message;
    }

    setErrors(nextErrors);
    if (failure.code?.startsWith("VOUCHER_")) {
      setVoucherErrorMessage(voucherError(failure.code, failure.error));
      setSubmitError(null);
    } else {
      setSubmitError(formatOrderErrorMessage(failure));
    }
    setCanRefreshCart(
      failure.code === "OUT_OF_STOCK" || failure.code === "PRODUCT_UNAVAILABLE",
    );

    const firstInvalid = FORM_FIELDS.find((field) => nextErrors[field]);
    if (firstInvalid) focusField(firstInvalid);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLockRef.current || isPending || orderPlaced) return;

    setSubmitError(null);
    setVoucherErrorMessage(null);
    setCanRefreshCart(false);

    if (!hydrated) return;

    if (previewState.status === "error") {
      setSubmitError(previewState.message);
      return;
    }

    if (previewState.status !== "ready" || previewItems.length === 0) {
      setSubmitError("Giỏ hàng đang được xác nhận. Vui lòng chờ trong giây lát rồi thử lại.");
      return;
    }

    if (previewState.summary.hasInvalidLines) {
      setSubmitError(INVALID_CART_MESSAGE);
      return;
    }

    let clientToken = tokenRef.current;
    if (clientToken === null || tokenSignatureRef.current !== cartSignature) {
      clientToken = createClientToken();
      tokenRef.current = clientToken;
      tokenSignatureRef.current = cartSignature;
    }

    const parsed = checkoutSchema.safeParse({
      customerName: values.customerName,
      phone: values.phone,
      email: values.email,
      shippingAddress: values.shippingAddress,
      note: values.note,
      paymentMethod,
      clientToken,
      items: previewItems,
      voucherCode: voucherCode ?? undefined,
    });

    if (!parsed.success) {
      const nextErrors: FormErrors = {};
      let generalMessage: string | null = null;

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (isFormField(field)) {
          if (!nextErrors[field]) nextErrors[field] = issue.message;
        } else if (!generalMessage) {
          generalMessage = issue.message;
        }
      }

      setErrors(nextErrors);
      if (generalMessage) setSubmitError(generalMessage);

      const firstInvalid = FORM_FIELDS.find((field) => nextErrors[field]);
      if (firstInvalid) focusField(firstInvalid);
      return;
    }

    setErrors({});

    // Mock online "Thất bại": chỉ báo lỗi phía client, không gọi createOrder, giữ nguyên giỏ.
    if (paymentMethod === "mock_online" && mockOutcome === "failure") {
      setSubmitError(MOCK_FAILURE_MESSAGE);
      return;
    }

    submitLockRef.current = true;
    startTransition(async () => {
      try {
        const result = await createOrder(parsed.data);
        if (!result.ok) {
          submitLockRef.current = false;
          applyOrderFailure(result);
          return;
        }

        // Thành công: giữ pending tới khi chuyển trang, không gọi router.refresh().
        setOrderPlaced(true);
        clearCart();
        tokenRef.current = createClientToken();
        tokenSignatureRef.current = "";
        router.push(`/order/${encodeURIComponent(result.data.orderCode)}`);
      } catch {
        submitLockRef.current = false;
        setSubmitError(ORDER_CALL_ERROR);
      }
    });
  }

  if (orderPlaced) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[45vh] flex-col items-center justify-center border border-border bg-card px-6 py-16 text-center"
      >
        <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-forest" />
        <p className="mt-6 font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
          AIMBOT / XÁC NHẬN ĐƠN
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
          Đang chuyển đến trang xác nhận đơn hàng…
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">Vui lòng không đóng trình duyệt.</p>
      </div>
    );
  }

  if (!hydrated) {
    return <CheckoutBodySkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[45vh] flex-col items-center justify-center border border-dashed border-border bg-card/60 px-6 py-14 text-center">
        <span className="inline-flex size-16 items-center justify-center border border-border text-forest">
          <ShoppingBag aria-hidden="true" className="size-7" strokeWidth={1.25} />
        </span>
        <h2 className="mt-6 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Giỏ hàng đang trống
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Thêm sản phẩm vào giỏ trước khi tiến hành thanh toán.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 bg-primary px-6 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
        >
          Khám phá cửa hàng
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </Link>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div className="space-y-6 sm:space-y-8">
          {prefill ? (
            <p className="border-l-2 border-champagne bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              Bạn đang đặt hàng bằng tài khoản{" "}
              <span className="font-medium text-foreground">{prefill.email}</span>. Thông tin bên dưới
              đã được điền sẵn — bạn vẫn có thể chỉnh sửa trước khi đặt hàng.
            </p>
          ) : (
            <p className="border-l-2 border-champagne bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              Bạn có thể đặt hàng với tư cách khách. Thông tin người nhận sẽ được dùng để liên hệ và
              giao hàng.
            </p>
          )}

          <section
            aria-labelledby="checkout-contact-heading"
            className="border border-border bg-card p-5 sm:p-8"
          >
            <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
              01 / THÔNG TIN NHẬN HÀNG
            </p>
            <h2
              id="checkout-contact-heading"
              className="mt-2 font-display text-3xl leading-tight font-medium"
            >
              Thông tin nhận hàng
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Shop sẽ liên hệ theo số điện thoại bạn cung cấp để xác nhận đơn hàng.
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={FIELD_IDS.customerName} className="text-sm font-medium">
                  Họ và tên <span aria-hidden="true" className="text-destructive">*</span>
                </label>
                <input
                  id={FIELD_IDS.customerName}
                  name="customerName"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={values.customerName}
                  onChange={(event) => updateField("customerName", event.currentTarget.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.customerName)}
                  aria-describedby={errors.customerName ? "checkout-customer-name-error" : undefined}
                  placeholder="Nguyễn Văn An"
                  className={inputClassName}
                />
                <FieldError id="checkout-customer-name-error" message={errors.customerName} />
              </div>

              <div>
                <label htmlFor={FIELD_IDS.phone} className="text-sm font-medium">
                  Số điện thoại <span aria-hidden="true" className="text-destructive">*</span>
                </label>
                <input
                  id={FIELD_IDS.phone}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  maxLength={20}
                  value={values.phone}
                  onChange={(event) => updateField("phone", event.currentTarget.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
                  placeholder="Ví dụ: 0912 345 678"
                  className={inputClassName}
                />
                <FieldError id="checkout-phone-error" message={errors.phone} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={FIELD_IDS.email} className="text-sm font-medium">
                  Email{" "}
                  <span className="font-normal text-muted-foreground">(không bắt buộc)</span>
                </label>
                <input
                  id={FIELD_IDS.email}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={254}
                  value={values.email}
                  onChange={(event) => updateField("email", event.currentTarget.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "checkout-email-error" : "checkout-email-help"
                  }
                  placeholder="ban@example.com"
                  className={inputClassName}
                />
                <FieldError id="checkout-email-error" message={errors.email} />
                {!errors.email ? (
                  <p id="checkout-email-help" className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    Không bắt buộc — dùng để liên hệ về đơn hàng nếu bạn muốn.
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={FIELD_IDS.shippingAddress} className="text-sm font-medium">
                  Địa chỉ giao hàng <span aria-hidden="true" className="text-destructive">*</span>
                </label>
                <textarea
                  id={FIELD_IDS.shippingAddress}
                  name="shippingAddress"
                  rows={3}
                  autoComplete="street-address"
                  required
                  maxLength={200}
                  value={values.shippingAddress}
                  onChange={(event) => updateField("shippingAddress", event.currentTarget.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.shippingAddress)}
                  aria-describedby={
                    errors.shippingAddress ? "checkout-shipping-address-error" : undefined
                  }
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  className={`${inputClassName} min-h-28 resize-y`}
                />
                <FieldError id="checkout-shipping-address-error" message={errors.shippingAddress} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={FIELD_IDS.note} className="text-sm font-medium">
                  Ghi chú giao hàng{" "}
                  <span className="font-normal text-muted-foreground">(không bắt buộc)</span>
                </label>
                <textarea
                  id={FIELD_IDS.note}
                  name="note"
                  rows={2}
                  maxLength={500}
                  value={values.note}
                  onChange={(event) => updateField("note", event.currentTarget.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.note)}
                  aria-describedby={errors.note ? "checkout-note-error" : undefined}
                  placeholder="Ví dụ: giao giờ hành chính, gọi trước khi giao…"
                  className={`${inputClassName} min-h-20 resize-y`}
                />
                <FieldError id="checkout-note-error" message={errors.note} />
              </div>
            </div>
          </section>

          <section
            aria-labelledby="checkout-payment-heading"
            className="border border-border bg-card p-5 sm:p-8"
          >
            <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
              02 / THANH TOÁN
            </p>
            <h2
              id="checkout-payment-heading"
              className="mt-2 font-display text-3xl leading-tight font-medium"
            >
              Phương thức thanh toán
            </h2>
            <div className="mt-6">
              <PaymentMethodSelector
                value={paymentMethod}
                onChange={handlePaymentMethodChange}
                mockOutcome={mockOutcome}
                onMockOutcomeChange={handleMockOutcomeChange}
                bankInfo={siteSettings}
                disabled={isSubmitting}
              />
            </div>
          </section>
        </div>

        <aside
          aria-labelledby="checkout-summary-heading"
          className="border border-border bg-card p-5 sm:p-7"
        >
          <h2
            id="checkout-summary-heading"
            className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground"
          >
            TÓM TẮT ĐƠN HÀNG
          </h2>

          {previewState.status === "idle" || previewState.status === "loading" ? (
            <PreviewSkeleton />
          ) : null}

          {previewState.status === "error" ? (
            <div
              role="alert"
              className="mt-5 border border-destructive/35 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              <p>{previewState.message}</p>
              <button
                type="button"
                onClick={handleRetryPreview}
                className="mt-2 inline-flex min-h-11 items-center gap-2 border border-destructive/40 px-4 text-xs font-medium tracking-wide transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <RefreshCw aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                Thử lại
              </button>
              <Link
                href="/cart"
                className="mt-2 ml-3 inline-flex min-h-11 items-center text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Quay lại giỏ hàng
              </Link>
            </div>
          ) : null}

          {summary || voucherCode ? (
            <>
              <div className="mt-5 border-y border-border py-4">
                <label htmlFor="checkout-voucher" className="text-sm font-medium">Mã giảm giá</label>
                <div className="mt-2 flex gap-2">
                  <input id="checkout-voucher" value={voucherInput} maxLength={20}
                    onChange={(event) => { setVoucherInput(event.currentTarget.value); setVoucherErrorMessage(null); }}
                    disabled={isSubmitting} placeholder="Nhập mã giảm giá"
                    aria-invalid={Boolean(voucherErrorMessage)} aria-describedby={voucherErrorMessage ? "checkout-voucher-error" : undefined}
                    className="min-h-11 min-w-0 flex-1 border border-input bg-background px-3 font-mono text-sm uppercase focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60" />
                  <button type="button" disabled={isSubmitting || (previewState.status !== "ready" && voucherCode === null)}
                    onClick={() => {
                      const code = voucherInput.trim().toUpperCase();
                      setVoucherErrorMessage(null);
                      if (!code) { setVoucherCode(null); return; }
                      setVoucherCode(code);
                    }}
                    className="min-h-11 border border-foreground px-4 text-xs font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50">Áp dụng</button>
                </div>
                {voucherErrorMessage ? <FieldError id="checkout-voucher-error" message={voucherErrorMessage} /> : null}
                {summary?.voucher ? <p className="mt-2 text-xs text-forest">Đã áp dụng {summary.voucher.code} · giảm {summary.voucher.discountPercent}%</p> : null}
              </div>
              {summary ? <>
              <ul aria-label="Sản phẩm trong đơn hàng" className="mt-5 divide-y divide-border">
                {summary.lines.map((line) => (
                  <CheckoutLineRow key={`${line.productId}:${line.variantId ?? ""}`} line={line} />
                ))}
              </ul>

              <dl className="mt-5 space-y-3.5 border-t border-border pt-5 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">Tạm tính</dt>
                  <dd className="font-mono tabular-nums">{formatVND(summary.subtotal)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">Phí vận chuyển</dt>
                  <dd className="font-mono tabular-nums">{formatVND(summary.shippingFee)}</dd>
                </div>
                {summary.comboDiscountAmount > 0 ? (
                  <div className="flex items-baseline justify-between gap-4 text-forest">
                    <dt>Giảm combo{summary.comboGroupName ? ` (${summary.comboGroupName})` : ""}</dt>
                    <dd className="font-mono tabular-nums">
                      −{formatVND(summary.comboDiscountAmount)}
                    </dd>
                  </div>
                ) : null}
                {summary.discountAmount > 0 ? <div className="flex items-baseline justify-between gap-4 text-forest">
                  <dt>Giảm giá {summary.voucher?.code ? `(${summary.voucher.code})` : ""}</dt>
                  <dd className="font-mono tabular-nums">−{formatVND(summary.discountAmount)}</dd>
                </div> : null}
                <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3.5">
                  <dt className="font-medium">Tổng cộng</dt>
                  <dd className="font-mono text-lg font-semibold tabular-nums text-forest">
                    {formatVND(summary.total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 border-l-2 border-champagne pl-3 text-xs leading-relaxed text-muted-foreground">
                {summary.freeShippingThreshold > 0
                  ? summary.subtotal >= summary.freeShippingThreshold
                    ? "Đơn hàng đạt ngưỡng miễn phí vận chuyển."
                    : `Mua thêm ${formatVND(summary.freeShippingThreshold - summary.subtotal)} để được miễn phí vận chuyển.`
                  : "Cửa hàng hiện không áp dụng miễn phí vận chuyển; phí vận chuyển cố định được cộng vào tổng cộng."}
                {summary.hasInvalidLines ? " Ngưỡng được tính trên các sản phẩm hợp lệ." : ""}
              </p>
              </> : null}
            </>
          ) : null}

          {summary?.hasInvalidLines ? (
            <div
              role="alert"
              className="mt-5 border border-destructive/35 bg-destructive/5 px-4 py-3 text-xs leading-relaxed text-destructive"
            >
              <p>
                Có {invalidLines.length} sản phẩm không đủ điều kiện để đặt hàng. Vui lòng xóa hoặc
                giảm số lượng sản phẩm không hợp lệ trong giỏ hàng trước khi đặt hàng.
              </p>
              <Link
                href="/cart"
                className="mt-2 inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ArrowLeft aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                Quay lại giỏ hàng để điều chỉnh
              </Link>
            </div>
          ) : null}

          {submitError ? (
            <div
              role="alert"
              className="mt-5 border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm leading-relaxed text-destructive"
            >
              <p>{submitError}</p>
              {canRefreshCart ? (
                <button
                  type="button"
                  onClick={handleRetryPreview}
                  className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                  Kiểm tra lại giỏ hàng
                </button>
              ) : null}
            </div>
          ) : null}

          {blockedReason ? (
            <p
              id={SUBMIT_BLOCKED_REASON_ID}
              className="mt-4 text-xs leading-relaxed text-muted-foreground"
            >
              {blockedReason}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitDisabled}
            aria-describedby={
              submitDisabled && blockedReason ? SUBMIT_BLOCKED_REASON_ID : undefined
            }
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-5 text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                Đang đặt hàng…
              </>
            ) : (
              <>
                Đặt hàng
                <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </>
            )}
          </button>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <LockKeyhole
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-forest"
              strokeWidth={1.5}
            />
            Giá, tồn kho và phí vận chuyển sẽ được xác nhận lại khi bạn bấm đặt hàng.
          </p>

          {summary ? (
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              Tổng cộng đơn hàng: {formatVND(summary.total)}
            </p>
          ) : null}
        </aside>
      </div>
    </form>
  );
}
