"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ImageOff, LoaderCircle, Pencil, Plus, Tag, Trash2, Upload, X } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { deleteCategory, upsertCategory } from "@/server/actions/admin-catalog";
import { uploadMedia } from "@/server/actions/upload";
import { categoryInputSchema } from "@/lib/validators/category";
import { slugify } from "@/lib/validators/common";
import type { AdminCategoryItem } from "@/types/domain";

type CategoryManagerProps = {
  categories: AdminCategoryItem[];
};

type FieldErrors = Record<string, string[]>;

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";
const STORAGE_PATH_MARKER = "/storage/v1/object/public/media/";

function getCategoryImagePath(imageUrl: string | null): string | null {
  if (!imageUrl) return null;

  try {
    const pathname = new URL(imageUrl).pathname;
    const markerIndex = pathname.indexOf(STORAGE_PATH_MARKER);
    if (markerIndex < 0) return null;

    const storagePath = pathname.slice(markerIndex + STORAGE_PATH_MARKER.length);
    return /^categories\/[A-Za-z0-9._-]+$/.test(storagePath) ? storagePath : null;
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

function CategoryImage({ category }: { category: AdminCategoryItem }) {
  return (
    <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted/40 sm:size-[4.5rem]">
      {category.imageUrl ? (
        <Image
          src={category.imageUrl}
          alt={`Ảnh danh mục ${category.name}`}
          fill
          sizes="72px"
          className="object-cover"
        />
      ) : (
        <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
      )}
    </div>
  );
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<AdminCategoryItem | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePathUnknown, setImagePathUnknown] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function openForm(category: AdminCategoryItem | null) {
    setActiveCategory(category);
    setName(category?.name ?? "");
    setSlug(category?.slug ?? "");
    setSlugEdited(Boolean(category));
    setDescription(category?.description ?? "");
    const existingImagePath = getCategoryImagePath(category?.imageUrl ?? null);
    setImagePath(existingImagePath);
    setImageUrl(category?.imageUrl ?? null);
    setImagePathUnknown(Boolean(category?.imageUrl && !existingImagePath));
    setSortOrder(String(category?.sortOrder ?? 0));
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
    formData.append("kind", "categories");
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
        setImagePathUnknown(false);
        setFieldErrors((current) => ({ ...current, file: [] }));
        toast.success("Đã tải ảnh danh mục lên.");
      } catch {
        toast.error("Không thể tải ảnh lên. Vui lòng thử lại.");
      } finally {
        setIsUploading(false);
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = categoryInputSchema.safeParse({
      ...(activeCategory ? { id: activeCategory.id } : {}),
      name,
      slug,
      description,
      imagePath,
      sortOrder: sortOrder.trim() === "" ? Number.NaN : Number(sortOrder),
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await upsertCategory(parsed.data);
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

        toast.success(activeCategory ? "Đã cập nhật danh mục." : "Đã thêm danh mục.");
        setDialogOpen(false);
        router.refresh();
      } catch {
        toast.error("Không thể lưu danh mục. Vui lòng thử lại.");
      }
    });
  }

  function handleDelete(category: AdminCategoryItem) {
    const confirmed = window.confirm(
      `Xóa danh mục “${category.name}”? Thao tác này không thể hoàn tác. Danh mục đang có sản phẩm sẽ không thể xóa.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await deleteCategory(category.id);
        if (!result.ok) {
          toast.error(
            result.code === "CATEGORY_IN_USE"
              ? "Danh mục còn sản phẩm, không thể xóa. Hãy chuyển sản phẩm sang danh mục khác trước."
              : result.error,
          );
          return;
        }

        toast.success("Đã xóa danh mục.");
        router.refresh();
      } catch {
        toast.error("Không thể xóa danh mục. Vui lòng thử lại.");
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
            Danh mục
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Sắp xếp các nhóm gear và quản lý hình ảnh hiển thị trong cửa hàng.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => openForm(null)}
          disabled={pending || isUploading}
          className="min-h-11 w-full rounded-none bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
        >
          <Plus aria-hidden="true" />
          THÊM DANH MỤC
        </Button>
      </header>

      <section className="mt-7" aria-labelledby="category-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              CẤU TRÚC CỬA HÀNG
            </p>
            <h2 id="category-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách danh mục
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {categories.length.toLocaleString("vi-VN")} danh mục
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <Tag aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">Chưa có danh mục</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Tạo danh mục đầu tiên để sắp xếp chuột, bàn phím, tai nghe và phụ kiện.
            </p>
            <Button
              type="button"
              onClick={() => openForm(null)}
              disabled={pending || isUploading}
              className="mt-5 min-h-11 rounded-none bg-forest px-4 text-xs font-semibold tracking-wide text-ivory hover:bg-obsidian"
            >
              <Plus aria-hidden="true" />
              TẠO DANH MỤC ĐẦU TIÊN
            </Button>
          </div>
        ) : (
          <ul aria-label="Danh sách danh mục" className="divide-y divide-border border border-border bg-card">
            {categories.map((category) => (
              <li key={category.id} className="p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <CategoryImage category={category} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-medium text-foreground sm:text-lg">
                          {category.name}
                        </h3>
                        <p className="mt-1 truncate font-mono text-[0.68rem] text-muted-foreground">
                          /{category.slug}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs sm:min-w-52 sm:gap-5">
                        <p className="text-muted-foreground">
                          Thứ tự <span className="ml-1 font-mono text-foreground">{category.sortOrder.toLocaleString("vi-VN")}</span>
                        </p>
                        <p className="text-muted-foreground">
                          Sản phẩm <span className="ml-1 font-mono text-foreground">{category.productCount.toLocaleString("vi-VN")}</span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-border/70 pt-3 sm:mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openForm(category)}
                        disabled={pending || isUploading}
                        className="min-h-10 rounded-none px-3 text-xs"
                      >
                        <Pencil aria-hidden="true" />
                        Sửa
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleDelete(category)}
                        disabled={pending || isUploading}
                        aria-label={`Xóa danh mục ${category.name}`}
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
        <DialogContent className="max-h-[min(90vh,48rem)] overflow-y-auto rounded-none border border-border bg-background p-0 sm:max-w-2xl">
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="border-b border-border px-5 py-5 sm:px-7">
              <p className="font-mono text-[0.62rem] tracking-[0.18em] text-forest">
                {activeCategory ? "CHỈNH SỬA CẤU TRÚC" : "MỞ RỘNG CẤU TRÚC"}
              </p>
              <DialogTitle className="font-display text-3xl font-medium">
                {activeCategory ? "Cập nhật danh mục" : "Thêm danh mục"}
              </DialogTitle>
              <DialogDescription className="leading-6">
                Nhập tên tiếng Việt có dấu nếu phù hợp; slug sẽ dùng cho đường dẫn cửa hàng.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:gap-5 sm:px-7">
              <div>
                <label htmlFor="category-name" className={labelClassName}>TÊN DANH MỤC</label>
                <Input
                  id="category-name"
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  autoComplete="off"
                  required
                  maxLength={60}
                  placeholder="Ví dụ: Chuột gaming"
                  aria-invalid={Boolean(fieldErrors.name?.length)}
                  aria-describedby={fieldErrors.name?.length ? "category-name-error" : undefined}
                  className={inputClassName}
                />
                {fieldErrors.name?.[0] ? <p id="category-name-error" className="mt-1 text-xs text-destructive">{fieldErrors.name[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="category-slug" className={labelClassName}>SLUG</label>
                <Input
                  id="category-slug"
                  value={slug}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugEdited(true);
                    setFieldErrors((current) => ({ ...current, slug: [] }));
                  }}
                  autoComplete="off"
                  required
                  maxLength={120}
                  placeholder="chuot-gaming"
                  aria-invalid={Boolean(fieldErrors.slug?.length)}
                  aria-describedby={fieldErrors.slug?.length ? "category-slug-error" : "category-slug-hint"}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.slug?.[0] ? <p id="category-slug-error" className="mt-1 text-xs text-destructive">{fieldErrors.slug[0]}</p> : <p id="category-slug-hint" className="mt-1 text-xs text-muted-foreground">Chỉ dùng chữ thường, số và dấu gạch nối.</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="category-description" className={labelClassName}>MÔ TẢ <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></label>
                <Textarea
                  id="category-description"
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    setFieldErrors((current) => ({ ...current, description: [] }));
                  }}
                  maxLength={1000}
                  rows={4}
                  placeholder="Mô tả ngắn về nhóm sản phẩm…"
                  aria-invalid={Boolean(fieldErrors.description?.length)}
                  aria-describedby={fieldErrors.description?.length ? "category-description-error" : undefined}
                  className="mt-1.5 min-h-24 rounded-none border-border text-sm focus-visible:ring-forest/30"
                />
                {fieldErrors.description?.[0] ? <p id="category-description-error" className="mt-1 text-xs text-destructive">{fieldErrors.description[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="category-sort-order" className={labelClassName}>THỨ TỰ HIỂN THỊ</label>
                <Input
                  id="category-sort-order"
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
                  aria-describedby={fieldErrors.sortOrder?.length ? "category-sort-order-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.sortOrder?.[0] ? <p id="category-sort-order-error" className="mt-1 text-xs text-destructive">{fieldErrors.sortOrder[0]}</p> : null}
              </div>
              <div>
                <span className={labelClassName}>ẢNH DANH MỤC <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></span>
                <div className="mt-1.5 flex min-h-20 items-center gap-3 border border-border bg-card p-2.5">
                  {imageUrl ? (
                    <div className="relative size-14 shrink-0 overflow-hidden border border-border bg-muted/40">
                      <Image src={imageUrl} alt="Xem trước ảnh danh mục" fill sizes="56px" className="object-cover" />
                    </div>
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center border border-dashed border-border bg-muted/30">
                      <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="category-image"
                      className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-border px-3 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
                    >
                      {isUploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
                      {isUploading ? "Đang tải ảnh…" : imageUrl ? "Đổi ảnh" : "Chọn ảnh"}
                    </label>
                    <input
                      id="category-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      onInput={handleUpload}
                      disabled={pending || isUploading}
                      className="sr-only"
                      aria-describedby={fieldErrors.file?.[0] ? "category-image-help category-image-error" : "category-image-help"}
                    />
                    <p id="category-image-help" className="mt-1 text-[0.68rem] leading-4 text-muted-foreground">JPEG, PNG hoặc WebP · tối đa 5 MB</p>
                  </div>
                  {imageUrl ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setImagePath(null);
                        setImageUrl(null);
                        setImagePathUnknown(false);
                        setFieldErrors((current) => ({ ...current, imagePath: [] }));
                      }}
                      disabled={pending || isUploading}
                      aria-label="Gỡ ảnh danh mục"
                      className="size-10 shrink-0 rounded-none"
                    >
                      <X aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
                {fieldErrors.file?.[0] ? <p id="category-image-error" className="mt-1 text-xs text-destructive">{fieldErrors.file[0]}</p> : null}
                {fieldErrors.imagePath?.[0] ? <p className="mt-1 text-xs text-destructive">{fieldErrors.imagePath[0]}</p> : null}
                {imagePathUnknown ? (
                  <p className="mt-1 text-xs text-destructive">Không thể xác định đường dẫn ảnh hiện tại. Hãy tải ảnh mới hoặc gỡ ảnh trước khi lưu để tránh mất ảnh cũ.</p>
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
                disabled={pending || isUploading || imagePathUnknown}
                className="min-h-11 w-full rounded-none bg-forest px-5 text-ivory hover:bg-obsidian sm:w-auto"
              >
                {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
                {pending ? "Đang lưu…" : activeCategory ? "LƯU THAY ĐỔI" : "TẠO DANH MỤC"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
