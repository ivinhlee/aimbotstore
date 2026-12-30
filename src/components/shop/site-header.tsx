import Link from "next/link";
import { ArrowUpRight, Menu, ShoppingBag, X } from "lucide-react";
import { getCategories, getShopProducts, getSiteSettings } from "@/server/queries/public";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CartCount } from "@/components/shop/cart-provider";
import { CategoryMegaMenu } from "@/components/shop/category-mega-menu";

const navigation = [
  { href: "/track-order", label: "Tra cứu đơn hàng" },
  { href: "/account", label: "Tài khoản" },
] as const;

export async function SiteHeader() {
  const [categories, settings] = await Promise.all([
    getCategories(),
    getSiteSettings(),
  ]);
  const promoText = settings.promoNavText?.trim() ?? "";
  const promoHref = settings.promoNavHref?.trim() ?? "";
  const categoryMenus = await Promise.all(categories.map(async (category) => ({
    category,
    products: (await getShopProducts({ q: "", category: category.slug, brand: null, min: null, max: null, sort: "featured", page: 1 })).items,
  })));

  return (
    <header className="relative z-10 border-b border-neutral-200 bg-white text-[#111111]">
      {promoText && promoHref ? (
        <Link
          href={promoHref}
          className="block bg-[#111111] py-2 text-center text-xs tracking-[0.08em] text-white transition-colors hover:text-[#ff9a6c] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#ff9a6c]"
        >
          {promoText}
        </Link>
      ) : null}
      <div className="mx-auto flex min-h-18 w-full max-w-[92rem] items-center justify-between gap-3 px-5 sm:px-8 lg:px-8 2xl:px-10">
        <Link
          href="/"
          aria-label="aimbot — về trang chủ"
          className="group inline-flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span aria-hidden="true" className="h-7 w-px bg-[#f36b2b]" />
          <span className="font-display text-[1.9rem] leading-none font-semibold tracking-[0.04em] text-[#111111]">
            aimbot
          </span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {categories.length > 0 ? (
            <CategoryMegaMenu menus={categoryMenus} />
          ) : (
            <Link
              href="/shop"
              className="min-h-11 content-center text-sm text-neutral-700 transition-colors hover:text-[#a63f14] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63f14]"
            >
              Cửa hàng
            </Link>
          )}
          <Link
            href="/featured"
            className="min-h-11 content-center font-semibold text-[#a63f14] transition-colors hover:text-[#7f300f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63f14]"
          >
            AIMBOT × TenZ
          </Link>
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-h-11 content-center text-sm text-neutral-700 transition-colors hover:text-[#a63f14] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63f14]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <Link
            href="/cart"
            className="relative inline-flex size-11 items-center justify-center text-[#111111] transition-colors hover:text-[#a63f14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f14]"
          >
            <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.5} />
            <CartCount />
          </Link>

          <Sheet>
            <SheetTrigger
              aria-label="Mở menu điều hướng"
              className="inline-flex size-11 items-center justify-center border border-neutral-300 text-[#111111] transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f14] lg:hidden"
            >
              <Menu aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              className="w-[min(88vw,24rem)] gap-0 border-l border-neutral-200 bg-white p-0 text-[#111111]"
            >
              <SheetHeader className="border-b border-border px-6 py-7">
                <SheetTitle className="font-display text-3xl font-medium tracking-wide">
                  Khám phá aimbot
                </SheetTitle>
                <SheetDescription>
                  Gaming gear được tuyển chọn cho từng chuyển động chính xác.
                </SheetDescription>
              </SheetHeader>
              <SheetClose
                aria-label="Đóng menu"
                className="absolute top-5 right-5 inline-flex size-11 items-center justify-center text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
                <span className="sr-only">Đóng menu</span>
              </SheetClose>
              <nav aria-label="Điều hướng trên thiết bị di động" className="px-6 py-3">
                {categoryMenus.length > 0 ? <div className="border-b border-neutral-200 py-2"><CategoryMegaMenu menus={categoryMenus} mobile /></div> : <SheetClose nativeButton={false} render={<Link href="/shop" className="flex min-h-12 items-center border-b border-neutral-200 text-sm">Cửa hàng</Link>} />}
                <SheetClose
                  nativeButton={false}
                  render={<Link href="/featured" className="group flex min-h-16 w-full items-center justify-between border-b border-border/80 text-left text-sm font-semibold tracking-[0.08em] text-[#a63f14] transition-colors hover:text-[#7f300f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f14]" />}
                >
                  <span>AIMBOT × TenZ</span>
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </SheetClose>
                {navigation.map((item, index) => (
                  <SheetClose
                    key={item.href}
                    nativeButton={false}
                    render={
                      <Link
                        href={item.href}
                        className="group flex min-h-16 w-full items-center justify-between border-b border-border/80 text-left text-sm tracking-[0.08em] text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      />
                    }
                  >
                    <span>{item.label}</span>
                    <span className="flex items-center gap-3 text-muted-foreground">
                      <span className="font-mono text-[0.65rem]">0{index + 1}</span>
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </span>
                  </SheetClose>
                ))}
                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/cart"
                      className="group flex min-h-16 w-full items-center justify-between border-b border-border/80 text-left text-sm tracking-[0.08em] text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    />
                  }
                >
                  <span>Giỏ hàng</span>
                  <ShoppingBag aria-hidden="true" className="size-4" strokeWidth={1.5} />
                </SheetClose>
              </nav>
              <p className="mt-auto px-6 pb-8 font-mono text-[0.65rem] tracking-[0.18em] text-muted-foreground">
                CHÍNH XÁC TRONG TỪNG CHI TIẾT
              </p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
