import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CheckoutForm, type CheckoutPrefill } from "@/components/shop/checkout-form";
import { getCurrentUser } from "@/server/auth";
import { getSiteSettings } from "@/server/queries/public";
import "../purchase-theme.css";

const CHECKOUT_DESCRIPTION =
  "Hoàn tất đặt hàng aimbot: xác nhận thông tin nhận hàng, chọn phương thức thanh toán và kiểm tra lại giỏ hàng trước khi đặt.";

export const metadata: Metadata = {
  title: "Thanh toán",
  description: CHECKOUT_DESCRIPTION,
  robots: { index: false, follow: false },
};

async function CheckoutContent() {
  const [siteSettings, user] = await Promise.all([getSiteSettings(), getCurrentUser()]);

  const prefill: CheckoutPrefill | null = user
    ? {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone ?? "",
      }
    : null;

  return <CheckoutForm siteSettings={siteSettings} prefill={prefill} />;
}

function CheckoutBodyFallback() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải thông tin thanh toán"
      className="grid animate-pulse items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16"
    >
      <span className="sr-only">Đang tải thông tin thanh toán…</span>
      <div className="space-y-10">
        <div className="border border-border bg-card p-5 sm:p-8">
          <div className="h-3 w-40 bg-muted" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="h-12 bg-muted" />
            <div className="h-12 bg-muted" />
            <div className="h-12 bg-muted sm:col-span-2" />
            <div className="h-28 bg-muted sm:col-span-2" />
          </div>
        </div>
      </div>
      <div className="border border-border bg-card p-5 sm:p-7">
        <div className="h-3 w-32 bg-muted" />
        <div className="mt-7 space-y-5">
          <div className="h-14 bg-muted" />
          <div className="h-4 bg-muted" />
          <div className="h-4 bg-muted" />
          <div className="h-12 bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <section
      aria-labelledby="checkout-heading"
      className="purchase-theme mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20"
    >
      <div className="border-b border-border pb-7 sm:pb-9">
        <Link
          href="/cart"
          className="inline-flex min-h-11 items-center gap-2 text-xs tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
          QUAY LẠI GIỎ HÀNG
        </Link>
        <div className="mt-5">
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
            AIMBOT / THANH TOÁN
          </p>
          <h1
            id="checkout-heading"
            className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl"
          >
            Thanh toán
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Kiểm tra lại thông tin nhận hàng và giỏ hàng, chọn phương thức thanh toán phù hợp rồi
            hoàn tất đặt hàng.
          </p>
        </div>
      </div>

      <div className="mt-7 sm:mt-9">
        <Suspense fallback={<CheckoutBodyFallback />}>
          <CheckoutContent />
        </Suspense>
      </div>
    </section>
  );
}
