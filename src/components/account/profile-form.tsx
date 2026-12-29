"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { updateProfile } from "@/server/actions/profile";
import type { ActionResult } from "@/types/domain";

const inputClassName =
  "mt-2 block min-h-12 w-full border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60";

function FieldError({
  id,
  message,
}: {
  id: string;
  message: string | undefined;
}) {
  if (!message) return null;

  return (
    <p id={id} className="mt-1.5 text-xs leading-5 text-destructive">
      {message}
    </p>
  );
}

export function ProfileForm({
  email,
  fullName: initialFullName,
  phone: initialPhone,
}: {
  email: string;
  fullName: string;
  phone: string | null;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone ?? "");
  const [result, setResult] = useState<ActionResult<null> | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);

    startTransition(async () => {
      const response = await updateProfile({ fullName, phone });
      setResult(response);
      if (response.ok) {
        toast.success("Thông tin hồ sơ đã được cập nhật.");
      }
    });
  }

  const fullNameError =
    result?.ok === false ? result.fieldErrors?.fullName?.[0] : undefined;
  const phoneError =
    result?.ok === false ? result.fieldErrors?.phone?.[0] : undefined;

  return (
    <section aria-labelledby="profile-heading" className="max-w-3xl">
      <div className="mb-6 border-b border-border pb-4">
        <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
          THÔNG TIN CÁ NHÂN
        </p>
        <h2 id="profile-heading" className="mt-2 font-display text-3xl font-medium">
          Hồ sơ của bạn
        </h2>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="profile-email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            readOnly
            autoComplete="email"
            className={`${inputClassName} cursor-not-allowed bg-muted/40`}
          />
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
            Email đăng nhập không thể thay đổi tại đây.
          </p>
        </div>

        <div>
          <label htmlFor="profile-full-name" className="text-sm font-medium">
            Họ và tên
          </label>
          <input
            id="profile-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            disabled={pending}
            aria-invalid={Boolean(fullNameError)}
            aria-describedby={fullNameError ? "profile-full-name-error" : undefined}
            placeholder="Nguyễn Thị Ánh"
            className={inputClassName}
          />
          <FieldError id="profile-full-name-error" message={fullNameError} />
        </div>

        <div>
          <label htmlFor="profile-phone" className="text-sm font-medium">
            Số điện thoại <span className="text-muted-foreground">(không bắt buộc)</span>
          </label>
          <input
            id="profile-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            disabled={pending}
            aria-invalid={Boolean(phoneError)}
            aria-describedby={phoneError ? "profile-phone-error" : undefined}
            placeholder="Ví dụ: 0912 345 678"
            className={inputClassName}
          />
          <FieldError id="profile-phone-error" message={phoneError} />
        </div>

        {result?.ok === false ? (
          <p role="alert" className="border-l-2 border-destructive pl-3 text-sm text-destructive">
            {result.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 text-xs font-semibold tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-65"
        >
          {pending ? "ĐANG LƯU…" : "LƯU THAY ĐỔI"}
          {!pending ? <span aria-hidden="true">↗</span> : null}
        </button>
      </form>
    </section>
  );
}
