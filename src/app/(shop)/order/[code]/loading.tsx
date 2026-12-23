export default function OrderLoading() {
  return (
    <section
      className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải thông tin đơn hàng"
    >
      <div className="animate-pulse border-b border-border pb-7">
        <div className="h-3 w-36 bg-muted" />
        <div className="mt-5 h-12 max-w-xl bg-muted" />
        <div className="mt-4 h-4 max-w-2xl bg-muted" />
      </div>
      <div className="mt-8 border border-border p-5 sm:p-8">
        <div className="h-5 w-48 bg-muted" />
        <div className="mt-7 space-y-5">
          <div className="h-14 bg-muted" />
          <div className="h-14 bg-muted" />
          <div className="h-14 bg-muted" />
        </div>
      </div>
      <span className="sr-only">Đang tải đơn hàng, vui lòng chờ.</span>
    </section>
  );
}
