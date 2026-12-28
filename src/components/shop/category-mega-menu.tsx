"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Price } from "@/components/shop/price";
import type { CategoryItem, ProductCard } from "@/types/domain";

type CategoryMenu = { category: CategoryItem; products: ProductCard[] };

export function CategoryMegaMenu({ menus, mobile = false }: { menus: CategoryMenu[]; mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(menus[0]?.category.slug ?? "");
  const [mobileActive, setMobileActive] = useState("");
  const selected = menus.find(({ category }) => category.slug === active);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className={mobile ? "" : "relative"}>
      {!mobile ? <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="category-mega-menu"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center gap-1 text-xs tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring aria-expanded:text-foreground"
      >
        Sản phẩm <ChevronDown aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
      </button>
      {open ? (
        <div id="category-mega-menu" className="absolute top-full left-1/2 z-50 hidden w-[min(88vw,62rem)] -translate-x-1/2 border border-border bg-background shadow-xl lg:block" role="region" aria-label="Danh mục sản phẩm">
          <div className="grid min-h-80 grid-cols-[13rem_1fr]">
            <nav aria-label="Danh mục" className="border-r border-border p-5">
              <p className="mb-3 font-mono text-[0.62rem] tracking-[0.2em] text-muted-foreground">DANH MỤC</p>
              {menus.map(({ category }) => (
                <Link key={category.id} href={`/shop?category=${category.slug}`} onFocus={() => setActive(category.slug)} onClick={() => setOpen(false)} className={`flex min-h-11 items-center justify-between border-b border-border/70 px-2 text-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring ${active === category.slug ? "text-primary" : "text-foreground"}`}>
                  {category.name}<ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
              ))}
              <Link href="/shop" onClick={() => setOpen(false)} className="mt-4 inline-flex min-h-10 items-center text-xs tracking-[0.08em] text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">Xem tất cả danh mục</Link>
            </nav>
            <div className="p-5">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl font-medium">{selected?.category.name ?? "Sản phẩm tiêu biểu"}</h2>
                {selected ? <Link href={`/shop?category=${selected.category.slug}`} onClick={() => setOpen(false)} className="text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">Khám phá <span aria-hidden="true">↗</span></Link> : null}
              </div>
              {selected?.products.length ? <div className="grid grid-cols-3 gap-4">{selected.products.slice(0, 3).map((product) => <Link key={product.id} href={`/product/${product.slug}`} onClick={() => setOpen(false)} className="group min-w-0 focus-visible:outline-2 focus-visible:outline-ring">
                <div className="relative aspect-square overflow-hidden border border-border bg-muted">{product.imageUrl ? <Image src={product.imageUrl} alt={product.imageAlt || product.name} fill sizes="(min-width: 1024px) 18vw, 30vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center font-mono text-[0.6rem] tracking-widest text-muted-foreground">AIMBOT</div>}</div>
                <p className="mt-2 line-clamp-2 text-sm text-foreground group-hover:text-primary">{product.name}</p><Price price={product.price} salePrice={product.salePrice} size="sm" className="mt-1" />
              </Link>)}</div> : <p className="border-t border-border py-8 text-sm text-muted-foreground">Chưa có sản phẩm tiêu biểu trong danh mục này.</p>}
            </div>
          </div>
        </div>
      ) : null}
      </> : null}
      {mobile ? <div>
        {menus.map(({ category, products }) => <div key={category.id} className="border-b border-border/70">
          <button type="button" aria-expanded={mobileActive === category.slug} aria-controls={`mobile-category-panel-${category.slug}`} onClick={() => setMobileActive((value) => value === category.slug ? "" : category.slug)} className="flex min-h-12 w-full items-center justify-between text-left text-sm focus-visible:outline-2 focus-visible:outline-ring">{category.name}<ChevronDown aria-hidden="true" className="size-4" /></button>
          <div id={`mobile-category-panel-${category.slug}`} hidden={mobileActive !== category.slug} className="pb-3 pl-3">{products.length ? products.slice(0, 3).map((product) => <Link key={product.id} href={`/product/${product.slug}`} className="block min-h-10 content-center text-sm text-muted-foreground hover:text-foreground">{product.name}</Link>) : <p className="py-2 text-xs text-muted-foreground">Chưa có sản phẩm tiêu biểu.</p>}<Link href={`/shop?category=${category.slug}`} className="inline-flex min-h-10 items-center text-xs text-champagne">Xem danh mục</Link></div>
        </div>)}
      </div> : null}
    </div>
  );
}
