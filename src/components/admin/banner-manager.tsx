"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ImageOff, LoaderCircle, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatDateTime } from "@/lib/format/date";
import { bannerInputSchema } from "@/lib/validators/content";
import { deleteBanner, upsertBanner } from "@/server/actions/admin-content";
import { uploadMedia } from "@/server/actions/upload";

type AdminBanner = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  imagePath: string;
  href: string | null;
  sortOrder: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
};

type FieldErrors = Record<string, string[]>;

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";

function toDatetimeLocal(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getFieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") continue;
    (fieldErrors[field] ??= []).push(issue.message);
  }
  return fieldErrors;
}

export function BannerManager({ banners }: { banners: AdminBanner[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [active, setActive] = useState<AdminBanner | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [href, setHref] = useState("");
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function openForm(banner: AdminBanner | null) {
    setActive(banner);
    setTitle(banner?.title ?? "");
    setSubtitle(banner?.subtitle ?? "");
    setHref(banner?.href ?? "");
    setImagePath(banner?.imagePath ?? null);
    setImageUrl(banner?.imageUrl ?? null);
    setSortOrder(String(banner?.sortOrder ?? 0));
    setIsActive(banner?.isActive ?? true);
    setStartsAt(toDatetimeLocal(banner?.startsAt ?? null));
    setEndsAt(toDatetimeLocal(banner?.endsAt ?? null));
    setFieldErrors({});
    setDialogOpen(true);
  }

  function handleUpload(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", "banners");
    setIsUploading(true);
    startTransition(async () => {
      try {
        const result = await uploadMedia(formData);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors((current) => ({ ...current, ...result.fieldErrors }));
          toast.error(result.error);
          return;
        }
        setImagePath(result.data.storagePath);
        setImageUrl(result.data.url);
        toast.success("Đã tải ảnh banner lên.");
      } catch {
        toast.error("Không thể tải ảnh lên. Vui lòng thử lại.");
      } finally {
        setIsUploading(false);
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = bannerInputSchema.safeParse({
      ...(active ? { id: active.id } : {}),
      title,
      subtitle,
      href,
      imagePath,
      sortOrder: sortOrder.trim() === "" ? Number.NaN : Number(sortOrder),
      isActive,
      startsAt: startsAt || null,
      endsAt: endsAt || null,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await upsertBanner(parsed.data);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          toast.error(result.error);
          return;
        }
        toast.success(active ? "Đã cập nhật banner." : "Đã thêm banner.");
        setDialogOpen(false);
        router.refresh();
      } catch {
        toast.error("Không thể lưu banner. Vui lòng thử lại.");
      }
    });
  }

  function handleDelete(banner: AdminBanner) {
    const confirmed = window.confirm(
      `Xóa banner “${banner.title}”? Thao tác này không thể hoàn tác.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await deleteBanner(banner.id);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success("Đã xóa banner.");
        router.refresh();
      } catch {
        toast.error("Không thể xóa banner. Vui lòng thử lại.");
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / QUẢN TRỊ CỬA HÀNG
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Banner trang chủ
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Quản lý hero banner xoay trên trang chủ. Banner bật và trong thời gian
            hiển thị mới xuất hiện.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => openForm(null)}
          disabled={pending || isUploading}
          className="min-h-11 w-full rounded-none bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
        >
          <Plus aria-hidden="true" />
          THÊM BANNER
        </Button>
      </header>

      <section className="mt-7" aria-labelledby="banner-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              HERO TRANG CHỦ
            </p>
            <h2 id="banner-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách banner
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {banners.length.toLocaleString("vi-VN")} banner
          </p>
        </div>

        {banners.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <ImageOff aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">Chưa có banner</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Tạo banner đầu tiên cho khu vực hero trên trang chủ.
            </p>
            <Button
              type="button"
              onClick={() => openForm(null)}
              disabled={pending || isUploading}
              className="mt-5 min-h-11 rounded-none bg-forest px-4 text-xs font-semibold tracking-wide text-ivory hover:bg-obsidian"
            >
              <Plus aria-hidden="true" />
              TẠO BANNER ĐẦU TIÊN
            </Button>
          </div>
        ) : (
          <ul aria-label="Danh sách banner" className="divide-y divide-border border border-border bg-card">
            {banners.map((banner) => (
              <li key={banner.id} className="p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <div className="relative aspect-[16/6] w-24 shrink-0 overflow-hidden border border-border bg-muted/40 sm:w-36">
                    {banner.imageUrl ? (
                      <Image
                        src={banner.imageUrl}
                        alt={`Ảnh banner ${banner.title}`}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center">
                        <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-medium sm:text-lg">{banner.title}</h3>
                        {banner.subtitle ? (
                          <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{banner.subtitle}</p>
                        ) : null}
                        {banner.href ? (
                          <p className="mt-1 truncate font-mono text-[0.65rem] text-muted-foreground">{banner.href}</p>
                        ) : null}
                      </div>
                      <span
                        className={`inline-flex w-fit min-h-7 items-center gap-2 border px-2.5 text-xs ${
                          banner.isActive
                            ? "border-forest/30 bg-forest/10 text-forest"
                            : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`size-1.5 rounded-full ${banner.isActive ? "bg-forest" : "bg-muted-foreground"}`}
                        />
                        {banner.isActive ? "Đang bật" : "Đang tắt"}
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-[0.65rem] text-muted-foreground">
                      Thứ tự {banner.sortOrder.toLocaleString("vi-VN")}
                      {banner.startsAt ? ` · Từ ${formatDateTime(banner.startsAt)}` : ""}
                      {banner.endsAt ? ` · Đến ${formatDateTime(banner.endsAt)}` : ""}
                    </p>
                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-border/70 pt-3 sm:mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openForm(banner)}
                        disabled={pending || isUploading}
                        className="min-h-10 rounded-none px-3 text-xs"
                      >
                        <Pencil aria-hidden="true" />
                        Sửa
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleDelete(banner)}
                        disabled={pending || isUploading}
                        aria-label={`Xóa banner ${banner.title}`}
                        className="min-h-10 rounded-none border-destructive/40 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Trash2 aria-hidden="true" />}
                        Xóa
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!pending && !isUploading) setDialogOpen(open); }}>
        <DialogContent className="max-h-[min(90vh,48rem)] overflow-y-auto rounded-none border border-border bg-background p-0 sm:max-w-2xl">
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="border-b border-border px-5 py-5 sm:px-7">
              <p className="font-mono text-[0.62rem] tracking-[0.18em] text-forest">
                {active ? "CHỈNH SỬA BANNER" : "BANNER MỚI"}
              </p>
              <DialogTitle className="font-display text-3xl font-medium">
                {active ? "Cập nhật banner" : "Thêm banner"}
              </DialogTitle>
              <DialogDescription className="leading-6">
                Ảnh khuyến nghị tỉ lệ rộng (16:6). Banner chỉ hiển thị khi bật và
                nằm trong thời gian hiển thị (nếu đặt).
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:gap-5 sm:px-7">
              <div className="sm:col-span-2">
                <label htmlFor="banner-title" className={labelClassName}>TIÊU ĐỀ</label>
                <Input
                  id="banner-title"
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    setFieldErrors((current) => ({ ...current, title: [] }));
                  }}
                  autoComplete="off"
                  required
                  maxLength={120}
                  placeholder="Ví dụ: Bộ sưu tập mới"
                  aria-invalid={Boolean(fieldErrors.title?.length)}
                  aria-describedby={fieldErrors.title?.length ? "banner-title-error" : undefined}
                  className={inputClassName}
                />
                {fieldErrors.title?.[0] ? <p id="banner-title-error" className="mt-1 text-xs text-destructive">{fieldErrors.title[0]}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="banner-subtitle" className={labelClassName}>PHỤ ĐỀ <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></label>
                <Input
                  id="banner-subtitle"
                  value={subtitle}
                  onChange={(event) => {
                    setSubtitle(event.target.value);
                    setFieldErrors((current) => ({ ...current, subtitle: [] }));
                  }}
                  autoComplete="off"
                  maxLength={200}
                  placeholder="Dòng chữ nhỏ phía trên tiêu đề"
                  aria-invalid={Boolean(fieldErrors.subtitle?.length)}
                  aria-describedby={fieldErrors.subtitle?.length ? "banner-subtitle-error" : undefined}
                  className={inputClassName}
                />
                {fieldErrors.subtitle?.[0] ? <p id="banner-subtitle-error" className="mt-1 text-xs text-destructive">{fieldErrors.subtitle[0]}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="banner-href" className={labelClassName}>ĐƯỜNG DẪN <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></label>
                <Input
                  id="banner-href"
                  value={href}
                  onChange={(event) => {
                    setHref(event.target.value);
                    setFieldErrors((current) => ({ ...current, href: [] }));
                  }}
                  autoComplete="off"
                  maxLength={500}
                  placeholder="/product/ten-san-pham hoặc https://…"
                  aria-invalid={Boolean(fieldErrors.href?.length)}
                  aria-describedby={fieldErrors.href?.length ? "banner-href-error" : "banner-href-hint"}
                  className={`${inputClassName} font-mono text-xs sm:text-sm`}
                />
                {fieldErrors.href?.[0] ? (
                  <p id="banner-href-error" className="mt-1 text-xs text-destructive">{fieldErrors.href[0]}</p>
                ) : (
                  <p id="banner-href-hint" className="mt-1 text-xs text-muted-foreground">Link nội bộ bắt đầu bằng / hoặc URL HTTP(S).</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <span className={labelClassName}>ẢNH BANNER</span>
                <div className="mt-1.5 flex min-h-20 items-center gap-3 border border-border bg-card p-2.5">
                  {imageUrl ? (
                    <div className="relative aspect-[16/6] w-24 shrink-0 overflow-hidden border border-border bg-muted/40">
                      <Image src={imageUrl} alt="Xem trước ảnh banner" fill sizes="160px" className="object-cover" />
                    </div>
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center border border-dashed border-border bg-muted/30">
                      <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="banner-image"
                      className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
                    >
                      {isUploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
                      {isUploading ? "Đang tải ảnh…" : imageUrl ? "Đổi ảnh" : "Chọn ảnh"}
                    </label>
                    <input
                      id="banner-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      onInput={handleUpload}
                      disabled={pending || isUploading}
                      className="sr-only"
                      aria-describedby={fieldErrors.file?.[0] ? "banner-image-error" : undefined}
                    />
                    <p className="mt-1 text-[0.68rem] leading-4 text-muted-foreground">JPEG, PNG hoặc WebP · tối đa 5 MB</p>
                  </div>
                  {imageUrl ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setImagePath(null);
                        setImageUrl(null);
                        setFieldErrors((current) => ({ ...current, imagePath: [] }));
                      }}
                      disabled={pending || isUploading}
                      aria-label="Gỡ ảnh banner"
                      className="size-10 shrink-0 rounded-none"
                    >
                      <X aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
                {fieldErrors.file?.[0] ? <p id="banner-image-error" className="mt-1 text-xs text-destructive">{fieldErrors.file[0]}</p> : null}
                {fieldErrors.imagePath?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.imagePath[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="banner-sort-order" className={labelClassName}>THỨ TỰ HIỂN THỊ</label>
                <Input
                  id="banner-sort-order"
                  type="number"
                  min={0}
                  step={1}
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value);
                    setFieldErrors((current) => ({ ...current, sortOrder: [] }));
                  }}
                  required
                  aria-invalid={Boolean(fieldErrors.sortOrder?.length)}
                  aria-describedby={fieldErrors.sortOrder?.length ? "banner-sort-order-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.sortOrder?.[0] ? <p id="banner-sort-order-error" className="mt-1 text-xs text-destructive">{fieldErrors.sortOrder[0]}</p> : null}
              </div>
              <div className="flex items-end justify-between gap-4 border border-border bg-background px-4 py-2.5">
                <label htmlFor="banner-is-active" className="cursor-pointer text-sm font-medium">
                  Bật hiển thị
                </label>
                <Switch
                  id="banner-is-active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked)}
                  disabled={pending || isUploading}
                />
              </div>
              <div>
                <label htmlFor="banner-starts-at" className={labelClassName}>BẮT ĐẦU HIỂN THỊ <span className="font-normal normal-case tracking-normal text-muted-foreground">(tùy chọn)</span></label>
                <Input
                  id="banner-starts-at"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(event) => {
                    setStartsAt(event.target.value);
                    setFieldErrors((current) => ({ ...current, startsAt: [], endsAt: [] }));
                  }}
                  aria-invalid={Boolean(fieldErrors.startsAt?.length)}
                  aria-describedby={fieldErrors.startsAt?.length ? "banner-starts-at-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.startsAt?.[0] ? <p id="banner-starts-at-error" className="mt-1 text-xs text-destructive">{fieldErrors.startsAt[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="banner-ends-at" className={labelClassName}>KẾT THÚC HIỂN THỊ <span className="font-normal normal-case tracking-normal text-muted-foreground">(tùy chọn)</span></label>
                <Input
                  id="banner-ends-at"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(event) => {
                    setEndsAt(event.target.value);
                    setFieldErrors((current) => ({ ...current, startsAt: [], endsAt: [] }));
                  }}
                  aria-invalid={Boolean(fieldErrors.endsAt?.length)}
                  aria-describedby={fieldErrors.endsAt?.length ? "banner-ends-at-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.endsAt?.[0] ? <p id="banner-ends-at-error" className="mt-1 text-xs text-destructive">{fieldErrors.endsAt[0]}</p> : null}
              </div>
            </div>

            <DialogFooter className="flex-col-reverse gap-2 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:px-7">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={pending || isUploading}
                className="min-h-11 w-full rounded-none sm:w-auto"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={pending || isUploading || !imagePath}
                className="min-h-11 w-full rounded-none bg-forest px-5 text-ivory hover:bg-obsidian sm:w-auto"
              >
                {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
                {pending ? "Đang lưu…" : active ? "LƯU THAY ĐỔI" : "TẠO BANNER"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
