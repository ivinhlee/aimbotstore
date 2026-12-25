export default function EditorialLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải bài viết"
      className="mx-auto w-full max-w-3xl animate-pulse px-5 py-14 sm:px-8 sm:py-20"
    >
      <div className="h-3 w-24 bg-muted" />
      <div className="mt-4 h-12 w-3/4 bg-muted" />
      <div className="mt-8 aspect-[16/9] w-full bg-muted" />
      <div className="mt-10 space-y-4">
        <div className="h-4 w-full bg-muted" />
        <div className="h-4 w-5/6 bg-muted" />
        <div className="h-4 w-2/3 bg-muted" />
      </div>
    </div>
  );
}
