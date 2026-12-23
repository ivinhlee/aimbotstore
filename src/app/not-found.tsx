import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full max-w-2xl text-center">
        <p className="font-mono text-xs tracking-[0.24em] text-muted-foreground">
          404 / KHÔNG TÌM THẤY
        </p>
        <h1 className="mt-5 text-5xl leading-tight font-medium tracking-tight sm:text-7xl">
          Trang này chưa được tìm thấy.
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
          Có thể đường dẫn đã thay đổi hoặc trang bạn đang tìm không còn ở đây.
          Hãy quay về cửa hàng để tiếp tục khám phá.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center border border-primary bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-ring"
          >
            Về trang chủ
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center justify-center border border-border px-6 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-ring"
          >
            Khám phá cửa hàng
          </Link>
        </div>
      </div>
    </main>
  );
}
