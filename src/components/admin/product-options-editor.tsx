"use client";

import Image from "next/image";
import { useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductOptionGroup, ProductVariant } from "@/types/domain";

type GalleryImage = { storagePath: string; url: string; alt: string };
type Props = {
  groups: ProductOptionGroup[];
  variants: ProductVariant[];
  images: GalleryImage[];
  disabled?: boolean;
  onChange: (groups: ProductOptionGroup[], variants: ProductVariant[]) => void;
};

const fieldClass = "min-h-10 rounded-none border-border bg-background text-sm";
const comboKey = (ids: string[]) => ids.join("|");

function buildVariants(groups: ProductOptionGroup[], previous: ProductVariant[]) {
  if (!groups.length || groups.some((group) => group.values.length === 0)) return [];
  const previousByValues = new Map(previous.map((variant) => [comboKey(variant.valueIds), variant]));
  let combinations: string[][] = [[]];
  for (const group of groups) {
    combinations = combinations.flatMap((ids) => group.values.map((value) => [...ids, value.id]));
  }
  return combinations.map((valueIds) => {
    const existing = previousByValues.get(comboKey(valueIds));
    return existing ?? {
      id: crypto.randomUUID(),
      valueIds,
      stock: 0,
      isActive: true,
      imagePath: null,
    };
  });
}

