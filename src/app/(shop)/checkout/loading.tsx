export default function CheckoutLoading() {
  return (
    <section
      role="status"
      aria-busy="true"
      aria-label="Đang tải trang thanh toán"
      className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20"
    >
      <div className="animate-pulse border-b border-border pb-7 sm:pb-9">
        <div className="h-3 w-36 bg-muted" />
        <div className="mt-5 h-3 w-44 bg-muted" />
        <div className="mt-3 h-12 w-56 max-w-full bg-muted" />
        <div className="mt-4 h-4 w-full max-w-2xl bg-muted" />
      </div>

      <div className="mt-7 grid animate-pulse items-start gap-10 sm:mt-9 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div className="space-y-6 sm:space-y-8">
          <div className="border border-border bg-card p-5 sm:p-8">
            <div className="h-3 w-40 bg-muted" />
            <div className="mt-3 h-8 w-56 max-w-full bg-muted" />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-12 bg-muted" />
              ))}
              <div className="h-28 bg-muted sm:col-span-2" />
              <div className="h-20 bg-muted sm:col-span-2" />
            </div>
          </div>
          <div className="border border-border bg-card p-5 sm:p-8">
            <div className="h-3 w-44 bg-muted" />
            <div className="mt-3 h-8 w-64 max-w-full bg-muted" />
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

      <span className="sr-only">Đang tải trang thanh toán…</span>
    </section>
  );
}
