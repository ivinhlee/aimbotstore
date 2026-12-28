import { Skeleton } from "@/components/ui/skeleton";

export default function ShopLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải cửa hàng"
      className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10"
    >
      <span className="sr-only">Đang tải danh sách sản phẩm và bộ lọc…</span>

      <div aria-hidden="true" className="border-b border-border pb-8 sm:pb-10">
        <p className="flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.22em] text-muted-foreground sm:text-xs">
          <span className="h-px w-8 bg-champagne" />
          AIMBOT / CỬA HÀNG
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.75rem,8vw,5rem)] leading-[0.98] font-medium tracking-[-0.03em] text-foreground">
          Cửa hàng
        </h1>
        <Skeleton className="mt-6 h-4 w-full max-w-2xl rounded-none" />
        <Skeleton className="mt-2.5 h-4 w-4/5 max-w-xl rounded-none" />
        <Skeleton className="mt-2.5 h-4 w-3/5 max-w-md rounded-none" />
      </div>

      <div
        aria-hidden="true"
        className="mt-8 border-y border-border bg-card px-4 py-5 sm:px-6 sm:py-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-6">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-24 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-3 w-16 rounded-none" />
            <Skeleton className="mt-3 h-11 w-full rounded-none" />
          </div>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <Skeleton className="h-11 flex-1 rounded-none" />
            <Skeleton className="h-11 w-28 rounded-none" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-8 flex items-center justify-between gap-4 border-b border-border pb-4"
      >
        <Skeleton className="h-4 w-32 rounded-none" />
        <Skeleton className="h-4 w-24 rounded-none" />
      </div>

      <div
        aria-hidden="true"
        className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index}>
            <Skeleton className="aspect-square w-full rounded-none" />
            <Skeleton className="mt-4 h-3 w-16 rounded-none" />
            <Skeleton className="mt-2 h-5 w-4/5 rounded-none" />
            <Skeleton className="mt-3 h-4 w-24 rounded-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
