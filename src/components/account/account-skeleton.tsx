export function AccountSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Đang tải khu vực tài khoản"
      className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10"
    >
      <div className="animate-pulse">
        <div className="h-3 w-36 bg-muted" />
        <div className="mt-4 h-10 w-64 max-w-full bg-muted sm:h-12" />
        <div className="mt-3 h-4 w-80 max-w-full bg-muted" />
        <div className="mt-8 flex gap-3 border-b border-border pb-4">
          <div className="h-10 w-32 bg-muted" />
          <div className="h-10 w-28 bg-muted" />
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="h-24 border border-border bg-muted/40" />
          <div className="h-24 border border-border bg-muted/40" />
          <div className="h-24 border border-border bg-muted/40 sm:col-span-2" />
        </div>
      </div>
      <span className="sr-only">Đang tải…</span>
    </section>
  );
}
