"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type Dispatch, type SetStateAction } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImageOff,
  LoaderCircle,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadMedia } from "@/server/actions/upload";

export const MAX_PRODUCT_IMAGES = 8;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALT_MAX_LENGTH = 150;
const ALT_TOO_LONG_MESSAGE = "Mô tả ảnh không được vượt quá 150 ký tự.";

export type ProductImageItem = {
  key: string;
  storagePath: string;
  url: string;
  alt: string;
};

type ImageUploaderProps = {
  images: ProductImageItem[];
  setImages: Dispatch<SetStateAction<ProductImageItem[]>>;
  onUploadingChange: (uploading: boolean) => void;
  onEdit: () => void;
  onRemove?: (storagePath: string) => void;
  disabled?: boolean;
  errors?: string[];
};

const labelClassName = "text-[0.68rem] font-medium tracking-wide text-foreground";
const inputClassName =
  "mt-1 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";

export function ImageUploader({
  images,
  setImages,
  onUploadingChange,
  onEdit,
  onRemove,
  disabled = false,
  errors,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const isLocked = disabled || uploading;
  const atLimit = images.length >= MAX_PRODUCT_IMAGES;

  async function uploadQueue(queue: File[]) {
    setUploading(true);
    setProgress({ current: 0, total: queue.length });
    setUploadError(null);
    onUploadingChange(true);
    onEdit();
    let uploaded = 0;

    try {
      for (let index = 0; index < queue.length; index += 1) {
        setProgress({ current: index + 1, total: queue.length });
        const formData = new FormData();
        formData.append("file", queue[index]);
        formData.append("kind", "products");

        try {
          const result = await uploadMedia(formData);
          if (!result.ok) {
            const message = result.fieldErrors?.file?.[0] ?? result.error;
            setUploadError(message);
            toast.error(message);
            continue;
          }

          uploaded += 1;
          const uploadedImage: ProductImageItem = {
            key: result.data.storagePath,
            storagePath: result.data.storagePath,
            url: result.data.url,
            alt: "",
          };
          setImages((current) =>
            current.length >= MAX_PRODUCT_IMAGES ? current : [...current, uploadedImage],
          );
        } catch {
          const message = "Không thể tải ảnh lên. Vui lòng thử lại.";
          setUploadError(message);
          toast.error(message);
        }
      }
    } finally {
      setUploading(false);
      setProgress(null);
      onUploadingChange(false);
      if (uploaded > 0) {
        toast.success(
          uploaded === 1 ? "Đã tải ảnh lên." : `Đã tải ${uploaded} ảnh lên.`,
        );
      }
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (files.length === 0 || isLocked) return;

    const remaining = MAX_PRODUCT_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error("Mỗi sản phẩm chỉ có tối đa 8 ảnh.");
      return;
    }

    const accepted: File[] = [];
    for (const file of files) {
      if (!ACCEPTED_TYPES.has(file.type)) {
        toast.error(
          `Ảnh “${file.name}” không đúng định dạng. Chỉ chấp nhận JPEG, PNG hoặc WebP.`,
        );
        continue;
      }
      if (file.size === 0) {
        toast.error(`Ảnh “${file.name}” rỗng. Vui lòng chọn ảnh khác.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        toast.error(`Ảnh “${file.name}” vượt quá dung lượng tối đa 5 MB.`);
        continue;
      }
      accepted.push(file);
    }

    if (accepted.length > remaining) {
      toast.error(
        `Chỉ còn ${remaining} vị trí ảnh. ${accepted.length - remaining} ảnh cuối đã bị bỏ qua.`,
      );
    }

    const queue = accepted.slice(0, remaining);
    if (queue.length === 0) return;
    void uploadQueue(queue);
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (isLocked || target < 0 || target >= images.length) return;
    onEdit();
    setImages((current) => {
      const next = [...current];
      const from = next[index];
      if (!from || target < 0 || target >= next.length) return current;
      next.splice(index, 1);
      next.splice(target, 0, from);
      return next;
    });
  }

  function removeImage(index: number) {
    if (isLocked) return;
    const removed = images[index];
    if (!removed) return;
    onEdit();
    onRemove?.(removed.storagePath);
    setImages((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function updateAlt(index: number, alt: string) {
    onEdit();
    setImages((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, alt } : item)),
    );
  }

  const fieldErrors = errors ?? [];
  const describedBy = [
    "product-images-hint",
    fieldErrors.length > 0 ? "product-images-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <div className="flex flex-col gap-4 border border-dashed border-border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">Ảnh sản phẩm</p>
          <p id="product-images-hint" className="mt-1 text-xs leading-5 text-muted-foreground">
            Tối đa 8 ảnh · JPEG, PNG hoặc WebP · mỗi ảnh tối đa 5 MB. Ảnh đầu tiên là ảnh
            chính. Ảnh gỡ khỏi danh sách sẽ bị xóa khỏi kho lưu trữ khi bạn lưu sản phẩm.
          </p>
        </div>
        <div className="shrink-0">
          <label
            htmlFor="product-images-input"
            className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border border-border bg-background px-4 text-xs font-medium transition-colors hover:border-forest hover:text-forest focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring sm:w-auto ${
              isLocked || atLimit ? "pointer-events-none opacity-50" : ""
            }`}
          >
            {uploading ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Upload aria-hidden="true" className="size-4" />
            )}
            {uploading
              ? progress
                ? `Đang tải ảnh ${progress.current}/${progress.total}…`
                : "Đang tải ảnh…"
              : atLimit
                ? "Đã đủ 8 ảnh"
                : images.length === 0
                  ? "Chọn ảnh"
                  : "Thêm ảnh"}
          </label>
          <input
            id="product-images-input"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            onChange={handleFileChange}
            disabled={isLocked || atLimit}
            aria-describedby={describedBy}
            aria-invalid={fieldErrors.length > 0}
            className="sr-only"
          />
        </div>
      </div>

      {fieldErrors.length > 0 ? (
        <ul
          id="product-images-error"
          role="alert"
          className="mt-2 space-y-1 border-l-2 border-destructive pl-3 text-xs text-destructive"
        >
          {fieldErrors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : null}

      {uploadError ? (
        <p
          role="alert"
          className="mt-2 border-l-2 border-destructive pl-3 text-xs text-destructive"
        >
          {uploadError}
        </p>
      ) : null}

      {images.length === 0 ? (
        <div className="mt-4 border border-dashed border-border bg-card px-4 py-8 text-center">
          <ImageOff aria-hidden="true" className="mx-auto size-6 text-champagne" />
          <p className="mt-2 text-sm text-muted-foreground">
            Chưa có ảnh nào. Chọn ảnh đầu tiên để làm ảnh chính cho sản phẩm.
          </p>
        </div>
      ) : (
        <ul aria-label="Danh sách ảnh sản phẩm" className="mt-4 grid gap-4 sm:grid-cols-2">
          {images.map((image, index) => {
            const altId = `product-image-alt-${index}`;
            const altHintId = `${altId}-hint`;
            const altErrorId = `${altId}-error`;
            const altTooLong = image.alt.trim().length > ALT_MAX_LENGTH;

            return (
              <li key={image.key} className="flex flex-col border border-border bg-card">
                <div className="relative aspect-square w-full overflow-hidden border-b border-border bg-muted/40">
                  {image.url ? (
                    <Image
                      src={image.url}
                      alt={image.alt.trim() || `Ảnh sản phẩm ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 380px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageOff aria-hidden="true" className="size-6 text-muted-foreground" />
                    </div>
                  )}
                  <span className="absolute left-2 top-2 bg-obsidian/85 px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.14em] text-ivory">
                    {index === 0 ? "ẢNH CHÍNH" : `ẢNH ${index + 1}`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-3.5">
                  <div>
                    <label htmlFor={altId} className={labelClassName}>
                      MÔ TẢ ẢNH (ALT)
                    </label>
                    <Input
                      id={altId}
                      name={`image-alt-${index + 1}`}
                      value={image.alt}
                      onChange={(event) => updateAlt(index, event.target.value)}
                      disabled={isLocked}
                      autoComplete="off"
                      placeholder="Ví dụ: Chuột gaming màu đen nhìn từ trên"
                      aria-invalid={altTooLong}
                      aria-describedby={altTooLong ? `${altHintId} ${altErrorId}` : altHintId}
                      className={inputClassName}
                    />
                    <p id={altHintId} className="mt-1 text-[0.68rem] leading-4 text-muted-foreground">
                      Tối đa 150 ký tự, giúp khách và trình đọc màn hình hiểu ảnh.
                    </p>
                    {altTooLong ? (
                      <p id={altErrorId} className="mt-1 text-xs text-destructive">
                        {ALT_TOO_LONG_MESSAGE}
                      </p>
                    ) : null}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <div className="flex gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => moveImage(index, -1)}
                        disabled={isLocked || index === 0}
                        aria-label={`Đưa ảnh ${index + 1} lên trước`}
                        className="size-10 rounded-none"
                      >
                        <ArrowUp aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => moveImage(index, 1)}
                        disabled={isLocked || index === images.length - 1}
                        aria-label={`Đưa ảnh ${index + 1} xuống sau`}
                        className="size-10 rounded-none"
                      >
                        <ArrowDown aria-hidden="true" />
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => removeImage(index)}
                      disabled={isLocked}
                      aria-label={`Xóa ảnh ${index + 1} khỏi danh sách`}
                      className="min-h-10 rounded-none border-destructive/40 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 aria-hidden="true" />
                      Xóa
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
