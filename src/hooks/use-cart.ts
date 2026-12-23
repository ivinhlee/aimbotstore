"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import type { CartLine } from "@/types/domain";

const CART_STORAGE_KEY = "aimbot_cart_v1";
const CART_CHANGE_EVENT = "aimbot-cart-change";
const EMPTY_CART_SNAPSHOT = "[]";
const MAX_CART_LINES = 50;
const MAX_QUANTITY = 99;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let fallbackSnapshot: string | null = null;

export type AddCartItem = CartLine;

export type CartContextValue = {
  items: CartLine[];
  addItem: (item: AddCartItem, stock?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  count: number;
  subtotal: number;
  hydrated: boolean;
};

export const CartContext = createContext<CartContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCartLine(value: unknown): value is CartLine {
  if (!isRecord(value)) return false;

  return (
    typeof value.productId === "string" &&
    UUID_PATTERN.test(value.productId) &&
    typeof value.slug === "string" &&
    value.slug.length >= 2 &&
    value.slug.length <= 120 &&
    typeof value.name === "string" &&
    value.name.length >= 2 &&
    value.name.length <= 120 &&
    (typeof value.imageUrl === "string" || value.imageUrl === null) &&
    (typeof value.imageUrl !== "string" || value.imageUrl.length <= 2_000) &&
    typeof value.unitPrice === "number" &&
    Number.isSafeInteger(value.unitPrice) &&
    value.unitPrice > 0 &&
    value.unitPrice <= 999_999_999 &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    value.quantity <= MAX_QUANTITY
  );
}

function normalizeCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];

  const lines = new Map<string, CartLine>();

  for (const candidate of value) {
    if (!isCartLine(candidate)) continue;

    const existing = lines.get(candidate.productId);
    if (existing) {
      existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + candidate.quantity);
      continue;
    }

    if (lines.size < MAX_CART_LINES) {
      lines.set(candidate.productId, { ...candidate });
    }
  }

  return Array.from(lines.values());
}

function readSnapshot(): string {
  if (fallbackSnapshot !== null) return fallbackSnapshot;

  try {
    return window.localStorage.getItem(CART_STORAGE_KEY) ?? EMPTY_CART_SNAPSHOT;
  } catch {
    return EMPTY_CART_SNAPSHOT;
  }
}

function getServerSnapshot(): null {
  return null;
}

function parseSnapshot(snapshot: string | null): CartLine[] {
  if (snapshot === null) return [];

  try {
    return normalizeCart(JSON.parse(snapshot) as unknown);
  } catch {
    return [];
  }
}

function subscribeToCart(onChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      fallbackSnapshot = null;
      onChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CART_CHANGE_EVENT, onChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CART_CHANGE_EVENT, onChange);
  };
}

function notifyCartChange(): void {
  window.dispatchEvent(new Event(CART_CHANGE_EVENT));
}

function commitCart(items: CartLine[]): void {
  const snapshot = JSON.stringify(normalizeCart(items));

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, snapshot);
    fallbackSnapshot = null;
  } catch {
    // Keep the cart usable for this page session when browser storage is blocked.
    fallbackSnapshot = snapshot;
  }

  notifyCartChange();
}

function getCurrentCart(): CartLine[] {
  return parseSnapshot(readSnapshot());
}

function addItem(item: AddCartItem, stock?: number): void {
  if (!isCartLine(item)) return;

  const stockLimit =
    typeof stock === "number" && Number.isInteger(stock) && stock >= 0
      ? Math.min(MAX_QUANTITY, stock)
      : MAX_QUANTITY;
  if (stockLimit === 0) return;

  const items = getCurrentCart();
  const existing = items.find((line) => line.productId === item.productId);

  if (existing) {
    existing.quantity = Math.min(stockLimit, existing.quantity + item.quantity);
    commitCart(items);
    return;
  }

  if (items.length >= MAX_CART_LINES) return;

  commitCart([
    ...items,
    { ...item, quantity: Math.min(stockLimit, item.quantity) },
  ]);
}

function updateQuantity(productId: string, quantity: number): void {
  if (
    !UUID_PATTERN.test(productId) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return;
  }

  const items = getCurrentCart();
  const item = items.find((line) => line.productId === productId);
  if (!item) return;

  item.quantity = quantity;
  commitCart(items);
}

function removeItem(productId: string): void {
  if (!UUID_PATTERN.test(productId)) return;
  commitCart(getCurrentCart().filter((line) => line.productId !== productId));
}

function clearCart(): void {
  commitCart([]);
}

export function useCartStore(): CartContextValue {
  const snapshot = useSyncExternalStore(
    subscribeToCart,
    readSnapshot,
    getServerSnapshot,
  );
  const items = parseSnapshot(snapshot);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  return {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    count,
    subtotal,
    hydrated: snapshot !== null,
  };
}

export function useCart(): CartContextValue {
  const cart = useContext(CartContext);

  if (!cart) {
    throw new Error("useCart phải được dùng bên trong CartProvider.");
  }

  return cart;
}
