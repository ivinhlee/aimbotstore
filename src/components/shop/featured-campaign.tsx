"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import type { FeaturedCampaign as CampaignConfig } from "@/lib/validators/featured-campaign";
import type { FeaturedCampaignProduct } from "@/server/queries/featured-campaign";

type Props = { campaign: CampaignConfig; products: FeaturedCampaignProduct[] };
type Remaining = { days: number; hours: number; minutes: number; seconds: number } | null;

function contrast(first: string, second: string) {
  const values = [first, second].map((color) => {
    const channels = color.slice(1).match(/../g)?.map((part) => parseInt(part, 16) / 255) ?? [0, 0, 0];
    return channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  }).sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function readableColor(...backgrounds: string[]) {
  const minimumContrast = (foreground: string) =>
    Math.min(...backgrounds.map((background) => contrast(foreground, background)));
  return minimumContrast("#000000") >= minimumContrast("#FFFFFF") ? "#000000" : "#FFFFFF";
}

function Countdown({ endsAt, accent }: { endsAt: string | null; accent: string }) {
  const [remaining, setRemaining] = useState<Remaining>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const end = endsAt ? Date.parse(endsAt) : NaN;
    const update = () => {
      const seconds = Number.isFinite(end) ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : 0;
      setRemaining(Number.isFinite(end) && seconds > 0 ? {
        days: Math.floor(seconds / 86400),
        hours: Math.floor((seconds % 86400) / 3600),
        minutes: Math.floor((seconds % 3600) / 60),
        seconds: seconds % 60,
      } : null);
      setReady(true);
      return Number.isFinite(end) && seconds > 0;
    };
    update();
    if (!endsAt || !Number.isFinite(end) || end <= Date.now()) return;
    const timer = window.setInterval(() => {
      if (!update()) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  const ended = ready && endsAt !== null && remaining === null;
  const message = !endsAt ? "Thời gian sự kiện sẽ được công bố" : ended ? "Sự kiện đã kết thúc" : "Thời gian còn lại";
  const formattedEnd = endsAt ? new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(endsAt)) : null;
  const parts = remaining ? [
    [remaining.days, "ngày"], [remaining.hours, "giờ"], [remaining.minutes, "phút"], [remaining.seconds, "giây"],
  ] as const : [];

  return (
    <div className="mt-8 border-y border-current/15 py-5" aria-label={message}>
      <p className="font-mono text-xs tracking-[0.16em] uppercase">{message}</p>
      {formattedEnd ? <p className="mt-2 text-sm">Kết thúc: {formattedEnd} (giờ Việt Nam)</p> : null}
              {remaining ? (
        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-mono tabular-nums" aria-live="off">
          {parts.map(([value, label]) => <div key={label} className="flex items-baseline gap-1.5"><dt className="sr-only">{label}</dt><dd className="text-2xl font-semibold" style={{ color: accent }}>{String(value).padStart(2, "0")}</dd><span className="text-xs opacity-75">{label}</span></div>)}
        </dl>
      ) : null}
    </div>
  );
}

export function FeaturedCampaign({ campaign, products }: Props) {
  const backgroundColors = campaign.backgroundMode === "gradient"
    ? [campaign.backgroundColor, campaign.gradientEndColor]
    : [campaign.backgroundColor];
  const textColor = readableColor(...backgroundColors);
  const contentSurface = campaign.backgroundMode === "solid"
    ? campaign.backgroundColor
    : textColor === "#FFFFFF" ? "#0A0A0B" : "#FFFFFF";
  const gearAccentTextColor = contrast(campaign.accentColor, contentSurface) >= 4.5
    ? campaign.accentColor
    : textColor;
  const mutedColor = backgroundColors.every((background) => contrast("#666666", background) >= 4.5) ? "#666666" : textColor;
  const accentTextColor = backgroundColors.every((background) => contrast(campaign.accentColor, background) >= 4.5)
    ? campaign.accentColor
    : textColor;
  const campaignBackground = campaign.backgroundMode === "gradient"
    ? campaign.gradientType === "radial"
      ? `radial-gradient(circle, ${campaign.backgroundColor} 0%, ${campaign.gradientEndColor} 100%)`
      : `linear-gradient(135deg, ${campaign.backgroundColor} 0%, ${campaign.gradientEndColor} 100%)`
    : campaign.backgroundColor;
  const categories = [...new Map(products.filter((item) => item.category).map(({ category }) => [category!.slug, category!])).values()];
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const visibleProducts = activeCategory === null ? products : products.filter(({ category }) => category?.slug === activeCategory);

  function moveCategory(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const options: (string | null)[] = [null, ...categories.map(({ slug }) => slug)];
    const index = options.indexOf(activeCategory);
    const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (index + (event.key === "ArrowRight" ? 1 : options.length - 1)) % options.length;
    const nextCategory = options[next] ?? null;
    setActiveCategory(nextCategory);
    requestAnimationFrame(() => document.getElementById(nextCategory === null ? "campaign-tab-all" : `campaign-tab-category-${nextCategory}`)?.focus());
  }

  return (
    <div style={{ background: campaignBackground, color: textColor, "--campaign-accent": campaign.accentColor } as React.CSSProperties}>
      <section className="relative overflow-hidden border-b border-current/15">
        <div className={campaign.layout === "grid" ? "mx-auto grid min-h-[min(76vh,52rem)] w-full max-w-7xl items-end gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:px-10" : "mx-auto flex min-h-[min(76vh,52rem)] w-full max-w-7xl flex-col justify-center gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:px-10"}>
          <div
            className="max-w-3xl border border-current/10 p-5 sm:p-7"
            style={{ backgroundColor: textColor === "#FFFFFF" ? "rgba(10, 10, 11, 0.94)" : "rgba(255, 255, 255, 0.94)" }}
          >
            <h1 className="mt-6 max-w-full break-words font-display text-5xl leading-[0.96] tracking-[-0.035em] sm:text-7xl lg:text-[6rem]">{campaign.title}</h1>
            {campaign.description ? <p className="mt-6 max-w-2xl text-lg leading-8" style={{ color: mutedColor }}>{campaign.description}</p> : null}
            <Countdown endsAt={campaign.endsAt} accent={accentTextColor} />
            <a href="#campaign-gear" className="mt-7 inline-flex min-h-12 items-center gap-3 border px-5 text-sm font-semibold transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-4" style={{ backgroundColor: campaign.accentColor, borderColor: campaign.accentColor, color: readableColor(campaign.accentColor), outlineColor: accentTextColor }}>
              Xem bộ sưu tập <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
          <div aria-hidden="true" className={campaign.layout === "grid" ? "relative flex min-h-52 items-center justify-center overflow-hidden border border-current/15 sm:min-h-72" : "relative min-h-40 w-full overflow-hidden border border-current/15 sm:min-h-64"}>
            {campaign.imageUrl ? <Image src={campaign.imageUrl} alt="" fill unoptimized loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" /> : <span aria-hidden="true" className="absolute inset-5 border border-current/15"><span className="absolute top-1/2 left-1/2 h-12 w-px -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[var(--campaign-accent)]" /><span className="absolute top-1/2 left-1/2 h-12 w-px -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-[var(--campaign-accent)]" /></span>}
          </div>
        </div>
      </section>

      <section id="campaign-gear" aria-labelledby="campaign-gear-title" className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="border border-current/10 p-5 sm:p-8" style={{ backgroundColor: contentSurface, color: textColor }}>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><h2 id="campaign-gear-title" className="font-display text-4xl tracking-[-0.025em] sm:text-5xl">Chọn món gear của bạn</h2></div>
          {products.length ? <p className="font-mono text-sm" style={{ color: mutedColor }}>{products.length} sản phẩm</p> : null}
        </div>
        {products.length ? <>
          <div role="group" aria-label="Lọc sản phẩm theo danh mục" onKeyDown={moveCategory} className="mt-8 flex gap-3 overflow-x-auto border-b border-current/15 pb-3">
          {[{ slug: null, name: "Tất cả" }, ...categories].map(({ slug, name }) => <button key={slug === null ? "tab-all" : `category:${slug}`} id={slug === null ? "campaign-tab-all" : `campaign-tab-category-${slug}`} type="button" aria-pressed={activeCategory === slug} onClick={() => setActiveCategory(slug)} className="min-h-11 shrink-0 border-b-2 px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2" style={{ borderColor: activeCategory === slug ? gearAccentTextColor : "transparent", color: activeCategory === slug ? gearAccentTextColor : textColor, outlineColor: gearAccentTextColor }}>{name}</button>)}
          </div>
          <div className={campaign.layout === "rail" ? "mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 [scrollbar-width:thin]" : "mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"}>
            {visibleProducts.map(({ product }) => (
              <div
                key={product.id}
                className={campaign.layout === "rail" ? "w-[min(78vw,19rem)] shrink-0 snap-start px-3 pb-4 pt-3 sm:w-[min(42vw,21rem)]" : "min-w-0 px-3 pb-4 pt-3"}
                style={{
                  color: textColor,
                  backgroundColor: contentSurface,
                  ["--campaign-accent" as string]: gearAccentTextColor,
                  ["--campaign-accent-contrast" as string]: readableColor(gearAccentTextColor),
                  ["--campaign-focus" as string]: gearAccentTextColor,
                  ["--campaign-text" as string]: textColor,
                  ["--campaign-muted" as string]: mutedColor,
                  ["--campaign-placeholder" as string]: `color-mix(in srgb, ${textColor} 6%, ${contentSurface})`,
                  ["--campaign-border" as string]: `color-mix(in srgb, ${textColor} 20%, ${campaign.backgroundColor})`,
                  ["--foreground" as string]: textColor,
                  ["--muted-foreground" as string]: mutedColor,
                  ["--primary" as string]: accentTextColor,
                }}
              >
                <ProductCard product={product} campaignTone />
              </div>
            ))}
          </div>
        </> : <div className="mt-8 border border-dashed border-current/20 px-6 py-16 text-center"><p className="font-display text-3xl">Sản phẩm đang được chuẩn bị</p><p className="mx-auto mt-3 max-w-lg leading-7" style={{ color: mutedColor }}>Bộ sưu tập sẽ xuất hiện tại đây khi gear được chọn trong phần quản trị.</p><Link href="/shop" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4" style={{ color: gearAccentTextColor, outlineColor: gearAccentTextColor }}>Khám phá cửa hàng <ArrowUpRight aria-hidden="true" className="size-4" /></Link></div>}
        </div>
      </section>
    </div>
  );
}
