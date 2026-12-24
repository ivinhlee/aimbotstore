"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Award, ImageOff, LoaderCircle, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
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
import { deleteBrand, upsertBrand } from "@/server/actions/admin-catalog";
import { uploadMedia } from "@/server/actions/upload";
import { brandInputSchema } from "@/lib/validators/brand";
import { slugify } from "@/lib/validators/common";
import type { AdminBrandItem } from "@/types/domain";

type BrandManagerProps = {
  brands: AdminBrandItem[];
};

type FieldErrors = Record<string, string[]>;

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";
const STORAGE_PATH_MARKER = "/storage/v1/object/public/media/";

function getBrandLogoPath(logoUrl: string | null): string | null {
  if (!logoUrl) return null;

  try {
    const pathname = new URL(logoUrl).pathname;
    const markerIndex = pathname.indexOf(STORAGE_PATH_MARKER);
    if (markerIndex < 0) return null;

    const storagePath = pathname.slice(markerIndex + STORAGE_PATH_MARKER.length);
    return /^brands\/[A-Za-z0-9._-]+$/.test(storagePath) ? storagePath : null;
  } catch {
    return null;
  }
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

function BrandLogo({ brand }: { brand: AdminBrandItem }) {
  return (
    <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted/40 sm:h-[4.5rem] sm:w-28">
      {brand.logoUrl ? (
        <Image
          src={brand.logoUrl}
          alt={`Logo thương hiệu ${brand.name}`}
          fill
          sizes="112px"
          className="object-contain p-1.5"
        />
      ) : (
        <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
      )}
    </div>
  );
}

export function BrandManager({ brands }: BrandManagerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeBrand, setActiveBrand] = useState<AdminBrandItem | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoPathUnknown, setLogoPathUnknown] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function openForm(brand: AdminBrandItem | null) {
    setActiveBrand(brand);
    setName(brand?.name ?? "");
    setSlug(brand?.slug ?? "");
    setSlugEdited(Boolean(brand));
    const existingLogoPath = getBrandLogoPath(brand?.logoUrl ?? null);
    setLogoPath(existingLogoPath);
    setLogoUrl(brand?.logoUrl ?? null);
    setLogoPathUnknown(Boolean(brand?.logoUrl && !existingLogoPath));
    setFieldErrors({});
    setDialogOpen(true);
  }

  function handleDialogOpenChange(open: boolean) {
    if (pending || isUploading) return;
    setDialogOpen(open);
  }

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
    setFieldErrors((current) => ({ ...current, name: [], slug: [] }));
  }

  function handleUpload(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", "brands");
    setIsUploading(true);
    startTransition(async () => {
      try {
        const result = await uploadMedia(formData);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors((current) => ({ ...current, ...result.fieldErrors }));
          toast.error(result.error);
          return;
        }

        setLogoPath(result.data.storagePath);
        setLogoUrl(result.data.url);
        setLogoPathUnknown(false);
        setFieldErrors((current) => ({ ...current, file: [], logoPath: [] }));
        toast.success("Đã tải logo thương hiệu lên.");
      } catch {
        toast.error("Không thể tải logo lên. Vui lòng thử lại.");
      } finally {
        setIsUploading(false);
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = brandInputSchema.safeParse({
      ...(activeBrand ? { id: activeBrand.id } : {}),
      name,
      slug,
      logoPath,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await upsertBrand(parsed.data);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          if (result.code === "SLUG_TAKEN") {
            setFieldErrors((current) => ({
              ...current,
              slug: ["Slug đã được sử dụng. Vui lòng chọn slug khác."],
            }));
          }
          toast.error(result.error);
          return;
        }

        toast.success(activeBrand ? "Đã cập nhật thương hiệu." : "Đã thêm thương hiệu.");
        setDialogOpen(false);
        router.refresh();
      } catch {
        toast.error("Không thể lưu thương hiệu. Vui lòng thử lại.");
      }
    });
  }

  function handleDelete(brand: AdminBrandItem) {
    const confirmed = window.confirm(
      `Xóa thương hiệu “${brand.name}”? Thao tác này không thể hoàn tác. Thương hiệu đang có sản phẩm sẽ không thể xóa.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await deleteBrand(brand.id);
        if (!result.ok) {
          toast.error(
            result.code === "BRAND_IN_USE"
              ? "Thương hiệu còn sản phẩm, không thể xóa. Hãy chuyển sản phẩm sang thương hiệu khác hoặc bỏ gán trước."
              : result.error,
          );
          return;
        }

        toast.success("Đã xóa thương hiệu.");
        router.refresh();
      } catch {
        toast.error("Không thể xóa thương hiệu. Vui lòng thử lại.");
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
            Thương hiệu
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Quản lý tên, đường dẫn và logo các thương hiệu gaming gear trong cửa hàng.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => openForm(null)}
          disabled={pending || isUploading}
          className="min-h-11 w-full rounded-none bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
        >
          <Plus aria-hidden="true" />
          THÊM THƯƠNG HIỆU
        </Button>
      </header>

      <section className="mt-7" aria-labelledby="brand-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              DANH MỤC ĐỐI TÁC
            </p>
            <h2 id="brand-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách thương hiệu
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {brands.length.toLocaleString("vi-VN")} thương hiệu
          </p>
        </div>

        {brands.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <Award aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">Chưa có thương hiệu</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Thêm thương hiệu đầu tiên để gắn logo và tên hãng cho sản phẩm trong cửa hàng.
            </p>
            <Button
              type="button"
              onClick={() => openForm(null)}
              disabled={pending || isUploading}
              className="mt-5 min-h-11 rounded-none bg-forest px-4 text-xs font-semibold tracking-wide text-ivory hover:bg-obsidian"
            >
              <Plus aria-hidden="true" />
              TẠO THƯƠNG HIỆU ĐẦU TIÊN
            </Button>
          </div>
        ) : (
          <ul aria-label="Danh sách thương hiệu" className="divide-y divide-border border border-border bg-card">
            {brands.map((brand) => (
              <li key={brand.id} className="p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <BrandLogo brand={brand} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-medium text-foreground sm:text-lg">
                          {brand.name}
                        </h3>
                        <p className="mt-1 truncate font-mono text-[0.68rem] text-muted-foreground">
                          /{brand.slug}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground sm:min-w-28 sm:text-right">
                        Sản phẩm{" "}
                        <span className="ml-1 font-mono text-foreground">
                          {brand.productCount.toLocaleString("vi-VN")}
                        </span>
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-border/70 pt-3 sm:mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openForm(brand)}
                        disabled={pending || isUploading}
                        className="min-h-10 rounded-none px-3 text-xs"
                      >
                        <Pencil aria-hidden="true" />
                        Sửa
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleDelete(brand)}
                        disabled={pending || isUploading}
                        aria-label={`Xóa thương hiệu ${brand.name}`}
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

      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="max-h-[min(90vh,44rem)] overflow-y-auto rounded-none border border-border bg-background p-0 sm:max-w-2xl">
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="border-b border-border px-5 py-5 sm:px-7">
              <p className="font-mono text-[0.62rem] tracking-[0.18em] text-forest">
                {activeBrand ? "CHỈNH SỬA THƯƠNG HIỆU" : "THÊM THƯƠNG HIỆU MỚI"}
              </p>
              <DialogTitle className="font-display text-3xl font-medium">
                {activeBrand ? "Cập nhật thương hiệu" : "Thêm thương hiệu"}
              </DialogTitle>
              <DialogDescription className="leading-6">
                Nhập tên thương hiệu và slug dùng cho đường dẫn cửa hàng. Logo là tùy chọn.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:gap-5 sm:px-7">
              <div>
                <label htmlFor="brand-name" className={labelClassName}>TÊN THƯƠNG HIỆU</label>
                <Input
                  id="brand-name"
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  autoComplete="off"
                  required
                  maxLength={60}
                  placeholder="Ví dụ: Logitech G"
                  aria-invalid={Boolean(fieldErrors.name?.length)}
                  aria-describedby={fieldErrors.name?.length ? "brand-name-error" : undefined}
                  className={inputClassName}
                />
                {fieldErrors.name?.[0] ? <p id="brand-name-error" className="mt-1 text-xs text-destructive">{fieldErrors.name[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="brand-slug" className={labelClassName}>SLUG</label>
                <Input
                  id="brand-slug"
                  value={slug}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugEdited(true);
                    setFieldErrors((current) => ({ ...current, slug: [] }));
                  }}
                  autoComplete="off"
                  required
                  maxLength={120}
                  placeholder="logitech-g"
                  aria-invalid={Boolean(fieldErrors.slug?.length)}
                  aria-describedby={fieldErrors.slug?.length ? "brand-slug-error" : "brand-slug-hint"}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.slug?.[0] ? <p id="brand-slug-error" className="mt-1 text-xs text-destructive">{fieldErrors.slug[0]}</p> : <p id="brand-slug-hint" className="mt-1 text-xs text-muted-foreground">Chỉ dùng chữ thường, số và dấu gạch nối.</p>}
              </div>
              <div className="sm:col-span-2">
                <span className={labelClassName}>LOGO THƯƠNG HIỆU <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></span>
                <div className="mt-1.5 flex min-h-20 items-center gap-3 border border-border bg-card p-2.5">
                  {logoUrl ? (
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden border border-border bg-muted/40">
                      <Image src={logoUrl} alt="Xem trước logo thương hiệu" fill sizes="80px" className="object-contain p-1" />
                    </div>
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center border border-dashed border-border bg-muted/30">
                      <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="brand-logo"
                      className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
                    >
                      {isUploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
                      {isUploading ? "Đang tải logo…" : logoUrl ? "Đổi logo" : "Chọn logo"}
                    </label>
                    <input
                      id="brand-logo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      onInput={handleUpload}
                      disabled={pending || isUploading}
                      className="sr-only"
                      aria-describedby={fieldErrors.file?.[0] ? "brand-logo-help brand-logo-error" : "brand-logo-help"}
                    />
                    <p id="brand-logo-help" className="mt-1 text-[0.68rem] leading-4 text-muted-foreground">JPEG, PNG hoặc WebP · tối đa 5 MB</p>
                  </div>
                  {logoUrl ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setLogoPath(null);
                        setLogoUrl(null);
                        setLogoPathUnknown(false);
                        setFieldErrors((current) => ({ ...current, logoPath: [] }));
                      }}
                      disabled={pending || isUploading}
                      aria-label="Gỡ logo thương hiệu"
                      className="size-10 shrink-0 rounded-none"
                    >
                      <X aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
                {fieldErrors.file?.[0] ? <p id="brand-logo-error" className="mt-1 text-xs text-destructive">{fieldErrors.file[0]}</p> : null}
                {fieldErrors.logoPath?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.logoPath[0]}</p> : null}
                {logoPathUnknown ? (
                  <p className="mt-1 text-xs text-destructive">Không thể xác định đường dẫn logo hiện tại. Hãy tải logo mới hoặc gỡ logo trước khi lưu để tránh mất logo cũ.</p>
                ) : null}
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
                disabled={pending || isUploading || logoPathUnknown}
                className="min-h-11 w-full rounded-none bg-forest px-5 text-ivory hover:bg-obsidian sm:w-auto"
              >
                {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
                {pending ? "Đang lưu…" : activeBrand ? "LƯU THAY ĐỔI" : "TẠO THƯƠNG HIỆU"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
