"use client";

import type { ReactNode } from "react";
import { CartContext, useCart, useCartStore } from "@/hooks/use-cart";

type CartProviderProps = {
  children: ReactNode;
};

export function CartProvider({ children }: CartProviderProps) {
  const cart = useCartStore();

  return <CartContext.Provider value={cart}>{children}</CartContext.Provider>;
}

export function CartCount() {
  const { count, hydrated } = useCart();

  return (
    <>
      {hydrated && count > 0 ? (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-champagne px-1 font-mono text-[0.6rem] leading-none font-semibold text-obsidian"
        >
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        Giỏ hàng{hydrated && count > 0 ? `, ${count} sản phẩm` : ""}
      </span>
    </>
  );
}
