import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/shop/section-heading";
import { formatDate } from "@/lib/format/date";
import type { EditorialCard } from "@/types/domain";

export function EditorialStrip({ posts }: { posts: EditorialCard[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="home-editorial-heading" className="border-b border-border py-14 sm:py-20">
      <SectionHeading
        id="home-editorial-heading"
        eyebrow="TUYÊN BIỂU"
        title="Góc nhìn & câu chuyện"
        description="Những ghi chép ngắn về thiết bị, thói quen chơi và cách chọn gear phù hợp."
      />
      <ul
        role="list"
        className="mt-9 grid grid-cols-1 gap-x-6 gap-y-10 sm:mt-11 sm:grid-cols-2 lg:grid-cols-3"
      >
        {posts.map((post) => (
          <li key={post.slug} className="h-full">
            <article className="group flex h-full flex-col">
              <Link
                href={`/editorial/${post.slug}`}
                className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <div className="relative aspect-[16/10] overflow-hidden border border-border bg-muted transition-colors group-hover:border-champagne">
                  {post.coverUrl ? (
                    <Image
                      src={post.coverUrl}
                      alt={post.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : null}
                </div>
                <p className="mt-4 font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
                  {formatDate(post.publishedAt)}
                </p>
                <h3 className="mt-2 font-display text-[1.7rem] leading-snug font-medium tracking-[-0.01em] text-foreground transition-colors group-hover:text-primary">
                  {post.title}
                </h3>
                {post.excerpt?.trim() ? (
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-muted-foreground">{post.excerpt}</p>
                ) : null}
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 group-hover:underline">
                  Đọc bài viết
                  <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
                </span>
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
