"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductDetail } from "@/types/domain";

type GalleryImage = ProductDetail["images"][number];

type ProductGalleryProps = {
  images: GalleryImage[];
  productName: string;
};

const MAIN_IMAGE_SIZES =
  "(min-width: 1024px) 56vw, (min-width: 640px) 88vw, 100vw";
const THUMBNAIL_SIZES = "(min-width: 640px) 88px, 20vw";

function resolveAlt(alt: string, productName: string): string {
  const trimmed = alt.trim();
  return trimmed.length > 0 ? trimmed : productName;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-square w-full flex-col items-center justify-center gap-3 overflow-hidden border border-border bg-muted text-muted-foreground">
        <ImageOff aria-hidden="true" className="size-7" strokeWidth={1.25} />
        <span
          aria-hidden="true"
          className="font-mono text-[0.62rem] tracking-[0.24em] uppercase"
        >
          aimbot
        </span>
        <span className="sr-only">{productName} chưa có hình ảnh sản phẩm.</span>
      </div>
    );
  }

  const safeIndex = Math.min(activeIndex, images.length - 1);
  const activeImage = images[safeIndex];
  const activeAlt = resolveAlt(activeImage.alt, productName);
  const hasMultipleImages = images.length > 1;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="relative aspect-square w-full overflow-hidden border border-border bg-muted">
        <Image
          key={activeImage.id}
          src={activeImage.url}
          alt={activeAlt}
          fill
          sizes={MAIN_IMAGE_SIZES}
          preload={safeIndex === 0}
          fetchPriority={safeIndex === 0 ? "high" : "auto"}
          loading={safeIndex === 0 ? undefined : "eager"}
          className="object-cover"
        />
        <p
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center border border-border bg-background/90 px-2 py-1 font-mono text-[0.6rem] tracking-[0.18em] text-muted-foreground tabular-nums"
        >
          {String(safeIndex + 1).padStart(2, "0")} /{" "}
          {String(images.length).padStart(2, "0")}
        </p>
      </div>

      {hasMultipleImages ? (
        <ul
          role="list"
          aria-label="Ảnh thu nhỏ sản phẩm"
          className="grid grid-cols-4 gap-2 sm:gap-3"
        >
          {images.map((image, index) => {
            const isActive = index === safeIndex;
            const thumbnailAlt = resolveAlt(image.alt, productName);

            return (
              <li key={image.id}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Xem ảnh ${index + 1} trên ${images.length}: ${thumbnailAlt}`}
                  aria-pressed={isActive}
                  className={cn(
                    "relative block aspect-square w-full overflow-hidden border bg-muted transition-[border-color,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isActive
                      ? "border-champagne"
                      : "border-border opacity-75 hover:border-champagne/70 hover:opacity-100",
                  )}
                >
                  <Image
                    src={image.url}
                    alt={thumbnailAlt}
                    fill
                    sizes={THUMBNAIL_SIZES}
                    loading="lazy"
                    className="object-cover"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
