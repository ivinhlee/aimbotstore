"use client";

import { useRef, useState } from "react";
import { ProductGrid } from "@/components/shop/product-grid";
import type { ProductCard } from "@/types/domain";

export type FeaturedTab = {
  id: string;
  name: string;
  description: string | null;
  products: ProductCard[];
};

export function FeaturedTabs({ tabs }: { tabs: FeaturedTab[] }) {
  const [index, setIndex] = useState(0);
  const tablistRef = useRef<HTMLDivElement>(null);
  const count = tabs.length;

  // Focus follows selection cho phím mũi tên (roving tabindex đơn giản)
  const focusTab = (next: number) => {
    const buttons = tablistRef.current?.querySelectorAll<HTMLButtonElement>("[role='tab']");
    buttons?.[next]?.focus();
  };

  const onKeyNav = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = (index + 1) % count;
      setIndex(next);
      focusTab(next);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const next = (index - 1 + count) % count;
      setIndex(next);
      focusTab(next);
    }
  };

  return (
    <div>
      <div
        ref={tablistRef}
        role="tablist"
        aria-label="Nhóm sản phẩm nổi bật"
        onKeyDown={onKeyNav}
        className="flex gap-2 overflow-x-auto border-b border-border pb-px [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            id={`featured-tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={i === index}
            aria-controls={`featured-panel-${tab.id}`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
            className={`min-h-11 shrink-0 px-4 text-sm tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              i === index
                ? "border-b-2 border-champagne font-medium text-foreground"
                : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      <div className="mt-8 overflow-hidden sm:mt-10">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {tabs.map((tab, i) => (
            <div
              key={tab.id}
              id={`featured-panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`featured-tab-${tab.id}`}
              aria-hidden={i !== index}
              inert={i !== index}
              className={`w-full shrink-0 px-0.5 ${i === index ? "" : "max-h-0 overflow-hidden"}`}
            >
              {tab.description?.trim() ? (
                <p className="mb-6 max-w-xl text-sm leading-7 text-muted-foreground">{tab.description}</p>
              ) : null}
              {tab.products.length > 0 ? (
                <ProductGrid products={tab.products} />
              ) : (
                <p className="text-sm text-muted-foreground">Nhóm này chưa có sản phẩm.</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
