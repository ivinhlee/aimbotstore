"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import type { ZodError } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatVND } from "@/lib/format/money";
import { siteSettingsSchema } from "@/lib/validators/settings";
import { updateSiteSettings } from "@/server/actions/admin-settings";
import type { SiteSettings } from "@/types/domain";

type FieldErrors = Record<string, string[]>;

type FormState = {
  siteName: string;
  hotline: string;
  contactEmail: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  bankQrUrl: string;
  shippingFee: string;
  freeShippingThreshold: string;
  promoNavText: string;
  promoNavHref: string;
};

type FieldKey = keyof FormState;

const SHIPPING_FEE_MAX = 10_000_000;
const FREE_SHIPPING_THRESHOLD_MAX = 1_000_000_000;

const SHIPPING_FEE_RANGE_MESSAGE =
  "Phí vận chuyển phải là số nguyên từ 0 đến 10.000.000 ₫.";
const FREE_SHIPPING_THRESHOLD_RANGE_MESSAGE =
  "Ngưỡng miễn phí vận chuyển phải là số nguyên từ 0 đến 1.000.000.000 ₫.";

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";

function toFormState(settings: SiteSettings): FormState {
  return {
    siteName: settings.siteName,
    hotline: settings.hotline,
    contactEmail: settings.contactEmail,
    bankName: settings.bankName,
    bankAccountNumber: settings.bankAccountNumber,
    bankAccountHolder: settings.bankAccountHolder,
    bankQrUrl: settings.bankQrUrl ?? "",
    shippingFee: String(settings.shippingFee),
    freeShippingThreshold: String(settings.freeShippingThreshold),
    promoNavText: settings.promoNavText ?? "",
    promoNavHref: settings.promoNavHref ?? "",
  };
}

function parseVnd(raw: string): number | null {
  const normalized = raw.trim().replace(/[\s.]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isSafeInteger(value) ? value : null;
}

function toFieldErrors(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const pathKey = issue.path[0];
    const field = typeof pathKey === "string" ? pathKey : "_form";
    let message = issue.message;

    if (field === "shippingFee") message = SHIPPING_FEE_RANGE_MESSAGE;
    if (field === "freeShippingThreshold") {
      message = FREE_SHIPPING_THRESHOLD_RANGE_MESSAGE;
    }

    (fieldErrors[field] ??= []).push(message);
  }

  return fieldErrors;
}

function validateForm(form: FormState): {
  data?: SiteSettings;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const shippingFee = parseVnd(form.shippingFee);
  const freeShippingThreshold = parseVnd(form.freeShippingThreshold);

  if (shippingFee === null) {
    errors.shippingFee = [SHIPPING_FEE_RANGE_MESSAGE];
  } else if (shippingFee > SHIPPING_FEE_MAX) {
    errors.shippingFee = [SHIPPING_FEE_RANGE_MESSAGE];
  }

  if (freeShippingThreshold === null) {
    errors.freeShippingThreshold = [FREE_SHIPPING_THRESHOLD_RANGE_MESSAGE];
  } else if (freeShippingThreshold > FREE_SHIPPING_THRESHOLD_MAX) {
    errors.freeShippingThreshold = [FREE_SHIPPING_THRESHOLD_RANGE_MESSAGE];
  }

  if (shippingFee === null || freeShippingThreshold === null) {
    return { errors };
  }

  const parsed = siteSettingsSchema.safeParse({
    siteName: form.siteName,
    hotline: form.hotline,
    contactEmail: form.contactEmail,
    bankName: form.bankName,
    bankAccountNumber: form.bankAccountNumber,
    bankAccountHolder: form.bankAccountHolder,
    bankQrUrl: form.bankQrUrl,
    shippingFee,
    freeShippingThreshold,
    promoNavText: form.promoNavText,
    promoNavHref: form.promoNavHref,
  });

  if (!parsed.success) {
    return { errors: { ...errors, ...toFieldErrors(parsed.error) } };
  }

  return {
    data: {
      siteName: parsed.data.siteName,
      hotline: parsed.data.hotline ?? "",
      contactEmail: parsed.data.contactEmail ?? "",
      bankName: parsed.data.bankName ?? "",
      bankAccountNumber: parsed.data.bankAccountNumber ?? "",
      bankAccountHolder: parsed.data.bankAccountHolder ?? "",
      bankQrUrl: parsed.data.bankQrUrl ?? null,
      shippingFee: parsed.data.shippingFee,
      freeShippingThreshold: parsed.data.freeShippingThreshold,
      promoNavText: parsed.data.promoNavText ?? "",
      promoNavHref: parsed.data.promoNavHref ?? null,
    },
    errors,
  };
}

