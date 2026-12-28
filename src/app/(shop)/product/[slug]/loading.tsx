import { Skeleton } from "@/components/ui/skeleton";

export default function ProductLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải thông tin sản phẩm"
      className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10"
    >
      <span className="sr-only">Đang tải thông tin sản phẩm, vui lòng chờ…</span>

      <div aria-hidden="true" className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-3.5 w-16 rounded-none" />
        <Skeleton className="h-3.5 w-3 rounded-none" />
        <Skeleton className="h-3.5 w-20 rounded-none" />
        <Skeleton className="h-3.5 w-3 rounded-none" />
        <Skeleton className="h-3.5 w-24 rounded-none" />
      </div>

      <div
        aria-hidden="true"
        className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16"
      >
        <div className="lg:col-span-7">
          <Skeleton className="aspect-square w-full rounded-none" />
          <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="aspect-square w-full rounded-none" />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton className="h-3.5 w-20 rounded-none" />
            <Skeleton className="h-3.5 w-24 rounded-none" />
          </div>
          <Skeleton className="mt-6 h-12 w-5/6 rounded-none sm:h-16" />
          <Skeleton className="mt-3 h-12 w-2/3 rounded-none sm:h-14" />
          <Skeleton className="mt-6 h-7 w-40 rounded-none" />
          <Skeleton className="mt-4 h-4 w-28 rounded-none" />
          <Skeleton className="mt-8 h-3 w-24 rounded-none" />
          <div className="mt-3 flex gap-2">
            <Skeleton className="h-11 w-20 rounded-none" />
            <Skeleton className="h-11 w-24 rounded-none" />
            <Skeleton className="h-11 w-16 rounded-none" />
          </div>
          <Skeleton className="mt-8 h-12 w-full max-w-44 rounded-none" />
          <Skeleton className="mt-4 h-12 w-full rounded-none" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-14 grid gap-10 border-t border-border pt-10 sm:mt-20 sm:pt-14 lg:grid-cols-12 lg:gap-12 xl:gap-16"
      >
        <div className="lg:col-span-7">
          <Skeleton className="h-3 w-16 rounded-none" />
          <Skeleton className="mt-4 h-9 w-48 rounded-none" />
          <Skeleton className="mt-5 h-4 w-full rounded-none" />
          <Skeleton className="mt-3 h-4 w-11/12 rounded-none" />
          <Skeleton className="mt-3 h-4 w-4/5 rounded-none" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-3 w-16 rounded-none" />
          <Skeleton className="mt-4 h-9 w-56 rounded-none" />
          <div className="mt-6 space-y-3 border-t border-border pt-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-6 border-b border-border pb-3"
              >
                <Skeleton className="h-3.5 w-24 rounded-none" />
                <Skeleton className="h-3.5 w-28 rounded-none" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-14 border-t border-border pt-10 sm:mt-20 sm:pt-14"
      >
        <Skeleton className="h-3 w-24 rounded-none" />
        <Skeleton className="mt-4 h-9 w-56 rounded-none" />
        <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-7">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index}>
              <Skeleton className="aspect-square w-full rounded-none" />
              <Skeleton className="mt-4 h-3 w-16 rounded-none" />
              <Skeleton className="mt-2 h-5 w-4/5 rounded-none" />
              <Skeleton className="mt-3 h-4 w-24 rounded-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
