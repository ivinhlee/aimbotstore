"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

type AddToCartFormProps = {
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
  slug: string;
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  stock: number;
};

type Feedback = {
  tone: "success" | "error";
  message: string;
};

const MAX_ORDER_QUANTITY = 99;

export function AddToCartForm({
  productId,
  variantId = null,
  variantLabel = null,
  slug,
  name,
  imageUrl,
  unitPrice,
  stock,
}: AddToCartFormProps) {
  const { addItem, items, hydrated } = useCart();
  const [quantityText, setQuantityText] = useState("1");
  const [quantityError, setQuantityError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const maxQuantity = Math.min(
    MAX_ORDER_QUANTITY,
    Math.max(0, Math.floor(stock)),
  );
  const displayedQuantityText = Number(quantityText) > maxQuantity
    ? String(maxQuantity || 1)
    : quantityText;
  const isOutOfStock = maxQuantity <= 0;
  const inputId = `product-quantity-${productId}`;
  const hintId = `product-quantity-hint-${productId}`;
  const errorId = `product-quantity-error-${productId}`;

  if (isOutOfStock) {
    return (
      <div>
        <p
          role="status"
          className="flex items-start gap-3 border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground"
        >
          <span
            aria-hidden="true"
            className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive"
          />
          Sản phẩm này hiện đã hết hàng. Vui lòng quay lại sau hoặc khám phá
          các sản phẩm khác cùng danh mục.
        </p>
        <button
          type="button"
          disabled
          className="mt-4 inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-3 border border-border bg-muted px-6 text-sm font-medium tracking-[0.04em] text-muted-foreground"
        >
          Hết hàng
        </button>
      </div>
    );
  }

  function parseQuantity(value: string): number | null {
    if (!/^\d+$/.test(value)) return null;
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }

  function applyClampedQuantity(next: number) {
    const clamped = Math.min(maxQuantity, Math.max(1, next));
    setQuantityText(String(clamped));
    setQuantityError(null);
  }

  function handleDecrease() {
    setFeedback(null);
    const current = parseQuantity(displayedQuantityText);
    applyClampedQuantity((current ?? 1) - 1);
  }

  function handleIncrease() {
    setFeedback(null);
    const current = parseQuantity(displayedQuantityText);
    const base = current ?? 0;
    if (base >= maxQuantity) {
      setQuantityText(String(maxQuantity));
      setQuantityError(`Số lượng tối đa cho sản phẩm này là ${maxQuantity}.`);
      return;
    }
    applyClampedQuantity(base + 1);
  }

  function handleQuantityChange(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    setFeedback(null);

    if (raw === "") {
      setQuantityText("");
      setQuantityError(null);
      return;
    }

    if (!/^\d+$/.test(raw)) {
      setQuantityError(`Vui lòng nhập số nguyên từ 1 đến ${maxQuantity}.`);
      return;
    }

    const next = Number(raw);
    if (!Number.isSafeInteger(next) || next < 1) {
      setQuantityText("1");
      setQuantityError(`Số lượng phải từ 1 đến ${maxQuantity}.`);
      return;
    }

    if (next > maxQuantity) {
      setQuantityText(String(maxQuantity));
      setQuantityError(`Số lượng tối đa cho sản phẩm này là ${maxQuantity}.`);
      return;
    }

    setQuantityText(String(next));
    setQuantityError(null);
  }

  function handleQuantityBlur() {
    if (quantityText.trim() === "") {
      setQuantityText("1");
      setQuantityError(null);
      return;
    }

    const current = parseQuantity(quantityText);
    if (current === null || current < 1 || current > maxQuantity) {
      applyClampedQuantity(current ?? 1);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated) return;

    const requested = parseQuantity(displayedQuantityText);
    if (requested === null || requested < 1 || requested > maxQuantity) {
      setQuantityError(`Vui lòng nhập số lượng từ 1 đến ${maxQuantity}.`);
      setFeedback(null);
      return;
    }

    const existingQuantity =
      items.find((line) => line.productId === productId && (line.variantId ?? null) === variantId)?.quantity ?? 0;
    const remaining = Math.max(0, maxQuantity - existingQuantity);

    if (remaining === 0) {
      setQuantityError(null);
      setFeedback({
        tone: "error",
        message: `Giỏ hàng của bạn đã có tối đa ${maxQuantity} sản phẩm này.`,
      });
      return;
    }

    const quantityToAdd = Math.min(requested, remaining);
    addItem({
      productId,
      variantId,
      variantLabel,
      slug,
      name,
      imageUrl,
      unitPrice,
      quantity: quantityToAdd,
      stock,
      isActive: true,
    });
    setQuantityError(null);
    setFeedback({
      tone: "success",
      message:
        quantityToAdd < requested
          ? `Đã thêm ${quantityToAdd} sản phẩm vào giỏ (giỏ đã đạt tối đa ${maxQuantity} cho sản phẩm này).`
          : `Đã thêm ${quantityToAdd} sản phẩm vào giỏ hàng.`,
    });
  }

  const currentQuantity = parseQuantity(displayedQuantityText);
  const atMinimum = currentQuantity !== null && currentQuantity <= 1;
  const atMaximum = currentQuantity !== null && currentQuantity >= maxQuantity;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={`Thêm ${name} vào giỏ hàng`}
    >
      <div className="flex flex-col gap-4">
        <div>
          <label
            htmlFor={inputId}
            className="block text-[0.68rem] font-medium tracking-[0.16em] text-muted-foreground uppercase"
          >
            Số lượng
          </label>
          <div className="mt-2 flex h-12 w-full items-stretch border border-input bg-background focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 sm:w-44">
            <button
              type="button"
              onClick={handleDecrease}
              aria-label="Giảm số lượng"
              disabled={atMinimum}
              className="inline-flex w-12 shrink-0 items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <Input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={1}
              max={maxQuantity}
              step={1}
              value={displayedQuantityText}
              onChange={handleQuantityChange}
              onBlur={handleQuantityBlur}
              aria-invalid={quantityError !== null}
              aria-describedby={quantityError ? errorId : hintId}
              className="h-full min-w-0 rounded-none border-0 bg-transparent px-1 text-center font-mono text-base font-medium tabular-nums focus-visible:ring-0 md:text-base [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={handleIncrease}
              aria-label="Tăng số lượng"
              disabled={atMaximum}
              className="inline-flex w-12 shrink-0 items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
          <p
            id={hintId}
            className="mt-2 text-xs leading-5 text-muted-foreground"
          >
            Số lượng tối đa: {maxQuantity} sản phẩm.
          </p>
          {quantityError ? (
            <p
              id={errorId}
              role="alert"
              className="mt-1.5 text-sm leading-6 text-destructive"
            >
              {quantityError}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={!hydrated}
          className="inline-flex min-h-12 w-full items-center justify-center gap-3 bg-primary px-6 text-sm font-medium tracking-[0.04em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ShoppingBag aria-hidden="true" className="size-4" />
          Thêm vào giỏ hàng
        </button>
      </div>

      <div role="status" aria-live="polite" className="mt-4 empty:mt-0">
        {feedback ? (
          <div
            className={cn(
              "border px-4 py-3 text-sm leading-6",
              feedback.tone === "success"
                ? "border-forest/25 bg-forest/[0.05] text-forest"
                : "border-destructive/30 bg-destructive/[0.05] text-destructive",
            )}
          >
            <p className="font-medium">{feedback.message}</p>
            {feedback.tone === "success" ? (
              <Link
                href="/cart"
                className="mt-1 inline-flex min-h-9 items-center gap-2 font-medium underline underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Xem giỏ hàng
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </form>
  );
}
