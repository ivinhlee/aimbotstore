import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format/date";
import { getEditorialPost } from "@/server/queries/public";

type EditorialPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: EditorialPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getEditorialPost(slug);
  if (!post) return { title: "Bài viết" };
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/editorial/${slug}` },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      siteName: "aimbot",
      url: `/editorial/${slug}`,
      title: post.title,
      description: post.excerpt ?? undefined,
    },
  };
}

export default async function EditorialPage({ params }: EditorialPageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={null}>
      <EditorialBody slug={slug} />
    </Suspense>
  );
}

async function EditorialBody({ slug }: { slug: string }) {
  const post = await getEditorialPost(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <nav aria-label="Về trang chủ">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          ← VỀ TRANG CHỦ
        </Link>
      </nav>
      <header className="mt-8">
        <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
          {formatDate(post.publishedAt)}
        </p>
        <h1 className="mt-3 font-display text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-foreground sm:text-5xl">
          {post.title}
        </h1>
        {post.excerpt?.trim() ? (
          <p className="mt-5 text-base leading-8 text-muted-foreground">{post.excerpt}</p>
        ) : null}
      </header>
      {post.coverUrl ? (
        <div className="relative mt-10 aspect-[16/9] overflow-hidden border border-border bg-muted">
          <Image src={post.coverUrl} alt={post.title} fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      ) : null}
      <div className="mt-10 space-y-5 text-[0.95rem] leading-8 text-foreground/90">
        <MarkdownBody body={post.body} />
      </div>
    </article>
  );
}

// Markdown tối giản: đoạn trống tách block; block bắt đầu "## "/"### " → heading;
// dòng "- " liên tiếp → ul; dòng "1. " liên tiếp → ol; còn lại → đoạn văn.
function MarkdownBody({ body }: { body: string }) {
  const blocks = body.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((block, index) => {
        if (block.startsWith("### ")) {
          return (
            <h3 key={index} className="pt-4 font-display text-2xl font-medium tracking-[-0.01em] text-foreground">
              {block.slice(4)}
            </h3>
          );
        }
        if (block.startsWith("## ")) {
          return (
            <h2 key={index} className="pt-4 font-display text-3xl font-medium tracking-[-0.02em] text-foreground">
              {block.slice(3)}
            </h2>
          );
        }
        const lines = block.split("\n").map((line) => line.trim());
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index} role="list" className="list-disc space-y-2 pl-6">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((line) => /^\d+\.\s/.test(line))) {
          return (
            <ol key={index} className="list-decimal space-y-2 pl-6">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.replace(/^\d+\.\s/, ""))}</li>
              ))}
            </ol>
          );
        }
        return <p key={index}>{renderInline(block)}</p>;
      })}
    </>
  );
}

// Inline: **bold**, [text](href) — không có HTML. Text hiển thị dạng thuần (không tháo **/[).
function renderInline(text: string) {
  const parts: React.ReactNode[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[1] !== undefined) {
      parts.push(
        <strong key={match.index} className="font-semibold text-foreground">
          {match[1]}
        </strong>,
      );
    } else {
      const href = match[3] ?? "";
      const safe = href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
      parts.push(
        safe ? (
          <Link
            key={match.index}
            href={href}
            className="text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {match[2]}
          </Link>
        ) : (
          match[2]
        ),
      );
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}
