"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { formatVND } from "@/lib/format/money";
import { sanitizeStock } from "@/hooks/use-cart";
import type { CartLine } from "@/types/domain";

const MAX_QUANTITY = 99;
const MAX_QUANTITY_MESSAGE = "Số lượng tối đa cho mỗi sản phẩm là 99.";
const NEEDS_CONFIRMATION_MESSAGE = "Tình trạng còn hàng sẽ được xác nhận ở thanh toán.";

type CartLineItemProps = {
  item: CartLine;
  isInvalid: boolean;
  invalidReason?: string;
  needsConfirmation?: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

export function CartLineItem({
  item,
  isInvalid,
  invalidReason,
  needsConfirmation = false,
  onQuantityChange,
  onRemove,
}: CartLineItemProps) {
  const [quantityDraft, setQuantityDraft] = useState<string | null>(null);
  const [quantityMessage, setQuantityMessage] = useState("");
  const quantityInput = quantityDraft ?? String(item.quantity);
  const quantityId = `cart-quantity-${item.productId}-${item.variantId ?? "base"}`;
  const messageId = `${quantityId}-message`;
  // Snapshot tồn kho tham khảo (D-030); sai kiểu → coi là thiếu.
  const stockSnapshot = sanitizeStock(item.stock);

  function getStockLimitMessage(): string | null {
    if (stockSnapshot === undefined) return null;
    if (stockSnapshot <= 0) return "Sản phẩm đã hết hàng.";
    return `Chỉ còn ${stockSnapshot} sản phẩm.`;
  }

  function updateFromInput(value: string) {
    setQuantityDraft(value);

    if (value === "") return;

    const parsedQuantity = Number(value);
    if (!Number.isInteger(parsedQuantity)) return;

    if (parsedQuantity < 1) {
      setQuantityMessage("Số lượng tối thiểu là 1.");
      return;
    }

    if (stockSnapshot !== undefined && parsedQuantity > stockSnapshot) {
      const limitMessage = getStockLimitMessage();
      setQuantityDraft(null);
      setQuantityMessage(limitMessage ?? MAX_QUANTITY_MESSAGE);
      return;
    }

    if (parsedQuantity > MAX_QUANTITY) {
      setQuantityDraft(null);
      setQuantityMessage(MAX_QUANTITY_MESSAGE);
      onQuantityChange(MAX_QUANTITY);
      return;
    }

    setQuantityMessage("");
    setQuantityDraft(null);
    onQuantityChange(parsedQuantity);
  }

  function adjustQuantity(amount: number) {
    const nextQuantity = item.quantity + amount;
    if (nextQuantity > MAX_QUANTITY) {
      setQuantityMessage(MAX_QUANTITY_MESSAGE);
      return;
    }

    if (stockSnapshot !== undefined && nextQuantity > stockSnapshot) {
      const limitMessage = getStockLimitMessage();
      setQuantityMessage(limitMessage ?? MAX_QUANTITY_MESSAGE);
      return;
    }

    setQuantityMessage("");
    setQuantityDraft(null);
    onQuantityChange(nextQuantity);
  }

  const productDetails = (
    <>
      <span className="relative block aspect-square w-24 shrink-0 overflow-hidden bg-muted sm:w-28">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 96px, 112px"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center font-mono text-[0.6rem] tracking-[0.16em] text-muted-foreground">
            AIMBOT
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium leading-snug text-foreground transition-colors group-hover:text-primary">
          {item.name}
        </span>
        <span className="mt-2 block font-mono text-xs text-muted-foreground">
          {formatVND(item.unitPrice)} <span aria-hidden="true">/</span> sản phẩm
        </span>
        {item.variantLabel ? <span className="mt-1 block break-words text-xs text-muted-foreground">{item.variantLabel}</span> : null}
      </span>
    </>
  );

  return (
    <li
      className={`grid gap-4 border-b border-border py-5 first:pt-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:py-7 ${isInvalid ? "bg-destructive/[0.035]" : ""}`}
    >
      <div className="flex min-w-0 items-start gap-4 sm:gap-5">
        {item.slug ? (
          <Link
            href={`/product/${item.slug}`}
            aria-label={`Xem ${item.name}`}
            className="group flex min-w-0 flex-1 items-start gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-5"
          >
            {productDetails}
          </Link>
        ) : (
          <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
            {productDetails}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:justify-end">
        <div>
          {isInvalid ? (
            <p className="mb-2 inline-flex min-h-7 items-center border border-destructive/35 bg-destructive/10 px-2.5 text-xs font-medium text-destructive">
              Cần kiểm tra
            </p>
          ) : null}
          <label htmlFor={quantityId} className="sr-only">
            Số lượng {item.name}
          </label>
          <div className="flex min-h-11 items-center border border-border bg-background">
            <button
              type="button"
              aria-label={`Giảm số lượng ${item.name}`}
              disabled={item.quantity <= 1}
              onClick={() => adjustQuantity(-1)}
              className="inline-flex size-11 items-center justify-center text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
            >
              <Minus aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </button>
            <input
              id={quantityId}
              type="number"
              inputMode="numeric"
              min={1}
              max={99}
              step={1}
              value={quantityInput}
              aria-describedby={quantityMessage ? messageId : undefined}
              aria-invalid={Boolean(quantityMessage)}
              onChange={(event) => updateFromInput(event.currentTarget.value)}
              onBlur={() => {
                if (quantityInput === "" || Number(quantityInput) !== item.quantity) {
                  setQuantityDraft(null);
                }
              }}
              className="h-11 w-12 border-x border-border bg-transparent text-center font-mono text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            />
            <button
              type="button"
              aria-label={`Tăng số lượng ${item.name}`}
              onClick={() => adjustQuantity(1)}
              className="inline-flex size-11 items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
            >
              <Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </button>
          </div>
          {quantityMessage ? (
            <p id={messageId} role="status" className="mt-1.5 max-w-48 text-xs text-destructive">
              {quantityMessage}
            </p>
          ) : null}
        </div>

        <div className="min-w-28 text-right">
          <p className="font-mono text-sm font-medium tabular-nums">
            {formatVND(item.unitPrice * item.quantity)}
          </p>
          <button
            type="button"
            onClick={onRemove}
            className="mt-2 inline-flex min-h-11 items-center justify-end gap-1.5 text-xs text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
            Xóa
          </button>
        </div>
      </div>

      {isInvalid ? (
        <p className="-mt-1 text-xs leading-relaxed text-destructive sm:col-span-2 sm:-mt-3">
          {invalidReason ?? "Thông tin mặt hàng chưa hợp lệ, vui lòng xóa khỏi giỏ."}
        </p>
      ) : needsConfirmation ? (
        <p className="-mt-1 border-l-2 border-champagne pl-3 text-xs leading-relaxed text-muted-foreground sm:col-span-2 sm:-mt-3">
          {NEEDS_CONFIRMATION_MESSAGE}
        </p>
      ) : null}
    </li>
  );
}
