"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/server/actions/auth";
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

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult<AuthRedirect> | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    startTransition(async () => {
      const response = await signIn({ email, password, next });
      setResult(response);

      if (response.ok) {
        router.push(response.data.redirectTo);
        router.refresh();
      }
    });
  }

  const emailError = result?.ok === false ? result.fieldErrors?.email?.[0] : undefined;
  const passwordError =
    result?.ok === false ? result.fieldErrors?.password?.[0] : undefined;

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="next" value={next} />

      <div>
        <label htmlFor="login-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          disabled={pending}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? "login-email-error" : undefined}
          placeholder="ban@vidu.vn"
          className={inputClassName}
        />
        <FieldError id="login-email-error" message={emailError} />
      </div>

      <div>
        <label htmlFor="login-password" className="text-sm font-medium">
          Mật khẩu
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={pending}
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? "login-password-error" : undefined}
          placeholder="Nhập mật khẩu của bạn"
          className={inputClassName}
        />
        <FieldError id="login-password-error" message={passwordError} />
      </div>

      {result?.ok === false && (
        <p role="alert" className="border-l-2 border-destructive pl-3 text-sm text-destructive">
          {result.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex min-h-12 w-full items-center justify-center gap-3 bg-forest px-5 text-xs font-semibold tracking-[0.16em] text-primary-foreground transition-colors hover:bg-obsidian focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-65"
      >
        {pending ? "ĐANG XÁC THỰC…" : "ĐĂNG NHẬP"}
        {!pending && <span aria-hidden="true">↗</span>}
      </button>
      <p className="text-center font-mono text-[0.65rem] leading-5 text-muted-foreground">
        BẢO MẬT TÀI KHOẢN · AIMBOT
      </p>
    </form>
  );
}
