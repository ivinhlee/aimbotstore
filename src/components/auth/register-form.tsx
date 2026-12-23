"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/server/actions/auth";
import type { ActionResult } from "@/types/domain";

type AuthRedirect = { redirectTo: string };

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

export function RegisterForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult<AuthRedirect> | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") ?? "");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    startTransition(async () => {
      const response = await signUp({ fullName, email, password, confirmPassword });
      setResult(response);

      if (response.ok) {
        router.push(response.data.redirectTo);
        router.refresh();
      }
    });
  }

  const fieldErrors = result?.ok === false ? result.fieldErrors : undefined;

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="register-full-name" className="text-sm font-medium">
          Họ và tên
        </label>
        <input
          id="register-full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          disabled={pending}
          aria-invalid={Boolean(fieldErrors?.fullName?.[0])}
          aria-describedby={fieldErrors?.fullName?.[0] ? "register-name-error" : undefined}
          placeholder="Nguyễn Minh Anh"
          className={inputClassName}
        />
        <FieldError id="register-name-error" message={fieldErrors?.fullName?.[0]} />
      </div>

      <div>
        <label htmlFor="register-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          disabled={pending}
          aria-invalid={Boolean(fieldErrors?.email?.[0])}
          aria-describedby={fieldErrors?.email?.[0] ? "register-email-error" : undefined}
          placeholder="ban@vidu.vn"
          className={inputClassName}
        />
        <FieldError id="register-email-error" message={fieldErrors?.email?.[0]} />
      </div>

      <div>
        <label htmlFor="register-password" className="text-sm font-medium">
          Mật khẩu
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          disabled={pending}
          aria-invalid={Boolean(fieldErrors?.password?.[0])}
          aria-describedby={fieldErrors?.password?.[0] ? "register-password-error" : undefined}
          placeholder="Tối thiểu 8 ký tự"
          className={inputClassName}
        />
        <FieldError id="register-password-error" message={fieldErrors?.password?.[0]} />
      </div>

      <div>
        <label htmlFor="register-confirm-password" className="text-sm font-medium">
          Xác nhận mật khẩu
        </label>
        <input
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          disabled={pending}
          aria-invalid={Boolean(fieldErrors?.confirmPassword?.[0])}
          aria-describedby={
            fieldErrors?.confirmPassword?.[0] ? "register-confirm-password-error" : undefined
          }
          placeholder="Nhập lại mật khẩu"
          className={inputClassName}
        />
        <FieldError
          id="register-confirm-password-error"
          message={fieldErrors?.confirmPassword?.[0]}
        />
      </div>

      {result?.ok === false && (
        <p role="alert" className="border-l-2 border-destructive pl-3 text-sm text-destructive">
          {result.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 flex min-h-12 w-full items-center justify-center gap-3 bg-forest px-5 text-xs font-semibold tracking-[0.16em] text-primary-foreground transition-colors hover:bg-obsidian focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-65"
      >
        {pending ? "ĐANG TẠO TÀI KHOẢN…" : "TẠO TÀI KHOẢN"}
        {!pending && <span aria-hidden="true">↗</span>}
      </button>
      <p className="text-center text-xs leading-5 text-muted-foreground">
        Tạo tài khoản không yêu cầu số điện thoại.
      </p>
    </form>
  );
}
