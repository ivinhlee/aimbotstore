"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Price } from "@/components/shop/price";
import { SheetClose } from "@/components/ui/sheet";
import type { CategoryItem, ProductCard } from "@/types/domain";

type CategoryMenu = { category: CategoryItem; products: ProductCard[] };

const featuredCategoryOrder = [
  { label: "Chuột", slugs: ["mouse", "chuot"], names: ["mouse", "chuot"] },
  { label: "Bàn phím", slugs: ["keyboard", "ban-phim"], names: ["keyboard", "ban phim"] },
  { label: "Tai nghe", slugs: ["headset", "headphone", "tai-nghe"], names: ["headset", "headphone", "tai nghe"] },
  { label: "Lót chuột", slugs: ["mousepad", "mouse-pad", "lot-chuot"], names: ["mousepad", "mouse pad", "lot chuot"] },
];

function normalizeCategoryName(name: string) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("vi");
}

function categoryLabel(category: CategoryItem) {
  const slug = category.slug.toLowerCase();
  const normalizedName = normalizeCategoryName(category.name);
  return featuredCategoryOrder.find(({ slugs }) => slugs.includes(slug))?.label
    ?? featuredCategoryOrder.find(({ names }) => names.includes(normalizedName))?.label
    ?? category.name;
}

function focusMenuAction() {
  requestAnimationFrame(() => document.getElementById("category-menu-all-link")?.focus());
}

