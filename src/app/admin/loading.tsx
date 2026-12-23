export default function AdminLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Đang tải bảng điều khiển"
      className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10"
    >
      <div className="animate-pulse">
        <div className="h-3 w-36 bg-muted" />
        <div className="mt-4 h-10 w-72 max-w-full bg-muted sm:h-12" />
        <div className="mt-3 h-4 w-80 max-w-full bg-muted" />
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-32 border border-border bg-card" />
          ))}
        </div>
        <div className="mt-8 h-72 border border-border bg-card" />
      </div>
      <span className="sr-only">Đang tải…</span>
    </section>
  );
}
