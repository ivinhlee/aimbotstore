"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { BannerItem } from "@/types/domain";

const ROTATE_INTERVAL_MS = 6000;

export function HeroBanner({ banners }: { banners: BannerItem[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  const goTo = useCallback(
    (next: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = ((next % count) + count) % count;
      const slide = track.children[clamped] as HTMLElement | undefined;
      if (slide) {
        track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: "smooth" });
      }
      setIndex(clamped);
    },
    [count],
  );

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => {
        const next = (current + 1) % count;
        const track = trackRef.current;
        const slide = track?.children[next] as HTMLElement | undefined;
        if (track && slide) {
          track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: "smooth" });
        }
        return next;
      });
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return;
    const slide = track.children[0] as HTMLElement;
    const step = slide.offsetWidth + 16; // gap-4
    const next = Math.round(track.scrollLeft / step);
    setIndex(Math.max(0, Math.min(count - 1, next)));
  };

  return (
    <section
      aria-label="Banner khuyến mãi"
      aria-roledescription="băng chuyền"
      className="relative bg-white text-[#111111]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul
        ref={trackRef}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pt-10 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] md:px-0 md:pt-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((banner, i) => {
          const content = (
            <>
              {banner.imageUrl ? (
                <Image
                  src={banner.imageUrl}
                  alt={banner.title}
                  fill
                  sizes="100vw"
                  preload={i === 0}
                  className="object-cover opacity-80"
                />
              ) : null}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-white via-white/45 to-transparent"
              />
              <div className="relative mt-auto w-full px-6 pb-12 sm:px-10 md:pb-16 lg:px-14">
                <p className="flex items-center gap-3 font-mono text-xs tracking-[0.22em] text-[#b94313]">
                  <span aria-hidden="true" className="h-px w-8 bg-[#f36b2b]" />
                  AIMBOT · ƯU ĐÃI
                </p>
                <h2 className="mt-4 max-w-3xl font-display text-[clamp(2.4rem,7vw,5rem)] leading-[1.02] font-medium tracking-[-0.03em]">
                  {banner.title}
                </h2>
                {banner.subtitle?.trim() ? (
                  <p className="mt-4 max-w-xl text-sm leading-7 text-neutral-700 sm:text-base">
                    {banner.subtitle}
                  </p>
                ) : null}
                {banner.href ? (
                  <span className="mt-7 inline-flex min-h-12 items-center gap-3 bg-[#f36b2b] px-6 text-sm font-semibold text-[#111111] transition-colors group-hover:bg-[#ff8b52]">
                    Khám phá ngay
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </span>
                ) : null}
              </div>
            </>
          );
          const slideClass =
            "relative flex aspect-[4/5] w-[85%] shrink-0 snap-center flex-col justify-end overflow-hidden sm:aspect-[16/10] md:aspect-[16/6] md:w-full";
          return (
            <li key={banner.id} className={slideClass} aria-hidden={i !== index} inert={i !== index}>
              {banner.href ? (
                <Link href={banner.href} className="group absolute inset-0 flex flex-col">
                  {content}
                </Link>
              ) : (
                <div className="absolute inset-0 flex flex-col">{content}</div>
              )}
            </li>
          );
        })}
      </ul>

      {count > 1 ? (
        <>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 md:bottom-6">
            {banners.map((banner, i) => (
              <button
                key={banner.id}
                type="button"
                aria-label={`Chuyển đến banner ${i + 1}: ${banner.title}`}
                aria-current={i === index}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f36b2b] ${
                  i === index ? "w-7 bg-[#f36b2b]" : "w-2 bg-neutral-400 hover:bg-neutral-600"
                }`}
              />
            ))}
          </div>
          <div className="absolute top-1/2 right-4 hidden -translate-y-1/2 flex-col gap-2 md:flex">
            <button
              type="button"
              aria-label="Banner trước"
              onClick={() => goTo(index - 1)}
              className="inline-flex size-11 items-center justify-center border border-neutral-400 text-[#111111] transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f36b2b]"
            >
              <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label="Banner tiếp theo"
              onClick={() => goTo(index + 1)}
              className="inline-flex size-11 items-center justify-center border border-neutral-400 text-[#111111] transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f36b2b]"
            >
              <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
