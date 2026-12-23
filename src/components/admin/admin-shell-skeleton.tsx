export function AdminShellSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang xác minh quyền quản trị"
      className="min-h-screen bg-background"
    >
      <div className="hidden min-h-screen lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="border-r border-white/10 bg-obsidian p-6">
          <div className="animate-pulse">
            <div className="h-10 w-36 bg-white/10" />
            <div className="mt-12 space-y-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-11 bg-white/10" />
              ))}
            </div>
          </div>
        </aside>
        <div className="animate-pulse">
          <div className="h-16 border-b border-border bg-card" />
          <div className="p-8">
            <div className="h-10 w-72 bg-muted" />
            <div className="mt-8 grid grid-cols-3 gap-4">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-32 border border-border bg-card" />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="animate-pulse lg:hidden">
        <div className="h-16 bg-obsidian" />
        <div className="h-12 border-b border-border bg-card" />
        <div className="space-y-4 p-5">
          <div className="h-10 w-56 bg-muted" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-28 border border-border bg-card" />
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only">Đang xác minh quyền quản trị…</span>
    </div>
  );
}
