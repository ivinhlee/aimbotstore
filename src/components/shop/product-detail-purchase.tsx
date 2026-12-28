"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { AddToCartForm } from "@/components/shop/add-to-cart-form";
import { ProductGallery } from "@/components/shop/product-gallery";
import type { ProductDetail, ProductVariant } from "@/types/domain";

type OptionValue = ProductDetail["optionGroups"][number]["values"][number];
type Selection = {
  selected: string[];
  selectValue: (groupIndex: number, valueId: string) => void;
  variant: ProductVariant | null;
  chosenValues: (OptionValue | undefined)[];
  variantLabel: string | null;
  galleryImages: ProductDetail["images"];
  sellable: ProductVariant[];
};
const SelectionContext = createContext<Selection | null>(null);

function useSelection(): Selection {
  const selection = useContext(SelectionContext);
  if (!selection) throw new Error("Bộ chọn biến thể chưa được khởi tạo.");
  return selection;
}

function getSellable(product: ProductDetail): ProductVariant[] {
  const valueOrder = product.optionGroups.map((group) => new Map(group.values.map((value, index) => [value.id, index])));
  return product.variants
    .filter((variant) => variant.isActive && variant.stock > 0)
    .toSorted((a, b) => {
      for (let index = 0; index < valueOrder.length; index += 1) {
        const difference = (valueOrder[index].get(a.valueIds[index]) ?? Infinity) - (valueOrder[index].get(b.valueIds[index]) ?? Infinity);
        if (difference !== 0) return difference;
      }
      return 0;
    });
}

export function ProductSelectionProvider({ product, children }: { product: ProductDetail; children: ReactNode }) {
  const sellable = useMemo(() => getSellable(product), [product]);
  const [selected, setSelected] = useState<string[]>(() => sellable[0]?.valueIds ?? []);
  function selectValue(groupIndex: number, valueId: string) {
    const next = [...selected];
    next[groupIndex] = valueId;
    const matching = sellable.filter((variant) => variant.valueIds[groupIndex] === valueId && (groupIndex === 0 || variant.valueIds[0] === next[0]));
    if (groupIndex === 0 && product.optionGroups.length > 1 && !matching.some((variant) => variant.valueIds[1] === next[1])) next[1] = matching[0]?.valueIds[1] ?? "";
    setSelected(next);
  }

  const variant = product.optionGroups.length
    ? sellable.find((item) => item.valueIds.length === selected.length && item.valueIds.every((valueId, index) => selected[index] === valueId)) ?? null
    : null;
  const chosenValues = product.optionGroups.map((group, index) => group.values.find((value) => value.id === selected[index]));
  const variantLabel = chosenValues.every(Boolean)
    ? chosenValues.map((value, index) => `${product.optionGroups[index].name}: ${value!.name}`).join(" · ")
    : null;
  const imagePath = variant?.imagePath ?? chosenValues.find((value) => value?.imagePath)?.imagePath ?? null;
  const image = imagePath ? product.images.find((item) => item.storagePath === imagePath) : undefined;
  const galleryImages = image ? [image, ...product.images.filter((item) => item.id !== image.id)] : product.images;

  return <SelectionContext.Provider value={{ selected, selectValue, variant, chosenValues, variantLabel, galleryImages, sellable }}>{children}</SelectionContext.Provider>;
}

export function ProductSelectionGallery({ product }: { product: ProductDetail }) {
  const { selected, galleryImages } = useSelection();
  return <ProductGallery key={selected.join(":")} images={galleryImages} productName={product.name} />;
}

export function ProductSelectionControls({ product }: { product: ProductDetail }) {
  const { selected, selectValue, variant, chosenValues, variantLabel, galleryImages, sellable } = useSelection();
  const stock = product.optionGroups.length ? (variant?.stock ?? 0) : product.stock;
  return (
    <>
      {product.optionGroups.map((group, groupIndex) => (
        <fieldset key={`${group.name}-${groupIndex}`} className="mb-5 min-w-0">
          <legend className="max-w-full break-all text-[0.68rem] font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {group.name}{chosenValues[groupIndex] ? <span className="ml-2 normal-case tracking-normal text-foreground">{chosenValues[groupIndex].name}</span> : null}
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {group.values.map((value) => {
              const available = sellable.some((item) => item.valueIds[groupIndex] === value.id && (groupIndex === 0 || item.valueIds[0] === selected[0]));
              const image = value.imagePath ? product.images.find((item) => item.storagePath === value.imagePath) : undefined;
              return <button key={value.id} type="button" disabled={!available} aria-pressed={selected[groupIndex] === value.id} onClick={() => selectValue(groupIndex, value.id)}
                className={`inline-flex min-h-11 max-w-full min-w-0 items-center gap-2 border px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 ${selected[groupIndex] === value.id ? "border-champagne bg-champagne/10" : "border-border hover:border-champagne/70"}`}>
                {image ? <span className="size-6 shrink-0 bg-cover bg-center" style={{ backgroundImage: `url(${image.url})` }} aria-hidden="true" /> : null}<span className="min-w-0 [overflow-wrap:anywhere]">{value.name}</span>
              </button>;
            })}
          </div>
        </fieldset>
      ))}
      {product.optionGroups.length > 0 && !sellable.length ? <p role="status" className="mb-4 text-sm text-destructive">Tất cả tổ hợp hiện đã hết hàng.</p> : null}
      {product.optionGroups.length > 0 && sellable.length > 0 && !variant ? <p role="status" className="mb-4 text-sm text-muted-foreground">Vui lòng chọn tổ hợp còn hàng.</p> : null}
      {(!product.optionGroups.length || variant) ? <AddToCartForm key={variant?.id ?? "base"} productId={product.id} variantId={variant?.id ?? null} variantLabel={variantLabel}
        slug={product.slug} name={product.name} imageUrl={galleryImages[0]?.url ?? null} unitPrice={product.effectivePrice} stock={stock} /> : null}
    </>
  );
}
