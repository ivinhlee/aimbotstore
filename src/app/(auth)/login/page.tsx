import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/server/auth";
import { safeRedirectPath } from "@/lib/validators/common";

type LoginSearchParams = Promise<{
  next?: string | string[];
}>;

function LoginFallback() {
  return (
    <div
      role="status"
      aria-label="Đang tải biểu mẫu đăng nhập"
      aria-busy="true"
      className="animate-pulse"
    >
      <div className="h-3 w-24 bg-muted" />
      <div className="mt-5 h-12 w-64 max-w-full bg-muted" />
      <div className="mt-8 h-12 bg-muted" />
      <div className="mt-4 h-12 bg-muted" />
      <div className="mt-6 h-12 bg-forest/20" />
    </div>
  );
}

async function LoginContent({ searchParams }: { searchParams: LoginSearchParams }) {
  const user = await getCurrentUser();
  if (user) redirect("/account");

  const params = await searchParams;
  const next = safeRedirectPath(params.next, "/account");

  return (
    <>
      <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-muted-foreground">
        TÀI KHOẢN CỦA BẠN
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
        Chào mừng trở lại.
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Đăng nhập để tiếp tục hành trình của bạn.
      </p>

      <div className="mt-8">
        <LoginForm next={next} />
      </div>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{" "}
        <Link
          href="/register"
          className="font-semibold text-forest underline decoration-accent/70 underline-offset-4 hover:decoration-accent focus-visible:outline-offset-4"
        >
          Tạo tài khoản
        </Link>
      </p>
    </>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: LoginSearchParams;
}) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
