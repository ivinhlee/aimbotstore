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
  addItem: (item: AddCartItem) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string | null) => void;
  removeItem: (productId: string, variantId?: string | null) => void;
  clearCart: () => void;
  count: number;
  subtotal: number;
  hydrated: boolean;
};

export const CartContext = createContext<CartContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Snapshot `stock` hợp lệ ⇔ số nguyên an toàn ≥ 0; sai kiểu/không hợp lệ → `undefined` (D-030).
 */
export function sanitizeStock(value: unknown): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
}

/**
 * Snapshot `isActive` hợp lệ ⇔ boolean; sai kiểu/không hợp lệ → `undefined` (D-030).
 */
export function sanitizeIsActive(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

/**
 * Chuẩn hóa snapshot `stock`/`isActive` của một dòng giỏ (D-030).
 * Không hợp lệ/thiếu → bỏ hẳn key (tương đương `undefined`), không bao giờ ghi sai kiểu.
 */
export function sanitizeCartLine(line: CartLine): CartLine {
  const sanitized: CartLine = {
    productId: line.productId,
    ...(line.variantId ? { variantId: line.variantId } : {}),
    ...(line.variantLabel ? { variantLabel: line.variantLabel } : {}),
    slug: line.slug,
    name: line.name,
    imageUrl: line.imageUrl,
    unitPrice: line.unitPrice,
    quantity: line.quantity,
  };
  const stock = sanitizeStock(line.stock);
  const isActive = sanitizeIsActive(line.isActive);
  if (stock !== undefined) sanitized.stock = stock;
  if (isActive !== undefined) sanitized.isActive = isActive;
  return sanitized;
}

function applySnapshot(target: CartLine, source: CartLine): void {
  if (source.variantLabel) target.variantLabel = source.variantLabel;
  else delete target.variantLabel;
  if (source.stock !== undefined) target.stock = source.stock;
  else delete target.stock;
  if (source.isActive !== undefined) target.isActive = source.isActive;
  else delete target.isActive;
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
    value.quantity <= MAX_QUANTITY &&
    (value.variantId == null || (typeof value.variantId === "string" && UUID_PATTERN.test(value.variantId))) &&
    (value.variantLabel == null || (typeof value.variantLabel === "string" && value.variantLabel.length <= 255))
  );
}

function sameLine(a: CartLine, b: CartLine): boolean {
  return a.productId === b.productId && (a.variantId ?? null) === (b.variantId ?? null);
}

function normalizeCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];

  const lines = new Map<string, CartLine>();

  for (const candidate of value) {
    if (!isCartLine(candidate)) continue;

    const key = `${candidate.productId}:${candidate.variantId ?? ""}`;
    const existing = lines.get(key);
    if (existing) {
      // Dedupe: giữ snapshot của dòng xuất hiện đầu tiên, chỉ cộng dồn quantity.
      existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + candidate.quantity);
      continue;
    }

    if (lines.size < MAX_CART_LINES) {
      lines.set(key, sanitizeCartLine(candidate));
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

function addItem(item: AddCartItem): void {
  if (!isCartLine(item)) return;

  const sanitizedItem = sanitizeCartLine(item);
  const snapStock = sanitizedItem.stock;
  const snapIsActive = sanitizedItem.isActive;
  const stockLimit =
    snapStock !== undefined ? Math.min(MAX_QUANTITY, snapStock) : MAX_QUANTITY;
  const isUnavailable = snapIsActive === false || stockLimit === 0;

  const items = getCurrentCart();
  const existing = items.find((line) => sameLine(line, item));

  if (existing) {
    // Luôn ghi đè snapshot bằng giá trị đã sanitize của lần gọi mới nhất (kể cả undefined).
    applySnapshot(existing, sanitizedItem);

    // Sản phẩm đã ẩn/hết hàng: giữ nguyên quantity để /cart cảnh báo, không tăng/kẹp về 0/xóa dòng.
    if (!isUnavailable) {
      existing.quantity = Math.min(stockLimit, existing.quantity + item.quantity);
    }

    commitCart(items);
    return;
  }

  if (isUnavailable || items.length >= MAX_CART_LINES) return;

  commitCart([
    ...items,
    { ...sanitizedItem, quantity: Math.min(stockLimit, item.quantity) },
  ]);
}

function updateQuantity(productId: string, quantity: number, variantId?: string | null): void {
  if (
    !UUID_PATTERN.test(productId) ||
    (variantId != null && !UUID_PATTERN.test(variantId)) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return;
  }

  const items = getCurrentCart();
  const item = items.find((line) => line.productId === productId && (line.variantId ?? null) === (variantId ?? null));
  if (!item) return;

  item.quantity = quantity;
  commitCart(items);
}

function removeItem(productId: string, variantId?: string | null): void {
  if (!UUID_PATTERN.test(productId) || (variantId != null && !UUID_PATTERN.test(variantId))) return;
  commitCart(getCurrentCart().filter((line) => line.productId !== productId || (line.variantId ?? null) !== (variantId ?? null)));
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
