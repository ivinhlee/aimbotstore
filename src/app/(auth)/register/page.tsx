import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentUser } from "@/server/auth";

function RegisterFallback() {
  return (
    <div
      role="status"
      aria-label="Đang tải biểu mẫu đăng ký"
      aria-busy="true"
      className="animate-pulse"
    >
      <div className="h-3 w-24 bg-muted" />
      <div className="mt-5 h-12 w-64 max-w-full bg-muted" />
      <div className="mt-8 h-12 bg-muted" />
      <div className="mt-4 h-12 bg-muted" />
      <div className="mt-4 h-12 bg-muted" />
      <div className="mt-4 h-12 bg-muted" />
      <div className="mt-6 h-12 bg-forest/20" />
    </div>
  );
}

async function RegisterContent() {
  const user = await getCurrentUser();
  if (user) redirect("/account");

  return (
    <>
      <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-muted-foreground">
        BẮT ĐẦU TẠI AIMBOT
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
        Tạo tài khoản.
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Lưu lại lựa chọn của bạn và theo dõi đơn hàng thuận tiện hơn.
      </p>

      <div className="mt-8">
        <RegisterForm />
      </div>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="font-semibold text-forest underline decoration-accent/70 underline-offset-4 hover:decoration-accent focus-visible:outline-offset-4"
        >
          Đăng nhập
        </Link>
      </p>
    </>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterFallback />}>
      <RegisterContent />
    </Suspense>
  );
}
