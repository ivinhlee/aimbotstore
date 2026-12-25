import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Newspaper, Pencil, Plus } from "lucide-react";
import { Toaster } from "sonner";
import { formatDateTime } from "@/lib/format/date";
import { getAdminEditorialPosts } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Bài viết",
  description: "Quản lý bài viết editorial của aimbot.",
  robots: { index: false, follow: false },
};

function EditorialLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
      role="status"
      aria-busy="true"
      aria-label="Đang tải bài viết"
    >
      <div className="h-28 animate-pulse border-b border-border bg-muted/30" />
      <div className="mt-6 h-72 animate-pulse border border-border bg-muted/30" />
      <span className="sr-only">Đang tải…</span>
    </div>
  );
}

export default function AdminEditorialPage() {
  return (
    <>
      <Toaster position="top-right" />
      <Suspense fallback={<EditorialLoading />}>
        <AdminEditorialContent />
      </Suspense>
    </>
  );
}

async function AdminEditorialContent() {
  const posts = await getAdminEditorialPosts();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / QUẢN TRỊ CỬA HÀNG
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Bài viết
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Bài viết editorial hiển thị ở dải bài viết trang chủ và trang chi tiết.
          </p>
        </div>
        <Link
          href="/admin/editorial/new"
          className="inline-flex min-h-11 w-fit items-center justify-center gap-2 bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory transition-colors hover:bg-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Plus aria-hidden="true" className="size-4" />
          BÀI VIẾT MỚI
        </Link>
      </header>

      <section className="mt-7" aria-labelledby="editorial-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              KHO NỘI DUNG
            </p>
            <h2 id="editorial-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách bài viết
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {posts.length.toLocaleString("vi-VN")} bài viết
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <Newspaper aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">Chưa có bài viết</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Viết bài đầu tiên về gear, hướng dẫn chọn thiết bị hoặc câu chuyện
              thương hiệu.
            </p>
            <Link
              href="/admin/editorial/new"
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 bg-forest px-4 text-xs font-semibold tracking-wide text-ivory transition-colors hover:bg-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden="true" className="size-4" />
              VIẾT BÀI ĐẦU TIÊN
            </Link>
          </div>
        ) : (
          <ul aria-label="Danh sách bài viết" className="divide-y divide-border border border-border bg-card">
            {posts.map((post) => (
              <li key={post.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-medium sm:text-lg">{post.title}</h3>
                      <span
                        className={`inline-flex min-h-6 items-center border px-2 text-xs ${
                          post.status === "published"
                            ? "border-forest/30 bg-forest/10 text-forest"
                            : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {post.status === "published" ? "Đã xuất bản" : "Nháp"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[0.65rem] text-muted-foreground">
                      /editorial/{post.slug}
                    </p>
                    <p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">
                      Cập nhật {formatDateTime(post.updatedAt)}
                      {post.publishedAt ? ` · Đăng ${formatDateTime(post.publishedAt)}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 border-t border-border/70 pt-3 sm:border-t-0 sm:pt-0">
                    <Link
                      href={`/admin/editorial/${post.id}`}
                      className="inline-flex min-h-10 items-center justify-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                      Sửa
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
