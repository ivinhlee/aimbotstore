"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="font-mono text-xs tracking-[0.2em] text-champagne">
        AIMBOT / QUẢN TRỊ
      </p>
      <h1 className="mt-4 text-4xl font-medium sm:text-5xl">
        Không thể tải nội dung
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Đã có lỗi xảy ra khi mở khu vực quản trị. Vui lòng thử lại sau ít phút.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex min-h-11 items-center justify-center border border-foreground bg-foreground px-5 text-xs font-semibold tracking-[0.12em] text-background transition-colors hover:bg-forest hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        THỬ TẢI LẠI
      </button>
    </section>
  );
}
