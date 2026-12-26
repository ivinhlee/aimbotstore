"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ImageOff, LoaderCircle, Save, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { editorialPostInputSchema } from "@/lib/validators/content";
import { slugify } from "@/lib/validators/common";
import {
  deleteEditorialPost,
  upsertEditorialPost,
} from "@/server/actions/admin-content";
import { uploadMedia } from "@/server/actions/upload";
import type { AdminEditorialPost } from "@/types/domain";

type FieldErrors = Record<string, string[]>;

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";

function getFieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") continue;
    (fieldErrors[field] ??= []).push(issue.message);
  }
  return fieldErrors;
}

export function EditorialForm({ post }: { post?: AdminEditorialPost }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [coverPath, setCoverPath] = useState<string | null>(post?.coverPath ?? null);
  const [coverUrl, setCoverUrl] = useState<string | null>(post?.coverUrl ?? null);
  const [status, setStatus] = useState<"draft" | "published">(post?.status ?? "draft");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugEdited) setSlug(slugify(value));
    setFieldErrors((current) => ({ ...current, title: [], slug: [] }));
  }

  function handleUpload(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", "editorial");
    setIsUploading(true);
    startTransition(async () => {
      try {
        const result = await uploadMedia(formData);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors((current) => ({ ...current, ...result.fieldErrors }));
          toast.error(result.error);
          return;
        }
        setCoverPath(result.data.storagePath);
        setCoverUrl(result.data.url);
        toast.success("Đã tải ảnh bìa lên.");
      } catch {
        toast.error("Không thể tải ảnh lên. Vui lòng thử lại.");
      } finally {
        setIsUploading(false);
      }
    });
  }

  function handleSubmit(nextStatus: "draft" | "published") {
    const parsed = editorialPostInputSchema.safeParse({
      ...(post ? { id: post.id } : {}),
      slug,
      title,
      excerpt,
      body,
      coverPath,
      status: nextStatus,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      toast.error("Vui lòng kiểm tra lại thông tin bài viết.");
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await upsertEditorialPost(parsed.data);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          if (result.code === "SLUG_TAKEN") {
            setFieldErrors((current) => ({
              ...current,
              slug: ["Đường dẫn (slug) đã được sử dụng. Vui lòng chọn slug khác."],
            }));
          }
          toast.error(result.error);
          return;
        }
        toast.success(
          nextStatus === "published" ? "Đã xuất bản bài viết." : "Đã lưu bài nháp.",
        );
        if (!post) {
          router.push("/admin/editorial");
        }
        router.refresh();
      } catch {
        toast.error("Không thể lưu bài viết. Vui lòng thử lại.");
      }
    });
  }

  function handleDelete() {
    if (!post) return;
    const confirmed = window.confirm(
      `Xóa bài viết “${post.title}”? Thao tác này không thể hoàn tác.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await deleteEditorialPost(post.id);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success("Đã xóa bài viết.");
        router.push("/admin/editorial");
        router.refresh();
      } catch {
        toast.error("Không thể xóa bài viết. Vui lòng thử lại.");
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / BÀI VIẾT
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            {post ? "Chỉnh sửa bài viết" : "Bài viết mới"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Nội dung dùng Markdown tối giản: ## Tiêu đề mục, **in đậm**, *in nghiêng*
            và - danh sách. Không hỗ trợ HTML.
          </p>
        </div>
        {post && post.status === "published" ? (
          <Link
            href={`/editorial/${post.slug}`}
            className="inline-flex min-h-11 w-fit items-center border border-border px-4 text-xs font-semibold tracking-wide transition-colors hover:border-forest hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            XEM TRÊN CỬA HÀNG
          </Link>
        ) : null}
      </header>

      <form
        className="mt-8 space-y-8"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit(status);
        }}
        noValidate
        aria-busy={pending || isUploading}
      >
        <section aria-labelledby="editorial-content-heading" className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              01 / NỘI DUNG
            </p>
            <h2 id="editorial-content-heading" className="mt-1 font-display text-2xl font-medium sm:text-3xl">
              Bài viết
            </h2>
          </div>
          <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
            <div>
              <label htmlFor="editorial-title" className={labelClassName}>TIÊU ĐỀ</label>
              <Input
                id="editorial-title"
                value={title}
                onChange={(event) => handleTitleChange(event.target.value)}
                autoComplete="off"
                required
                maxLength={120}
                placeholder="Ví dụ: Hướng dẫn chọn chuột gaming"
                aria-invalid={Boolean(fieldErrors.title?.length)}
                aria-describedby={fieldErrors.title?.length ? "editorial-title-error" : undefined}
                className={inputClassName}
              />
              {fieldErrors.title?.[0] ? <p id="editorial-title-error" className="mt-1 text-xs text-destructive">{fieldErrors.title[0]}</p> : null}
            </div>
            <div>
              <label htmlFor="editorial-slug" className={labelClassName}>ĐƯỜNG DẪN (SLUG)</label>
              <Input
                id="editorial-slug"
                value={slug}
                onChange={(event) => {
                  setSlug(event.target.value);
                  setSlugEdited(true);
                  setFieldErrors((current) => ({ ...current, slug: [] }));
                }}
                autoComplete="off"
                required
                maxLength={120}
                placeholder="huong-dan-chon-chuot-gaming"
                aria-invalid={Boolean(fieldErrors.slug?.length)}
                aria-describedby={
                  fieldErrors.slug?.length
                    ? "editorial-slug-hint editorial-slug-error"
                    : "editorial-slug-hint"
                }
                className={`${inputClassName} font-mono`}
              />
              <p id="editorial-slug-hint" className="mt-1 text-xs text-muted-foreground">
                Tự động gợi ý từ tiêu đề; có thể sửa. Chỉ chữ thường, số và dấu gạch nối.
              </p>
              {fieldErrors.slug?.[0] ? (
                <p id="editorial-slug-error" className="mt-1 text-xs text-destructive">{fieldErrors.slug[0]}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="editorial-excerpt" className={labelClassName}>TÓM TẮT <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></label>
              <Textarea
                id="editorial-excerpt"
                value={excerpt}
                onChange={(event) => {
                  setExcerpt(event.target.value);
                  setFieldErrors((current) => ({ ...current, excerpt: [] }));
                }}
                maxLength={300}
                rows={2}
                placeholder="Mô tả ngắn hiển thị ở dải bài viết trang chủ…"
                aria-invalid={Boolean(fieldErrors.excerpt?.length)}
                aria-describedby={fieldErrors.excerpt?.length ? "editorial-excerpt-error" : undefined}
                className="mt-1.5 min-h-16 rounded-none border-border text-sm focus-visible:ring-forest/30"
              />
              {fieldErrors.excerpt?.[0] ? <p id="editorial-excerpt-error" className="mt-1 text-xs text-destructive">{fieldErrors.excerpt[0]}</p> : null}
            </div>
            <div>
              <label htmlFor="editorial-body" className={labelClassName}>NỘI DUNG (MARKDOWN TỐI GIẢN)</label>
              <Textarea
                id="editorial-body"
                value={body}
                onChange={(event) => {
                  setBody(event.target.value);
                  setFieldErrors((current) => ({ ...current, body: [] }));
                }}
                required
                maxLength={20_000}
                rows={14}
                placeholder={"## Mở đầu\n\nNội dung bài viết…\n\n## Kết luận\n\n- Điểm một\n- Điểm hai"}
                aria-invalid={Boolean(fieldErrors.body?.length)}
                aria-describedby={
                  fieldErrors.body?.length
                    ? "editorial-body-hint editorial-body-error"
                    : "editorial-body-hint"
                }
                className="mt-1.5 min-h-72 rounded-none border-border font-mono text-[0.82rem] leading-6 focus-visible:ring-forest/30"
              />
              <p id="editorial-body-hint" className="mt-1 text-xs text-muted-foreground">
                Hỗ trợ: ## Tiêu đề mục · **in đậm** · *in nghiêng* · - danh sách. Không
                dùng HTML. Tối đa 20.000 ký tự.
              </p>
              {fieldErrors.body?.[0] ? (
                <p id="editorial-body-error" className="mt-1 text-xs text-destructive">{fieldErrors.body[0]}</p>
              ) : null}
            </div>
          </div>
        </section>

        <section aria-labelledby="editorial-publish-heading" className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              02 / ẢNH BÌA &amp; XUẤT BẢN
            </p>
            <h2 id="editorial-publish-heading" className="mt-1 font-display text-2xl font-medium sm:text-3xl">
              Ảnh bìa và trạng thái
            </h2>
          </div>
          <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
            <div>
              <span className={labelClassName}>ẢNH BÌA <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></span>
              <div className="mt-1.5 flex min-h-20 items-center gap-3 border border-border bg-background p-2.5">
                {coverUrl ? (
                  <div className="relative aspect-[16/9] w-28 shrink-0 overflow-hidden border border-border bg-muted/40">
                    <Image src={coverUrl} alt="Xem trước ảnh bìa" fill sizes="128px" className="object-cover" />
                  </div>
                ) : (
                  <div className="flex size-14 shrink-0 items-center justify-center border border-dashed border-border bg-muted/30">
                    <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="editorial-cover"
                    className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
                  >
                    {isUploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
                    {isUploading ? "Đang tải ảnh…" : coverUrl ? "Đổi ảnh" : "Chọn ảnh"}
                  </label>
                  <input
                    id="editorial-cover"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onInput={handleUpload}
                    disabled={pending || isUploading}
                    className="sr-only"
                    aria-describedby={fieldErrors.file?.[0] ? "editorial-cover-error" : undefined}
                  />
                  <p className="mt-1 text-[0.68rem] leading-4 text-muted-foreground">JPEG, PNG hoặc WebP · tối đa 5 MB</p>
                </div>
                {coverUrl ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setCoverPath(null);
                      setCoverUrl(null);
                      setFieldErrors((current) => ({ ...current, coverPath: [] }));
                    }}
                    disabled={pending || isUploading}
                    aria-label="Gỡ ảnh bìa"
                    className="size-10 shrink-0 rounded-none"
                  >
                    <X aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
              {fieldErrors.file?.[0] ? <p id="editorial-cover-error" className="mt-1 text-xs text-destructive">{fieldErrors.file[0]}</p> : null}
              {fieldErrors.coverPath?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.coverPath[0]}</p> : null}
            </div>

            <div>
              <label htmlFor="editorial-status" className={labelClassName}>TRẠNG THÁI</label>
              <select
                id="editorial-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value === "published" ? "published" : "draft");
                  setFieldErrors((current) => ({ ...current, status: [] }));
                }}
                disabled={pending || isUploading}
                aria-invalid={Boolean(fieldErrors.status?.length)}
                aria-describedby={fieldErrors.status?.length ? "editorial-status-error" : undefined}
                className={`${inputClassName} block w-full px-3 text-foreground outline-none focus-visible:border-ring focus-visible:ring-2`}
              >
                <option value="draft">Nháp (chưa công khai)</option>
                <option value="published">Đã xuất bản</option>
              </select>
              {fieldErrors.status?.[0] ? (
                <p id="editorial-status-error" className="mt-1 text-xs text-destructive">{fieldErrors.status[0]}</p>
              ) : (
                <p className="mt-1 text-xs text-muted-foreground">
                  Bài nháp chỉ hiển thị trong quản trị; xuất bản lần đầu ghi ngày đăng.
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          {post ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              disabled={pending || isUploading}
              className="min-h-11 w-full rounded-none border-destructive/40 px-4 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
            >
              <Trash2 aria-hidden="true" />
              XÓA BÀI VIẾT
            </Button>
          ) : (
            <p className="text-xs leading-5 text-muted-foreground">
              Bài nháp được lưu an toàn; xuất bản khi nội dung đã sẵn sàng.
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSubmit("draft")}
              disabled={pending || isUploading}
              className="min-h-11 w-full rounded-none px-4 text-xs sm:w-auto"
            >
              LƯU NHÁP
            </Button>
            <Button
              type="button"
              onClick={() => handleSubmit("published")}
              disabled={pending || isUploading}
              className="min-h-11 w-full rounded-none bg-forest px-5 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
            >
              {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Save aria-hidden="true" />}
              {pending ? "Đang lưu…" : "XUẤT BẢN"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