export function CategoryMegaMenu({ menus, mobile = false }: { menus: CategoryMenu[]; mobile?: boolean }) {
  const primaryMenus = featuredCategoryOrder.flatMap(({ label, slugs, names }) => {
    const menu = menus.find(({ category }) => slugs.includes(category.slug.toLowerCase()))
      ?? menus.find(({ category }) => names.includes(normalizeCategoryName(category.name)));
    return menu ? [{ ...menu, label }] : [];
  });
  const extraMenus = menus.filter(({ category }) => !primaryMenus.some((menu) => menu.category.id === category.id));
  const [open, setOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [mobileActive, setMobileActive] = useState<string | null>(null);
  const [panelTop, setPanelTop] = useState(72);
  const focusReturnRef = useRef<HTMLButtonElement | null>(null);
  const suppressFocusOpenRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedMenu = menus.find(({ category }) => category.slug === activeSlug);
  const displayedProducts = selectedMenu?.products ?? menus.flatMap(({ products }) => products);
  const uniqueProducts = displayedProducts.filter((product, index, products) => products.findIndex(({ id }) => id === product.id) === index);

  function cancelScheduledClose() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  }

  function scheduleClose() {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => setOpen(false), 300);
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        cancelScheduledClose();
        setOpen(false);
        suppressFocusOpenRef.current = true;
        requestAnimationFrame(() => {
          focusReturnRef.current?.focus();
          suppressFocusOpenRef.current = false;
        });
      }
    }
    function onScroll() {
      setOpen(false);
    }
    function onResize() {
      const header = document.querySelector("header");
      if (header) setPanelTop(header.getBoundingClientRect().bottom);
    }
    window.addEventListener("keydown", onKeyDown);
    onResize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelScheduledClose();
    };
  }, [open]);

  if (mobile) {
    const mobileMenus = [
      { slug: "all", name: "Tất cả sản phẩm", products: uniqueProducts, href: "/shop" },
      ...menus.map(({ category, products }) => ({
        slug: category.slug,
        name: categoryLabel(category),
        products,
        href: `/shop?category=${category.slug}`,
      })),
    ];
    return (
      <div>
        {mobileMenus.map(({ slug, name, products, href }) => (
          <div key={slug} className="border-b border-neutral-200">
            <button
              type="button"
              aria-expanded={mobileActive === slug}
              aria-controls={`mobile-category-panel-${slug}`}
              onClick={() => setMobileActive((current) => current === slug ? null : slug)}
              className="flex min-h-12 w-full items-center justify-between text-left text-sm text-[#111111] focus-visible:outline-2 focus-visible:outline-[#a63f14]"
            >
              {name}
              <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${mobileActive === slug ? "rotate-180" : ""}`} />
            </button>
            <div id={`mobile-category-panel-${slug}`} hidden={mobileActive !== slug} className="pb-3 pl-3">
              {products.slice(0, 4).map((product) => (
                <SheetClose key={product.id} nativeButton={false} render={<Link href={`/product/${product.slug}`} role="link" className="block min-h-10 content-center text-sm text-neutral-700 hover:text-[#a63f14]" />}>
                  {product.name}
                </SheetClose>
              ))}
              {products.length === 0 ? <p className="py-2 text-sm text-neutral-600">Chưa có sản phẩm trong danh mục này.</p> : null}
              <SheetClose nativeButton={false} render={<Link href={href} role="link" className="inline-flex min-h-10 items-center text-sm font-semibold text-[#a63f14]" />}>Xem tất cả <ArrowRight aria-hidden="true" className="ml-2 size-4" /></SheetClose>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="relative flex min-h-18 items-center gap-5 xl:gap-7"
      onPointerEnter={() => { cancelScheduledClose(); setOpen(true); }}
      onPointerLeave={scheduleClose}
      onFocus={() => {
        if (suppressFocusOpenRef.current) return;
        setOpen(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={focusReturnRef}
        aria-expanded={open && activeSlug === null}
        aria-controls="category-mega-menu"
        onPointerEnter={() => setActiveSlug(null)}
        onFocus={(event) => { focusReturnRef.current = event.currentTarget; setActiveSlug(null); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveSlug(null);
            setOpen(true);
            focusMenuAction();
          }
        }}
        onClick={(event) => {
          const opening = !open || activeSlug !== null;
          setActiveSlug(null);
          setOpen(opening);
          if (event.detail === 0 && opening) focusMenuAction();
        }}
        className="inline-flex min-h-11 items-center border-b-2 border-transparent text-sm font-medium text-[#111111] transition-colors hover:border-[#f36b2b] aria-expanded:border-[#f36b2b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f14]"
      >
        Tất cả sản phẩm
      </button>
      {primaryMenus.map(({ category, label }) => (
        <button
          key={category.id}
          type="button"
          aria-expanded={open && activeSlug === category.slug}
          aria-controls="category-mega-menu"
          onPointerEnter={() => { setActiveSlug(category.slug); setOpen(true); }}
          onFocus={(event) => {
            focusReturnRef.current = event.currentTarget;
            if (suppressFocusOpenRef.current) return;
            setActiveSlug(category.slug);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveSlug(category.slug);
              setOpen(true);
              focusMenuAction();
            }
          }}
          onClick={(event) => {
            setActiveSlug(category.slug);
            setOpen(true);
            if (event.detail === 0) focusMenuAction();
          }}
          className={`inline-flex min-h-11 items-center border-b-2 text-sm font-medium transition-colors hover:border-[#f36b2b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f14] ${open && activeSlug === category.slug ? "border-[#f36b2b] text-[#111111]" : "border-transparent text-neutral-700"}`}
        >
          {label}
        </button>
      ))}
      {open ? (
        <section id="category-mega-menu" role="region" aria-label="Sản phẩm nổi bật theo danh mục" onPointerEnter={cancelScheduledClose} onPointerLeave={scheduleClose} style={{ top: panelTop }} className="fixed left-1/2 z-50 w-[min(96vw,82rem)] -translate-x-1/2 border-y border-neutral-200 bg-white px-6 py-7 shadow-xl xl:px-10">
          <div className="grid min-h-80 grid-cols-[13rem_minmax(0,1fr)] gap-8">
            <nav aria-label="Danh mục sản phẩm" className="border-r border-neutral-200 pr-5">
              <p className="mb-3 text-xs tracking-wide text-neutral-600">DANH MỤC</p>
              {[...primaryMenus, ...extraMenus].map(({ category }) => (
                <button
                  key={category.id}
                  type="button"
                  onPointerEnter={() => setActiveSlug(category.slug)}
                  onFocus={() => setActiveSlug(category.slug)}
                  onClick={() => setActiveSlug(category.slug)}
                  className={`flex min-h-10 w-full items-center justify-between border-b border-neutral-200 px-2 text-left text-sm font-medium transition-colors hover:text-[#a63f14] focus-visible:outline-2 focus-visible:outline-[#a63f14] ${activeSlug === category.slug ? "text-[#111111]" : "text-neutral-600"}`}
                >
                  {categoryLabel(category)}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              ))}
              <Link href="/shop" onClick={() => setOpen(false)} className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-[#a63f14] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#a63f14]">Xem toàn bộ cửa hàng</Link>
            </nav>
            <div className="min-w-0">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs tracking-wide text-neutral-600">SẢN PHẨM NỔI BẬT</p>
                  <h2 className="mt-2 text-lg font-semibold uppercase tracking-wide text-[#111111]">{selectedMenu ? categoryLabel(selectedMenu.category) : "Tất cả sản phẩm"}</h2>
                </div>
                <Link id="category-menu-all-link" href={selectedMenu ? `/shop?category=${selectedMenu.category.slug}` : "/shop"} onClick={() => setOpen(false)} className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-[#111111] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#a63f14]">Xem tất cả <ArrowRight aria-hidden="true" className="size-4" /></Link>
              </div>
              {uniqueProducts.length ? (
                <div className="grid grid-cols-3 gap-5 xl:grid-cols-4">
                  {uniqueProducts.slice(0, 4).map((product) => (
                    <Link key={product.id} href={`/product/${product.slug}`} onClick={() => setOpen(false)} className="group min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f14]">
                      <div className="relative aspect-square overflow-hidden bg-neutral-50">
                        {product.imageUrl ? <Image src={product.imageUrl} alt={product.imageAlt || product.name} fill sizes="(min-width: 1280px) 18vw, 24vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-xs tracking-widest text-neutral-500">AIMBOT</div>}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm font-medium text-[#111111] group-hover:text-[#a63f14]">{product.name}</p>
                      <Price price={product.price} salePrice={product.salePrice} size="sm" className="mt-1" />
                    </Link>
                  ))}
                </div>
              ) : <p className="border-t border-neutral-200 py-8 text-sm text-neutral-600">Danh mục này chưa có sản phẩm.</p>}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