function shippingFeePreview(raw: string): string | null {
  const value = parseVnd(raw);
  if (value === null || value > SHIPPING_FEE_MAX) return null;
  return value === 0
    ? "Phí vận chuyển hiện tại: 0 ₫ (miễn phí cho mọi đơn)."
    : `Phí vận chuyển hiện tại: ${formatVND(value)}.`;
}

function thresholdPreview(raw: string): string | null {
  const value = parseVnd(raw);
  if (value === null || value > FREE_SHIPPING_THRESHOLD_MAX) return null;
  return value === 0
    ? "Ngưỡng 0 = tắt miễn phí vận chuyển."
    : `Miễn phí vận chuyển cho đơn từ ${formatVND(value)}.`;
}

type SettingsFormProps = {
  settings: SiteSettings;
};

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<FormState>(() => toFormState(settings));
  const [savedForm, setSavedForm] = useState<FormState>(() => toFormState(settings));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  function updateField(key: FieldKey, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key]?.length) return current;
      return { ...current, [key]: [] };
    });
    setFormError(null);
  }

  function handleReset() {
    if (pending) return;
    setForm(savedForm);
    setFieldErrors({});
    setFormError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const validation = validateForm(form);
    const data = validation.data;
    if (!data) {
      setFieldErrors(validation.errors);
      setFormError("Vui lòng kiểm tra lại các trường được đánh dấu.");
      const firstErrorKey = Object.keys(validation.errors)[0];
      if (firstErrorKey) {
        const field = document.getElementById(firstErrorKey);
        if (field instanceof HTMLElement) field.focus();
      }
      return;
    }

    setFieldErrors({});
    setFormError(null);

    startTransition(async () => {
      try {
        const result = await updateSiteSettings(data);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          setFormError(result.error);
          toast.error(result.error);
          return;
        }

        const nextForm = toFormState(data);
        setForm(nextForm);
        setSavedForm(nextForm);
        toast.success("Đã lưu cài đặt website.");
        router.refresh();
      } catch {
        const message = "Không thể lưu cài đặt. Vui lòng thử lại.";
        setFormError(message);
        toast.error(message);
      }
    });
  }

  const feePreview = shippingFeePreview(form.shippingFee);
  const thresholdPreviewText = thresholdPreview(form.freeShippingThreshold);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / QUẢN TRỊ CỬA HÀNG
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Cài đặt
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Cập nhật thông tin cửa hàng, tài khoản nhận chuyển khoản và chính sách
            vận chuyển. Thay đổi được áp dụng cho toàn bộ website sau khi lưu.
          </p>
        </div>
      </header>

      <form
        className="mt-8 space-y-8"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={pending}
      >
        <section
          aria-labelledby="settings-contact-heading"
          className="border border-border bg-card"
        >
          <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              01 / LIÊN HỆ
            </p>
            <h2
              id="settings-contact-heading"
              className="mt-1 font-display text-2xl font-medium sm:text-3xl"
            >
              Thông tin cửa hàng
            </h2>
          </div>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div className="sm:col-span-2">
              <label htmlFor="siteName" className={labelClassName}>
                TÊN CỬA HÀNG
              </label>
              <Input
                id="siteName"
                name="siteName"
                value={form.siteName}
                onChange={(event) => updateField("siteName", event.target.value)}
                disabled={pending}
                required
                maxLength={60}
                autoComplete="off"
                placeholder="aimbot"
                aria-invalid={Boolean(fieldErrors.siteName?.length)}
                aria-describedby={
                  fieldErrors.siteName?.length
                    ? "siteName-hint siteName-error"
                    : "siteName-hint"
                }
                className={inputClassName}
              />
              <p id="siteName-hint" className="mt-1 text-xs text-muted-foreground">
                Hiển thị ở tiêu đề trình duyệt và chân trang. Tối đa 60 ký tự.
              </p>
              {fieldErrors.siteName?.[0] ? (
                <p id="siteName-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.siteName[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="hotline" className={labelClassName}>
                HOTLINE
              </label>
              <Input
                id="hotline"
                name="hotline"
                type="tel"
                inputMode="tel"
                value={form.hotline}
                onChange={(event) => updateField("hotline", event.target.value)}
                disabled={pending}
                maxLength={30}
                autoComplete="off"
                placeholder="0900 000 000"
                aria-invalid={Boolean(fieldErrors.hotline?.length)}
                aria-describedby={
                  fieldErrors.hotline?.length
                    ? "hotline-hint hotline-error"
                    : "hotline-hint"
                }
                className={`${inputClassName} font-mono`}
              />
              <p id="hotline-hint" className="mt-1 text-xs text-muted-foreground">
                Chỉ gồm số và các ký tự + ( ) . -, tối đa 30 ký tự.
              </p>
              {fieldErrors.hotline?.[0] ? (
                <p id="hotline-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.hotline[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="contactEmail" className={labelClassName}>
                EMAIL LIÊN HỆ
              </label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={form.contactEmail}
                onChange={(event) => updateField("contactEmail", event.target.value)}
                disabled={pending}
                maxLength={254}
                autoComplete="off"
                placeholder="hello@aimbot.vn"
                aria-invalid={Boolean(fieldErrors.contactEmail?.length)}
                aria-describedby={
                  fieldErrors.contactEmail?.length
                    ? "contactEmail-hint contactEmail-error"
                    : "contactEmail-hint"
                }
                className={inputClassName}
              />
              <p id="contactEmail-hint" className="mt-1 text-xs text-muted-foreground">
                Dùng cho liên hệ và chân trang. Có thể để trống.
              </p>
              {fieldErrors.contactEmail?.[0] ? (
                <p id="contactEmail-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.contactEmail[0]}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="settings-bank-heading"
          className="border border-border bg-card"
        >
          <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              02 / THANH TOÁN
            </p>
            <h2
              id="settings-bank-heading"
              className="mt-1 font-display text-2xl font-medium sm:text-3xl"
            >
              Thông tin chuyển khoản
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Hiển thị cho khách hàng khi chọn phương thức chuyển khoản ngân hàng.
            </p>
          </div>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div>
              <label htmlFor="bankName" className={labelClassName}>
                TÊN NGÂN HÀNG
              </label>
              <Input
                id="bankName"
                name="bankName"
                value={form.bankName}
                onChange={(event) => updateField("bankName", event.target.value)}
                disabled={pending}
                maxLength={80}
                autoComplete="off"
                placeholder="Ví dụ: Vietcombank"
                aria-invalid={Boolean(fieldErrors.bankName?.length)}
                aria-describedby={
                  fieldErrors.bankName?.length ? "bankName-error" : undefined
                }
                className={inputClassName}
              />
              {fieldErrors.bankName?.[0] ? (
                <p id="bankName-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.bankName[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="bankAccountNumber" className={labelClassName}>
                SỐ TÀI KHOẢN
              </label>
              <Input
                id="bankAccountNumber"
                name="bankAccountNumber"
                inputMode="numeric"
                value={form.bankAccountNumber}
                onChange={(event) =>
                  updateField("bankAccountNumber", event.target.value)
                }
                disabled={pending}
                maxLength={30}
                autoComplete="off"
                placeholder="0123456789"
                aria-invalid={Boolean(fieldErrors.bankAccountNumber?.length)}
                aria-describedby={
                  fieldErrors.bankAccountNumber?.length
                    ? "bankAccountNumber-hint bankAccountNumber-error"
                    : "bankAccountNumber-hint"
                }
                className={`${inputClassName} font-mono`}
              />
              <p
                id="bankAccountNumber-hint"
                className="mt-1 text-xs text-muted-foreground"
              >
                Từ 6 đến 30 chữ số, không có khoảng trắng.
              </p>
              {fieldErrors.bankAccountNumber?.[0] ? (
                <p
                  id="bankAccountNumber-error"
                  className="mt-1 text-xs text-destructive"
                >
                  {fieldErrors.bankAccountNumber[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="bankAccountHolder" className={labelClassName}>
                TÊN CHỦ TÀI KHOẢN
              </label>
              <Input
                id="bankAccountHolder"
                name="bankAccountHolder"
                value={form.bankAccountHolder}
                onChange={(event) =>
                  updateField("bankAccountHolder", event.target.value)
                }
                disabled={pending}
                maxLength={80}
                autoComplete="off"
                placeholder="Ví dụ: NGUYEN VAN A"
                aria-invalid={Boolean(fieldErrors.bankAccountHolder?.length)}
                aria-describedby={
                  fieldErrors.bankAccountHolder?.length
                    ? "bankAccountHolder-error"
                    : undefined
                }
                className={inputClassName}
              />
              {fieldErrors.bankAccountHolder?.[0] ? (
                <p
                  id="bankAccountHolder-error"
                  className="mt-1 text-xs text-destructive"
                >
                  {fieldErrors.bankAccountHolder[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="bankQrUrl" className={labelClassName}>
                URL MÃ QR CHUYỂN KHOẢN
              </label>
              <Input
                id="bankQrUrl"
                name="bankQrUrl"
                type="url"
                value={form.bankQrUrl}
                onChange={(event) => updateField("bankQrUrl", event.target.value)}
                disabled={pending}
                maxLength={500}
                autoComplete="off"
                placeholder="https://…"
                aria-invalid={Boolean(fieldErrors.bankQrUrl?.length)}
                aria-describedby={
                  fieldErrors.bankQrUrl?.length
                    ? "bankQrUrl-hint bankQrUrl-error"
                    : "bankQrUrl-hint"
                }
                className={`${inputClassName} font-mono text-xs sm:text-sm`}
              />
              <p id="bankQrUrl-hint" className="mt-1 text-xs text-muted-foreground">
                Tùy chọn. Liên kết ảnh mã QR dùng HTTP hoặc HTTPS, tối đa 500 ký tự.
              </p>
              {fieldErrors.bankQrUrl?.[0] ? (
                <p id="bankQrUrl-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.bankQrUrl[0]}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="settings-shipping-heading"
          className="border border-border bg-card"
        >
          <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              03 / VẬN CHUYỂN
            </p>
            <h2
              id="settings-shipping-heading"
              className="mt-1 font-display text-2xl font-medium sm:text-3xl"
            >
              Phí vận chuyển
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Đơn vị tính là VND, nhập số nguyên không dấu phân cách.
            </p>
          </div>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div>
              <label htmlFor="shippingFee" className={labelClassName}>
                PHÍ VẬN CHUYỂN (VND)
              </label>
              <Input
                id="shippingFee"
                name="shippingFee"
                inputMode="numeric"
                value={form.shippingFee}
                onChange={(event) => updateField("shippingFee", event.target.value)}
                disabled={pending}
                maxLength={8}
                autoComplete="off"
                placeholder="30000"
                aria-invalid={Boolean(fieldErrors.shippingFee?.length)}
                aria-describedby={
                  fieldErrors.shippingFee?.length
                    ? "shippingFee-hint shippingFee-error"
                    : "shippingFee-hint"
                }
                className={`${inputClassName} font-mono`}
              />
              <p id="shippingFee-hint" className="mt-1 text-xs text-muted-foreground">
                Số nguyên từ 0 đến 10.000.000 ₫.
                {feePreview ? (
                  <span className="mt-0.5 block text-forest">{feePreview}</span>
                ) : null}
              </p>
              {fieldErrors.shippingFee?.[0] ? (
                <p id="shippingFee-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.shippingFee[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="freeShippingThreshold" className={labelClassName}>
                NGƯỠNG MIỄN PHÍ VẬN CHUYỂN (VND)
              </label>
              <Input
                id="freeShippingThreshold"
                name="freeShippingThreshold"
                inputMode="numeric"
                value={form.freeShippingThreshold}
                onChange={(event) =>
                  updateField("freeShippingThreshold", event.target.value)
                }
                disabled={pending}
                maxLength={12}
                autoComplete="off"
                placeholder="500000"
                aria-invalid={Boolean(fieldErrors.freeShippingThreshold?.length)}
                aria-describedby={
                  fieldErrors.freeShippingThreshold?.length
                    ? "freeShippingThreshold-hint freeShippingThreshold-error"
                    : "freeShippingThreshold-hint"
                }
                className={`${inputClassName} font-mono`}
              />
              <p
                id="freeShippingThreshold-hint"
                className="mt-1 text-xs text-muted-foreground"
              >
                Ngưỡng 0 = tắt miễn phí vận chuyển. Tối đa 1.000.000.000 ₫.
                {thresholdPreviewText ? (
                  <span className="mt-0.5 block text-forest">
                    {thresholdPreviewText}
                  </span>
                ) : null}
              </p>
              {fieldErrors.freeShippingThreshold?.[0] ? (
                <p
                  id="freeShippingThreshold-error"
                  className="mt-1 text-xs text-destructive"
                >
                  {fieldErrors.freeShippingThreshold[0]}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="settings-promo-heading"
          className="border border-border bg-card"
        >
          <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              04 / KHUYẾN MÃI
            </p>
            <h2
              id="settings-promo-heading"
              className="mt-1 font-display text-2xl font-medium sm:text-3xl"
            >
              Thanh thông báo khuyến mãi
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Thanh thông báo hiển thị trên cùng cửa hàng. Để trống nội dung để ẩn
              thanh này.
            </p>
          </div>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div>
              <label htmlFor="promoNavText" className={labelClassName}>
                NỘI DUNG THÔNG BÁO
              </label>
              <Input
                id="promoNavText"
                name="promoNavText"
                value={form.promoNavText ?? ""}
                onChange={(event) => updateField("promoNavText", event.target.value)}
                disabled={pending}
                maxLength={80}
                autoComplete="off"
                placeholder="Ví dụ: Giảm 10% toàn bộ chuột gaming"
                aria-invalid={Boolean(fieldErrors.promoNavText?.length)}
                aria-describedby={
                  fieldErrors.promoNavText?.length
                    ? "promoNavText-hint promoNavText-error"
                    : "promoNavText-hint"
                }
                className={inputClassName}
              />
              <p id="promoNavText-hint" className="mt-1 text-xs text-muted-foreground">
                Tối đa 80 ký tự. Rỗng = ẩn thanh thông báo.
              </p>
              {fieldErrors.promoNavText?.[0] ? (
                <p id="promoNavText-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.promoNavText[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="promoNavHref" className={labelClassName}>
                ĐƯỜNG DẪN THÔNG BÁO
              </label>
              <Input
                id="promoNavHref"
                name="promoNavHref"
                value={form.promoNavHref}
                onChange={(event) => updateField("promoNavHref", event.target.value)}
                disabled={pending}
                maxLength={500}
                autoComplete="off"
                placeholder="/shop hoặc https://…"
                aria-invalid={Boolean(fieldErrors.promoNavHref?.length)}
                aria-describedby={
                  fieldErrors.promoNavHref?.length
                    ? "promoNavHref-hint promoNavHref-error"
                    : "promoNavHref-hint"
                }
                className={`${inputClassName} font-mono text-xs sm:text-sm`}
              />
              <p id="promoNavHref-hint" className="mt-1 text-xs text-muted-foreground">
                Tùy chọn. Link nội bộ (/shop) hoặc URL HTTP(S), tối đa 500 ký tự.
              </p>
              {fieldErrors.promoNavHref?.[0] ? (
                <p id="promoNavHref-error" className="mt-1 text-xs text-destructive">
                  {fieldErrors.promoNavHref[0]}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {formError ? (
          <p
            role="alert"
            className="border-l-2 border-destructive pl-3 text-sm text-destructive"
          >
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">
            Sau khi lưu, thay đổi được áp dụng cho chân trang, trang thanh toán và
            xác nhận đơn hàng.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={pending}
              className="min-h-11 w-full rounded-none px-4 text-xs sm:w-auto"
            >
              <RotateCcw aria-hidden="true" />
              Khôi phục
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="min-h-11 w-full rounded-none bg-forest px-5 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
            >
              {pending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Save aria-hidden="true" />
              )}
              {pending ? "Đang lưu…" : "LƯU CÀI ĐẶT"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
