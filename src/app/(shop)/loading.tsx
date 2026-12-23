export default function ShopLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Đang tải cửa hàng"
      className="mx-auto w-full max-w-7xl animate-pulse px-5 py-20 sm:px-8 sm:py-28 lg:px-10"
    >
      <p className="font-mono text-[0.65rem] tracking-[0.2em] text-muted-foreground">
        VUI LÒNG CHỜ
      </p>
      <div aria-hidden="true" className="mt-8 h-14 w-4/5 max-w-2xl bg-muted sm:h-24" />
      <div aria-hidden="true" className="mt-5 h-5 w-full max-w-lg bg-muted" />
      <div aria-hidden="true" className="mt-3 h-5 w-3/4 max-w-md bg-muted" />
      <p className="mt-8 text-sm text-muted-foreground">Đang chuẩn bị nội dung cửa hàng…</p>
    </main>
  );
}