export function ProductOptionsEditor({ groups, variants, images, disabled = false, onChange }: Props) {
  const singleGroupBackup = useRef<{ group: ProductOptionGroup; variants: ProductVariant[] } | null>(null);

  function sameValueIds(left: ProductOptionGroup, right: ProductOptionGroup) {
    return left.values.length === right.values.length && left.values.every((value, index) => value.id === right.values[index]?.id);
  }

  function updateGroups(nextGroups: ProductOptionGroup[]) {
    if (
      groups.length === 2 &&
      nextGroups.length === 1 &&
      singleGroupBackup.current &&
      sameValueIds(nextGroups[0], singleGroupBackup.current.group)
    ) {
      const validPaths = new Set(images.map((image) => image.storagePath));
      const restoredGroup = {
        ...nextGroups[0],
        values: nextGroups[0].values.map((value) => ({
          ...value,
          imagePath: value.imagePath && validPaths.has(value.imagePath) ? value.imagePath : null,
        })),
      };
      const restoredVariants = singleGroupBackup.current.variants.map((variant) => ({
        ...variant,
        imagePath: variant.imagePath && validPaths.has(variant.imagePath) ? variant.imagePath : null,
      }));
      onChange([restoredGroup], restoredVariants);
      singleGroupBackup.current = null;
      return;
    }
    onChange(nextGroups, buildVariants(nextGroups, variants));
  }

  function updateGroup(index: number, nextGroup: ProductOptionGroup) {
    updateGroups(groups.map((group, groupIndex) => groupIndex === index ? nextGroup : group));
  }

  function setValueName(groupIndex: number, valueId: string, name: string) {
    const group = groups[groupIndex];
    if (!group) return;
    updateGroup(groupIndex, {
      ...group,
      values: group.values.map((value) => value.id === valueId ? { ...value, name } : value),
    });
  }

  function setValueImage(groupIndex: number, valueId: string, imagePath: string | null) {
    const group = groups[groupIndex];
    if (!group) return;
    updateGroup(groupIndex, {
      ...group,
      values: group.values.map((value) => value.id === valueId ? { ...value, imagePath } : value),
    });
  }

  function removeValue(groupIndex: number, valueId: string) {
    const group = groups[groupIndex];
    if (!group) return;
    updateGroup(groupIndex, {
      ...group,
      values: group.values.filter((value) => value.id !== valueId),
    });
  }

  function addValue(groupIndex: number) {
    const group = groups[groupIndex];
    if (!group || group.values.length >= 10) return;
    updateGroup(groupIndex, {
      ...group,
      values: [...group.values, { id: crypto.randomUUID(), name: "", imagePath: null }],
    });
  }

  function addGroup() {
    if (groups.length >= 2) return;
    if (groups.length === 1) singleGroupBackup.current = { group: groups[0], variants };
    updateGroups([...groups, { name: "", values: [{ id: crypto.randomUUID(), name: "", imagePath: null }] }]);
  }

  function updateVariant(id: string, patch: Partial<ProductVariant>) {
    onChange(groups, variants.map((variant) => variant.id === id ? { ...variant, ...patch } : variant));
  }

  function updateVariantStock(id: string, raw: string) {
    if (/^\d{0,5}$/.test(raw)) updateVariant(id, { stock: raw === "" ? 0 : Number(raw) });
  }

  const totalStock = variants.reduce((sum, variant) => sum + (variant.isActive ? variant.stock : 0), 0);
  const imageByPath = new Map(images.map((image) => [image.storagePath, image]));
  const valueById = new Map(groups.flatMap((group) => group.values.map((value) => [value.id, value.name] as const)));

  return (
    <section aria-labelledby="product-options-heading" className="border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-7 sm:py-5">
        <div>
          <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">THUỘC TÍNH / TỔ HỢP</p>
          <h2 id="product-options-heading" className="mt-1 font-display text-2xl font-medium sm:text-3xl">Tùy chọn &amp; tổ hợp</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">Tạo màu sắc, switch hoặc bề mặt. Giá dùng chung; ảnh gắn theo giá trị và tồn kho quản lý theo tổ hợp.</p>
        </div>
        <Button type="button" variant="outline" onClick={addGroup} disabled={disabled || groups.length >= 2} className="min-h-10 rounded-none">
          <Plus aria-hidden="true" /> Thêm nhóm ({groups.length}/2)
        </Button>
      </div>

      {groups.length === 0 ? (
        <p className="px-5 py-5 text-sm text-muted-foreground sm:px-7">Sản phẩm thường chỉ dùng tồn kho chung. Thêm nhóm nếu sản phẩm có các lựa chọn như màu hoặc loại switch.</p>
      ) : (
        <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
          {groups.map((group, groupIndex) => (
            <fieldset key={groupIndex} className="min-w-0 border border-border p-4 sm:p-5">
              <legend className="px-2 text-xs font-semibold tracking-wide">NHÓM {groupIndex + 1}</legend>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex-1 text-xs font-medium tracking-wide">TÊN NHÓM
                  <Input
                    aria-label={`Tên nhóm ${groupIndex + 1}`}
                    value={group.name}
                    onChange={(event) => updateGroup(groupIndex, { ...group, name: event.target.value })}
                    disabled={disabled}
                    maxLength={50}
                    placeholder="Ví dụ: Màu sắc"
                    className={`${fieldClass} mt-1.5`}
                  />
                </label>
                <Button type="button" variant="outline" onClick={() => updateGroups(groups.filter((_, index) => index !== groupIndex))} disabled={disabled} className="min-h-10 rounded-none border-destructive/40 text-destructive hover:text-destructive">
                  <Trash2 aria-hidden="true" /> Xóa nhóm
                </Button>
              </div>
              <div className="mt-4 space-y-3">
                {group.values.map((value, valueIndex) => (
                  <div key={value.id} className="grid min-w-0 gap-3 border-t border-border/70 pt-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
                    <label className="text-xs font-medium tracking-wide">GIÁ TRỊ {valueIndex + 1}
                      <Input
                        aria-label={`Giá trị ${valueIndex + 1} nhóm ${groupIndex + 1}`}
                        value={value.name}
                        onChange={(event) => setValueName(groupIndex, value.id, event.target.value)}
                        disabled={disabled}
                        maxLength={50}
                        placeholder="Ví dụ: Đen"
                        className={`${fieldClass} mt-1.5`}
                      />
                    </label>
                    <label className="text-xs font-medium tracking-wide">ẢNH TRONG GALLERY
                      <select
                        aria-label={`Ảnh của ${value.name || `giá trị ${valueIndex + 1}`} nhóm ${groupIndex + 1}`}
                        value={value.imagePath ?? ""}
                        onChange={(event) => setValueImage(groupIndex, value.id, event.target.value || null)}
                        disabled={disabled || images.length === 0}
                        className={`${fieldClass} mt-1.5 block w-full px-3`}
                      >
                        <option value="">Dùng ảnh chung</option>
                        {images.map((image, index) => <option key={image.storagePath} value={image.storagePath}>Ảnh {index + 1}{image.alt ? ` · ${image.alt}` : ""}</option>)}
                      </select>
                    </label>
                    <Button type="button" variant="outline" size="icon" aria-label={`Xóa giá trị ${value.name || valueIndex + 1}`} onClick={() => removeValue(groupIndex, value.id)} disabled={disabled || group.values.length <= 1} className="size-10 rounded-none">
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" onClick={() => addValue(groupIndex)} disabled={disabled || group.values.length >= 10} className="mt-4 min-h-10 rounded-none">
                <Plus aria-hidden="true" /> Thêm giá trị ({group.values.length}/10)
              </Button>
            </fieldset>
          ))}

          <div className="flex flex-wrap items-baseline justify-between gap-2 border-y border-border py-3">
            <h3 className="text-sm font-semibold">Tổ hợp sản phẩm <span className="font-normal text-muted-foreground">({variants.length}/100)</span></h3>
            <p className="font-mono text-xs text-muted-foreground">Tổng tồn đang bán: {totalStock.toLocaleString("vi-VN")}</p>
          </div>
          {variants.length > 0 ? (
            <ul className="grid gap-3 lg:grid-cols-2">
              {variants.map((variant, index) => {
                const label = variant.valueIds.map((id) => valueById.get(id)).filter(Boolean).join(" · ") || `Tổ hợp ${index + 1}`;
                const image = variant.imagePath ? imageByPath.get(variant.imagePath) : null;
                return (
                  <li key={variant.id} className="grid min-w-0 gap-3 border border-border bg-background p-3 sm:grid-cols-[4rem_minmax(0,1fr)] sm:p-4">
                    {image ? <Image src={image.url} alt={image.alt || label} width={64} height={64} className="aspect-square size-16 object-cover" /> : <div aria-hidden="true" className="size-16 border border-border bg-muted/50" />}
                    <div className="min-w-0">
                      <p className="mb-3 break-words text-sm font-medium">{label}</p>
                      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                        <label className="text-xs font-medium tracking-wide">TỒN KHO
                          <Input
                            inputMode="numeric"
                            value={variant.stock}
                            onChange={(event) => updateVariantStock(variant.id, event.target.value)}
                            disabled={disabled}
                            aria-label={`Tồn kho ${label}`}
                            className={`${fieldClass} mt-1.5 font-mono`}
                          />
                        </label>
                        <label className="flex min-h-10 items-center gap-2 text-xs font-medium">
                          <input type="checkbox" checked={variant.isActive} onChange={(event) => updateVariant(variant.id, { isActive: event.target.checked })} disabled={disabled} className="size-4 accent-forest" />
                          Đang bán
                        </label>
                      </div>
                      <label className="mt-3 block text-xs font-medium tracking-wide">ẢNH RIÊNG
                        <select value={variant.imagePath ?? ""} onChange={(event) => updateVariant(variant.id, { imagePath: event.target.value || null })} disabled={disabled || images.length === 0} className={`${fieldClass} mt-1.5 block w-full px-3`}>
                          <option value="">Theo ảnh giá trị / ảnh chung</option>
                          {images.map((item, imageIndex) => <option key={item.storagePath} value={item.storagePath}>Ảnh {imageIndex + 1}{item.alt ? ` · ${item.alt}` : ""}</option>)}
                        </select>
                      </label>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <p role="alert" className="text-sm text-destructive">Chưa thể tạo tổ hợp. Hãy thêm ít nhất một giá trị có tên trong mỗi nhóm.</p>}
          <p className="text-xs leading-5 text-muted-foreground">Tắt “Đang bán” sẽ giữ lại tổ hợp và tồn kho nhưng không tính tồn đó vào số lượng có thể mua.</p>
        </div>
      )}
    </section>
  );
}
