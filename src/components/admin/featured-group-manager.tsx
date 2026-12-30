"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ImageOff, LoaderCircle, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { featuredGroupInputSchema } from "@/lib/validators/content";
import {
  deleteFeaturedGroup,
  upsertFeaturedGroup,
} from "@/server/actions/admin-content";
import { saveFeaturedGroupHomeVisibility } from "@/server/actions/featured-home";

type AdminFeaturedGroup = {
  id: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  comboDiscountPercent: number | null;
  products: { productId: string; name: string; slug: string; imageUrl: string | null; sortOrder: number }[];
};

type ProductOption = { id: string; name: string; slug: string; imageUrl: string | null };

type FieldErrors = Record<string, string[]>;

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const labelClassName = "text-xs font-medium tracking-wide text-foreground";
const MAX_PRODUCTS = 12;

function getFieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") continue;
    (fieldErrors[field] ??= []).push(issue.message);
  }
  return fieldErrors;
}

export function FeaturedGroupManager({
  groups,
  products,
  campaignPanel,
  homeVisibility,
  campaignGroupId,
  comboSupported,
}: {
  groups: AdminFeaturedGroup[];
  products: ProductOption[];
  campaignPanel?: ReactNode;
  homeVisibility: Record<string, boolean>;
  campaignGroupId: string | null;
  comboSupported: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [active, setActive] = useState<AdminFeaturedGroup | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [comboDiscountPercent, setComboDiscountPercent] = useState("");
  const [selected, setSelected] = useState<{ productId: string; sortOrder: number }[]>([]);
  const [search, setSearch] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [visibility, setVisibility] = useState(homeVisibility);
  const [visibilityPending, setVisibilityPending] = useState<string | null>(null);

  const selectedIds = useMemo(() => new Set(selected.map((item) => item.productId)), [selected]);
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (product) => product.name.toLowerCase().includes(q) || product.slug.toLowerCase().includes(q),
    );
  }, [products, search]);

  function openForm(group: AdminFeaturedGroup | null) {
    setActive(group);
    setName(group?.name ?? "");
    setDescription(group?.description ?? "");
    setSortOrder(String(group?.sortOrder ?? 0));
    setIsActive(group?.isActive ?? true);
    setComboDiscountPercent(group?.comboDiscountPercent == null ? "" : String(group.comboDiscountPercent));
    setSelected(
      (group?.products ?? []).map((product, index) => ({
        productId: product.productId,
        sortOrder: product.sortOrder ?? index,
      })),
    );
    setSearch("");
    setFieldErrors({});
    setDialogOpen(true);
  }

  function toggleProduct(productId: string) {
    setSelected((current) => {
      if (current.some((item) => item.productId === productId)) {
        return current.filter((item) => item.productId !== productId);
      }
      if (current.length >= MAX_PRODUCTS) return current;
      return [...current, { productId, sortOrder: current.length }];
    });
    setFieldErrors((current) => ({ ...current, products: [] }));
  }

  function moveProduct(index: number, direction: -1 | 1) {
    setSelected((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((item, position) => ({ ...item, sortOrder: position }));
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = featuredGroupInputSchema.safeParse({
      ...(active ? { id: active.id } : {}),
      name,
      description,
      sortOrder: sortOrder.trim() === "" ? Number.NaN : Number(sortOrder),
      isActive,
      ...(comboSupported ? { comboDiscountPercent: comboDiscountPercent.trim() === "" ? null : Number(comboDiscountPercent) } : {}),
      products: selected,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      try {
        const result = await upsertFeaturedGroup(parsed.data);
        if (!result.ok) {
          if (result.fieldErrors) setFieldErrors(result.fieldErrors);
          toast.error(result.error);
          return;
        }
        toast.success(active ? "Đã cập nhật nhóm nổi bật." : "Đã thêm nhóm nổi bật.");
        setDialogOpen(false);
        router.refresh();
      } catch {
        toast.error("Không thể lưu nhóm. Vui lòng thử lại.");
      }
    });
  }

  function handleDelete(group: AdminFeaturedGroup) {
    const confirmed = window.confirm(
      `Xóa nhóm nổi bật “${group.name}”? Thao tác này không thể hoàn tác.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        const result = await deleteFeaturedGroup(group.id);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success("Đã xóa nhóm nổi bật.");
        router.refresh();
      } catch {
        toast.error("Không thể xóa nhóm. Vui lòng thử lại.");
      }
    });
  }

  async function handleHomeVisibility(groupId: string, showOnHome: boolean) {
    const previous = visibility[groupId] ?? groupId !== campaignGroupId;
    setVisibility((current) => ({ ...current, [groupId]: showOnHome }));
    setVisibilityPending(groupId);
    try {
      const result = await saveFeaturedGroupHomeVisibility({ groupId, showOnHome });
      if (!result.ok) {
        setVisibility((current) => ({ ...current, [groupId]: previous }));
        toast.error(result.error);
        return;
      }
      toast.success("Đã lưu tùy chọn hiển thị trang chủ.");
      router.refresh();
    } catch {
      setVisibility((current) => ({ ...current, [groupId]: previous }));
      toast.error("Không thể lưu tùy chọn hiển thị. Vui lòng thử lại.");
    } finally {
      setVisibilityPending(null);
    }
  }

  const productNameById = useMemo(
    () => new Map(products.map((product) => [product.id, product.name])),
    [products],
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
        <div>
          <p className="font-mono text-[0.65rem] tracking-[0.2em] text-forest">
            AIMBOT / QUẢN TRỊ CỬA HÀNG
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-medium sm:text-5xl">
            Nhóm nổi bật
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Các nhóm sản phẩm hiển thị dạng tab ở trang chủ, tối đa 12 sản phẩm mỗi
            nhóm. Không có nhóm nào thì trang chủ dùng sản phẩm nổi bật.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => openForm(null)}
          disabled={pending}
          className="min-h-11 w-full rounded-none bg-forest px-4 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
        >
          <Plus aria-hidden="true" />
          THÊM NHÓM
        </Button>
      </header>

      {campaignPanel}

      <section className="mt-7" aria-labelledby="featured-list-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
              TAB TRANG CHỦ
            </p>
            <h2 id="featured-list-heading" className="mt-1 text-xl font-medium sm:text-2xl">
              Danh sách nhóm
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
            {groups.length.toLocaleString("vi-VN")} nhóm
          </p>
        </div>

        {groups.length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center sm:py-16">
            <Star aria-hidden="true" className="mx-auto size-8 text-champagne" />
            <h3 className="mt-4 font-display text-2xl font-medium">Chưa có nhóm nổi bật</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Tạo nhóm đầu tiên để chọn sản phẩm hiển thị dạng tab trên trang chủ.
            </p>
            <Button
              type="button"
              onClick={() => openForm(null)}
              disabled={pending}
              className="mt-5 min-h-11 rounded-none bg-forest px-4 text-xs font-semibold tracking-wide text-ivory hover:bg-obsidian"
            >
              <Plus aria-hidden="true" />
              TẠO NHÓM ĐẦU TIÊN
            </Button>
          </div>
        ) : (
          <ul aria-label="Danh sách nhóm nổi bật" className="divide-y divide-border border border-border bg-card">
            {groups.map((group) => (
              <li key={group.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-medium sm:text-lg">{group.name}</h3>
                      <span
                        className={`inline-flex min-h-6 items-center border px-2 text-xs ${
                          group.isActive
                            ? "border-forest/30 bg-forest/10 text-forest"
                            : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {group.isActive ? "Đang bật" : "Đang tắt"}
                      </span>
                      {group.comboDiscountPercent !== null ? (
                        <span className="inline-flex min-h-6 items-center border border-[#f36b2b]/40 bg-[#f36b2b]/10 px-2 text-xs font-medium text-[#a63f14]">
                          Combo −{group.comboDiscountPercent}%
                        </span>
                      ) : null}
                    </div>
                    {group.description ? (
                      <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{group.description}</p>
                    ) : null}
                    <p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">
                      Thứ tự {group.sortOrder.toLocaleString("vi-VN")} · {group.products.length.toLocaleString("vi-VN")} sản phẩm
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 border-t border-border/70 pt-3 sm:border-t-0 sm:pt-0">
                    <label className="inline-flex min-h-10 items-center gap-2 border border-border px-3 text-xs">
                      <Switch
                        checked={visibility[group.id] ?? group.id !== campaignGroupId}
                        onCheckedChange={(checked) => void handleHomeVisibility(group.id, checked)}
                        disabled={visibilityPending !== null}
                        aria-label={`Hiện nhóm ${group.name} trên trang chủ`}
                      />
                      Hiện trên trang chủ
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openForm(group)}
                      disabled={pending}
                      className="min-h-10 rounded-none px-3 text-xs"
                    >
                      <Pencil aria-hidden="true" />
                      Sửa
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDelete(group)}
                      disabled={pending}
                      aria-label={`Xóa nhóm nổi bật ${group.name}`}
                      className="min-h-10 rounded-none border-destructive/40 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Trash2 aria-hidden="true" />}
                      Xóa
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!pending) setDialogOpen(open); }}>
        <DialogContent className="max-h-[min(90vh,48rem)] overflow-y-auto rounded-none border border-border bg-background p-0 sm:max-w-3xl">
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="border-b border-border px-5 py-5 sm:px-7">
              <p className="font-mono text-[0.62rem] tracking-[0.18em] text-forest">
                {active ? "CHỈNH SỬA NHÓM" : "NHÓM MỚI"}
              </p>
              <DialogTitle className="font-display text-3xl font-medium">
                {active ? "Cập nhật nhóm nổi bật" : "Thêm nhóm nổi bật"}
              </DialogTitle>
              <DialogDescription className="leading-6">
                Tên nhóm là nhãn tab trên trang chủ. Chọn tối đa 12 sản phẩm và sắp
                xếp thứ tự hiển thị.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:gap-5 sm:px-7">
              {comboSupported ? <div className="sm:col-span-2">
                <label htmlFor="featured-combo-discount" className={labelClassName}>GIẢM GIÁ COMBO (%) (TÙY CHỌN)</label>
                <Input
                  id="featured-combo-discount"
                  type="number"
                  min={1}
                  max={99}
                  step={1}
                  value={comboDiscountPercent}
                  onChange={(event) => setComboDiscountPercent(event.target.value)}
                  placeholder="Để trống nếu không áp dụng"
                  aria-invalid={Boolean(fieldErrors.comboDiscountPercent?.length)}
                  aria-describedby={fieldErrors.comboDiscountPercent?.length ? "featured-combo-error" : "featured-combo-help"}
                  className={inputClassName}
                />
                <p id="featured-combo-help" className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  Khách mua ít nhất 1 sản phẩm của mỗi món khác nhau trong nhóm sẽ được giảm theo tỷ lệ đã nhập. Voucher vẫn dùng được sau khi áp dụng giảm combo.
                </p>
                {fieldErrors.comboDiscountPercent?.[0] ? <p id="featured-combo-error" className="mt-1.5 text-xs text-destructive">{fieldErrors.comboDiscountPercent[0]}</p> : null}
                {comboDiscountPercent.trim() !== "" && selected.length < 2 ? (
                  <p role="alert" className="mt-1.5 text-xs text-destructive">Combo cần ít nhất 2 sản phẩm khác nhau trong nhóm.</p>
                ) : null}
              </div> : <p className="sm:col-span-2 text-xs leading-5 text-muted-foreground">Combo khả dụng sau khi cập nhật cơ sở dữ liệu.</p>}
              <div>
                <label htmlFor="featured-name" className={labelClassName}>TÊN NHÓM</label>
                <Input
                  id="featured-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setFieldErrors((current) => ({ ...current, name: [] }));
                  }}
                  autoComplete="off"
                  required
                  maxLength={80}
                  placeholder="Ví dụ: BộGear thu thập"
                  aria-invalid={Boolean(fieldErrors.name?.length)}
                  aria-describedby={fieldErrors.name?.length ? "featured-name-error" : undefined}
                  className={inputClassName}
                />
                {fieldErrors.name?.[0] ? <p id="featured-name-error" className="mt-1 text-xs text-destructive">{fieldErrors.name[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="featured-sort-order" className={labelClassName}>THỨ TỰ NHÓM</label>
                <Input
                  id="featured-sort-order"
                  type="number"
                  min={0}
                  step={1}
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value);
                    setFieldErrors((current) => ({ ...current, sortOrder: [] }));
                  }}
                  required
                  aria-invalid={Boolean(fieldErrors.sortOrder?.length)}
                  aria-describedby={fieldErrors.sortOrder?.length ? "featured-sort-order-error" : undefined}
                  className={`${inputClassName} font-mono`}
                />
                {fieldErrors.sortOrder?.[0] ? <p id="featured-sort-order-error" className="mt-1 text-xs text-destructive">{fieldErrors.sortOrder[0]}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="featured-description" className={labelClassName}>MÔ TẢ <span className="font-normal normal-case tracking-normal text-muted-foreground">(không bắt buộc)</span></label>
                <Input
                  id="featured-description"
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    setFieldErrors((current) => ({ ...current, description: [] }));
                  }}
                  autoComplete="off"
                  maxLength={500}
                  placeholder="Mô tả ngắn về nhóm…"
                  aria-invalid={Boolean(fieldErrors.description?.length)}
                  aria-describedby={fieldErrors.description?.length ? "featured-description-error" : undefined}
                  className={inputClassName}
                />
                {fieldErrors.description?.[0] ? <p id="featured-description-error" className="mt-1 text-xs text-destructive">{fieldErrors.description[0]}</p> : null}
              </div>
              <div className="flex items-end justify-between gap-4 border border-border bg-background px-4 py-2.5 sm:col-span-2">
                <label htmlFor="featured-is-active" className="cursor-pointer text-sm font-medium">
                  Bật nhóm trên trang chủ
                </label>
                <Switch
                  id="featured-is-active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked)}
                  disabled={pending}
                />
              </div>

              <div className="sm:col-span-2">
                <p className={labelClassName}>SẢN PHẨM TRONG NHÓM ({selected.length}/{MAX_PRODUCTS})</p>
                {selected.length === 0 ? (
                  <p id="featured-products-empty" className="mt-1.5 border border-dashed border-border bg-card px-3 py-4 text-sm text-muted-foreground">
                    Chưa chọn sản phẩm nào. Tìm và chọn bên dưới.
                  </p>
                ) : (
                  <ul aria-label="Sản phẩm đã chọn" className="mt-1.5 divide-y divide-border border border-border bg-card">
                    {selected.map((item, index) => (
                      <li key={item.productId} className="flex items-center gap-3 px-3 py-2">
                        <span className="font-mono text-xs text-muted-foreground">{index + 1}</span>
                        <span className="min-w-0 flex-1 truncate text-sm">
                          {productNameById.get(item.productId) ?? item.productId}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => moveProduct(index, -1)}
                          disabled={pending || index === 0}
                          aria-label={`Chuyển ${productNameById.get(item.productId) ?? "sản phẩm"} lên trên`}
                          className="size-9 rounded-none"
                        >
                          <ArrowUp aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => moveProduct(index, 1)}
                          disabled={pending || index === selected.length - 1}
                          aria-label={`Chuyển ${productNameById.get(item.productId) ?? "sản phẩm"} xuống dưới`}
                          className="size-9 rounded-none"
                        >
                          <ArrowDown aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleProduct(item.productId)}
                          disabled={pending}
                          aria-label={`Bỏ ${productNameById.get(item.productId) ?? "sản phẩm"} khỏi nhóm`}
                          className="size-9 rounded-none text-destructive hover:text-destructive"
                        >
                          <X aria-hidden="true" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                {fieldErrors.products?.[0] ? (
                  <p role="alert" className="mt-1 text-xs text-destructive">{fieldErrors.products[0]}</p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="featured-search" className={labelClassName}>TÌM SẢN PHẨM ĐỂ THÊM</label>
                <div className="relative">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="featured-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    autoComplete="off"
                    placeholder="Tìm theo tên sản phẩm…"
                    className={`${inputClassName} pl-9`}
                  />
                </div>
                <ul
                  aria-label="Kết quả tìm kiếm sản phẩm"
                  className="mt-2 max-h-56 divide-y divide-border overflow-y-auto border border-border bg-card"
                >
                  {filteredProducts.length === 0 ? (
                    <li className="px-3 py-4 text-sm text-muted-foreground">Không tìm thấy sản phẩm phù hợp.</li>
                  ) : (
                    filteredProducts.map((product) => {
                      const isSelected = selectedIds.has(product.id);
                      const disabled = pending || (!isSelected && selected.length >= MAX_PRODUCTS);
                      return (
                        <li key={product.id}>
                          <button
                            type="button"
                            onClick={() => toggleProduct(product.id)}
                            disabled={disabled}
                            aria-pressed={isSelected}
                            className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${
                              isSelected ? "bg-forest/10 text-forest" : "hover:bg-muted/40"
                            }`}
                          >
                            <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted/40">
                              {product.imageUrl ? (
                                <Image src={product.imageUrl} alt="" fill sizes="36px" className="object-cover" />
                              ) : (
                                <ImageOff aria-hidden="true" className="size-4 text-muted-foreground" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate">{product.name}</span>
                              <span className="block truncate font-mono text-[0.62rem] text-muted-foreground">/{product.slug}</span>
                            </span>
                            <span aria-hidden="true" className="text-xs font-medium">{isSelected ? "Đã chọn" : "Chọn"}</span>
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            </div>

            <DialogFooter className="flex-col-reverse gap-2 border-t border-border bg-muted/30 px-5 py-4 sm:flex-row sm:px-7">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={pending}
                className="min-h-11 w-full rounded-none sm:w-auto"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={pending}
                className="min-h-11 w-full rounded-none bg-forest px-5 text-ivory hover:bg-obsidian sm:w-auto"
              >
                {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
                {pending ? "Đang lưu…" : active ? "LƯU THAY ĐỔI" : "TẠO NHÓM"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
