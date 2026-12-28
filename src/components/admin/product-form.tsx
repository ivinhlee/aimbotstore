"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";
import type { ZodError } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  ImageUploader,
  MAX_PRODUCT_IMAGES,
  type ProductImageItem,
} from "@/components/admin/image-uploader";
import { ProductOptionsEditor } from "@/components/admin/product-options-editor";
import {
  SpecsEditor,
  validateSpecRows,
  type SpecRow,
} from "@/components/admin/specs-editor";
import { formatVND } from "@/lib/format/money";
import { cn } from "@/lib/utils";
import { slugify } from "@/lib/validators/common";
import { productInputSchema } from "@/lib/validators/product";
import { upsertProduct } from "@/server/actions/admin-products";
import type {
  AdminBrandItem,
  AdminCategoryItem,
  ProductAdminForm,
  ProductOptionGroup,
  ProductVariant,
} from "@/types/domain";

type FieldErrors = Record<string, string[]>;

type ProductFormProps = {
  mode: "create" | "edit";
  product?: ProductAdminForm;
  categories: AdminCategoryItem[];
  brands: AdminBrandItem[];
};

type ProductFormState = {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  brandId: string;
  price: string;
  salePrice: string;
  stock: string;
  isFeatured: boolean;
  isActive: boolean;
};

const inputClassName =
  "mt-1.5 min-h-11 rounded-none border-border bg-background text-sm focus-visible:ring-forest/30";
const selectClassName = `${inputClassName} block w-full px-3 text-foreground outline-none focus-visible:border-ring focus-visible:ring-2`;
const labelClassName = "text-xs font-medium tracking-wide text-foreground";

const PRICE_MESSAGE = "Giá gốc phải là số nguyên từ 1 đến 999.999.999 ₫.";
const SALE_PRICE_MESSAGE =
  "Giá khuyến mãi phải là số nguyên lớn hơn 0, nhỏ hơn giá gốc, hoặc để trống.";
const STOCK_MESSAGE = "Tồn kho phải là số nguyên từ 0 đến 99.999.";
const ALT_MESSAGE = "Mô tả ảnh không được vượt quá 150 ký tự.";
const ALT_MAX_LENGTH = 150;
const FORM_ERROR_MESSAGE = "Vui lòng kiểm tra lại các trường được đánh dấu.";
const MAX_PRICE = 999_999_999;
const MAX_STOCK = 99_999;

const FIELD_ORDER = [
  "name",
  "slug",
  "description",
  "categoryId",
  "brandId",
  "price",
  "salePrice",
  "stock",
  "specs",
  "images",
  "optionGroups",
  "variants",
  "_form",
] as const;

const FIELD_ELEMENT_IDS: Record<string, string> = {
  name: "product-name",
  slug: "product-slug",
  description: "product-description",
  categoryId: "product-category",
  brandId: "product-brand",
  price: "product-price",
  salePrice: "product-sale-price",
  stock: "product-stock",
  specs: "specs-add",
  images: "product-images-input",
  optionGroups: "product-options-heading",
  variants: "product-options-heading",
};

function parseIntegerInput(raw: string): number | null {
  const normalized = raw.trim();
  if (!/^\d+$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isSafeInteger(value) ? value : null;
}

function translateIssue(
  field: string,
  message: string,
  code: string | undefined,
  path: readonly PropertyKey[],
): string {
  switch (field) {
    case "price":
      return PRICE_MESSAGE;
    case "salePrice":
      return message.includes("lớn hơn 0") ? message : SALE_PRICE_MESSAGE;
    case "stock":
      return STOCK_MESSAGE;
    case "images":
      // Zod v4: alt quá 150 ký tự → too_big với path ["images", index, "alt"].
      if (code === "too_big" && path[path.length - 1] === "alt") {
        return ALT_MESSAGE;
      }
      // Lỗi từ server (không có code Zod, path chỉ là ["images"]): nhận diện
      // message giới hạn 150 ký tự của `alt` theo Zod v4 (không dùng "too big"
      // trần để tránh nhầm với lỗi `url` > 300 hay mảng > 8 ảnh).
      if (/at most 150|<=150/i.test(message)) {
        return ALT_MESSAGE;
      }
      return message;
    case "categoryId":
      return message === "Mã định danh không hợp lệ" ? "Vui lòng chọn danh mục." : message;
    case "brandId":
      return message === "Mã định danh không hợp lệ" ? "Thương hiệu không hợp lệ." : message;
    default:
      return message;
  }
}

function toFieldErrors(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const pathKey = issue.path[0];
    const field = typeof pathKey === "string" ? pathKey : "_form";
    const message = translateIssue(field, issue.message, issue.code, issue.path);
    const list = (fieldErrors[field] ??= []);
    if (!list.includes(message)) list.push(message);
  }

  return fieldErrors;
}

function translateServerErrors(raw: Record<string, string[]> | undefined): FieldErrors {
  const fieldErrors: FieldErrors = {};
  if (!raw) return fieldErrors;

  for (const [field, messages] of Object.entries(raw)) {
    const list = (fieldErrors[field] ??= []);
    for (const message of messages) {
      const translated = translateIssue(field, message, undefined, [field]);
      if (!list.includes(translated)) list.push(translated);
    }
  }

  return fieldErrors;
}

function createInitialState(product?: ProductAdminForm): ProductFormState {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    categoryId: product?.categoryId ?? "",
    brandId: product?.brandId ?? "",
    price: product ? String(product.price) : "",
    salePrice: product?.salePrice != null ? String(product.salePrice) : "",
    stock: product ? String(product.stock) : "0",
    isFeatured: product?.isFeatured ?? false,
    isActive: product?.isActive ?? true,
  };
}

function createInitialSpecRows(product?: ProductAdminForm): SpecRow[] {
  if (!product) return [];
  return Object.entries(product.specs).map(([key, value], index) => ({
    id: `spec-${index + 1}`,
    key,
    value,
  }));
}

function createInitialImages(product?: ProductAdminForm): ProductImageItem[] {
  if (!product) return [];
  return product.images.map((image, index) => ({
    key: image.id || image.storagePath || `existing-${index + 1}`,
    storagePath: image.storagePath,
    url: image.url,
    alt: image.alt,
  }));
}

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return (
    <div id={id} className="mt-1 space-y-0.5 text-xs text-destructive">
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  );
}

export function ProductForm({ mode, product, categories, brands }: ProductFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [hasSent, setHasSent] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => createInitialState(product));
  const [expectedUpdatedAt] = useState(() => product?.updatedAt);
  const [slugEdited, setSlugEdited] = useState(mode === "edit");
  const [specRows, setSpecRows] = useState<SpecRow[]>(() => createInitialSpecRows(product));
  const [images, setImages] = useState<ProductImageItem[]>(() => createInitialImages(product));
  const [optionGroups, setOptionGroups] = useState<ProductOptionGroup[]>(() => product?.optionGroups ?? []);
  const [variants, setVariants] = useState<ProductVariant[]>(() => product?.variants ?? []);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showSpecErrors, setShowSpecErrors] = useState(false);

  // formDisabled giữ nguyên sau khi đã lưu thành công (đang chuyển trang)
  // để không có cửa sổ cho phép submit lại đè (m5 T-413).
  const formDisabled = pending || isUploading || hasSent;

  function clearFieldError(field: string) {
    setFieldErrors((current) => {
      if (!current[field]?.length) return current;
      return { ...current, [field]: [] };
    });
    setFormError(null);
  }

  function updateField<K extends keyof ProductFormState>(
    key: K,
    value: ProductFormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    clearFieldError(key);
  }

  function handleNameChange(value: string) {
    setForm((current) => ({
      ...current,
      name: value,
      slug: slugEdited ? current.slug : slugify(value),
    }));
    clearFieldError("name");
    if (!slugEdited) clearFieldError("slug");
  }

  function handleSlugChange(value: string) {
    setSlugEdited(true);
    updateField("slug", value);
  }

  function focusFirstError(errors: FieldErrors, specRowId: string | null) {
    for (const field of FIELD_ORDER) {
      if (!errors[field]?.length) continue;
      const targetId =
        field === "specs" && specRowId ? `spec-key-${specRowId}` : FIELD_ELEMENT_IDS[field];
      if (!targetId) continue;
      // Lỗi ảnh: ưu tiên focus ô alt đầu tiên có lỗi — không phải input file ẩn.
      if (field === "images") {
        const altErrorIndex = images.findIndex(
          (image) => image.alt.trim().length > ALT_MAX_LENGTH,
        );
        const altTarget =
          altErrorIndex >= 0
            ? document.getElementById(`product-image-alt-${altErrorIndex}`)
            : document.getElementById(targetId);
        if (altTarget instanceof HTMLElement && altTarget.focus) {
          altTarget.focus();
          return;
        }
      }
      const element = document.getElementById(targetId);
      if (element instanceof HTMLElement) {
        element.focus();
        return;
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formDisabled) return;

    const errors: FieldErrors = {};
    const specValidation = validateSpecRows(specRows);

    const price = parseIntegerInput(form.price);
    const salePriceRaw = form.salePrice.trim();
    const salePrice = salePriceRaw === "" ? null : parseIntegerInput(salePriceRaw);
    const stock = parseIntegerInput(form.stock);

    if (price === null || price < 1 || price > MAX_PRICE) {
      errors.price = [PRICE_MESSAGE];
    }
    if (salePrice === null && salePriceRaw !== "") {
      errors.salePrice = [SALE_PRICE_MESSAGE];
    }
    if (optionGroups.length === 0 && (stock === null || stock > MAX_STOCK)) {
      errors.stock = [STOCK_MESSAGE];
    }

    const activeVariantStock = variants.reduce((sum, variant) => sum + (variant.isActive ? variant.stock : 0), 0);
    const productStock = optionGroups.length > 0 ? activeVariantStock : stock;

    const parsed = productInputSchema.safeParse({
      ...(mode === "edit" && product
        ? { id: product.id, expectedUpdatedAt }
        : {}),
      name: form.name,
      slug: form.slug,
      description: form.description,
      categoryId: form.categoryId,
      brandId: form.brandId === "" ? null : form.brandId,
      price: price ?? Number.NaN,
      salePrice,
      stock: productStock ?? Number.NaN,
      specs: specValidation.specs,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      images: images.map((image, index) => ({
        storagePath: image.storagePath,
        alt: image.alt.trim(),
        sortOrder: index,
      })),
      optionGroups,
      variants,
    });

    if (specValidation.error) {
      (errors.specs ??= []).push(specValidation.error);
    }

    if (!parsed.success) {
      const mapped = toFieldErrors(parsed.error);
      for (const [field, messages] of Object.entries(mapped)) {
        if (errors[field]?.length) continue;
        errors[field] = messages;
      }
    }

    setShowSpecErrors(true);

    const errorFields = Object.keys(errors);
    if (errorFields.length > 0 || !parsed.success) {
      const finalErrors =
        errorFields.length > 0
          ? errors
          : { _form: [FORM_ERROR_MESSAGE] };
      setFieldErrors(finalErrors);
      setFormError(FORM_ERROR_MESSAGE);
      focusFirstError(finalErrors, specValidation.firstErrorRowId);
      toast.error(FORM_ERROR_MESSAGE);
      return;
    }

    setFieldErrors({});
    setFormError(null);

    const input = parsed.data;

    startTransition(async () => {
      try {
        const result = await upsertProduct(input);
        if (!result.ok) {
          const nextErrors = translateServerErrors(result.fieldErrors);
          if (result.code === "SLUG_TAKEN") {
            nextErrors.slug = [result.error];
          }
          setFieldErrors(nextErrors);
          setFormError(result.error);
          toast.error(result.error);
          focusFirstError(nextErrors, specValidation.firstErrorRowId);
          return;
        }

        toast.success(mode === "edit" ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm.");
        setHasSent(true); // khóa form ngay khi thành công, trước khi router.push bắt đầu chuyển trang
        router.push("/admin/products");
        router.refresh();
      } catch {
        const message = "Không thể lưu sản phẩm. Vui lòng thử lại.";
        setFormError(message);
        toast.error(message);
      }
    });
  }

  const priceValue = parseIntegerInput(form.price);
  const pricePreview =
    priceValue !== null && priceValue >= 1 && priceValue <= MAX_PRICE
      ? `Giá hiển thị: ${formatVND(priceValue)}.`
      : null;
  const salePriceRaw = form.salePrice.trim();
  const salePriceValue = salePriceRaw === "" ? null : parseIntegerInput(salePriceRaw);
  const salePreview =
    salePriceValue !== null && salePriceValue > 0
      ? `Giá khuyến mãi hiển thị: ${formatVND(salePriceValue)}.`
      : null;
  const isEdit = mode === "edit" && product !== undefined;

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={pending || isUploading} className="space-y-8">
      <section aria-labelledby="product-basic-heading" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
            01 / THÔNG TIN CƠ BẢN
          </p>
          <h2
            id="product-basic-heading"
            className="mt-1 font-display text-2xl font-medium sm:text-3xl"
          >
            Tên, slug và phân loại
          </h2>
        </div>
        <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
          <div className="sm:col-span-2">
            <label htmlFor="product-name" className={labelClassName}>
              TÊN SẢN PHẨM
            </label>
            <Input
              id="product-name"
              name="name"
              value={form.name}
              onChange={(event) => handleNameChange(event.target.value)}
              disabled={formDisabled}
              required
              autoComplete="off"
              placeholder="Ví dụ: ATK F1 Ultimate"
              aria-invalid={Boolean(fieldErrors.name?.length)}
              aria-describedby={
                fieldErrors.name?.length
                  ? "product-name-hint product-name-error"
                  : "product-name-hint"
              }
              className={inputClassName}
            />
            <p id="product-name-hint" className="mt-1 text-xs text-muted-foreground">
              Từ 2 đến 120 ký tự, hiển thị trên cửa hàng và trang sản phẩm.
            </p>
            <FieldError id="product-name-error" messages={fieldErrors.name} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-slug" className={labelClassName}>
              SLUG
            </label>
            <Input
              id="product-slug"
              name="slug"
              value={form.slug}
              onChange={(event) => handleSlugChange(event.target.value)}
              disabled={formDisabled}
              required
              autoComplete="off"
              placeholder="atk-f1-ultimate"
              aria-invalid={Boolean(fieldErrors.slug?.length)}
              aria-describedby={
                fieldErrors.slug?.length
                  ? "product-slug-hint product-slug-error"
                  : "product-slug-hint"
              }
              className={`${inputClassName} font-mono`}
            />
            <p id="product-slug-hint" className="mt-1 text-xs text-muted-foreground">
              Chỉ dùng chữ thường, số và dấu gạch nối. Tự gợi ý từ tên sản phẩm, có thể sửa lại.
            </p>
            <FieldError id="product-slug-error" messages={fieldErrors.slug} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-description" className={labelClassName}>
              MÔ TẢ
            </label>
            <Textarea
              id="product-description"
              name="description"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              disabled={formDisabled}
              rows={6}
              autoComplete="off"
              placeholder="Mô tả chất liệu, thiết kế, cảm giác sử dụng…"
              aria-invalid={Boolean(fieldErrors.description?.length)}
              aria-describedby={
                fieldErrors.description?.length
                  ? "product-description-hint product-description-error"
                  : "product-description-hint"
              }
              className={`${inputClassName} min-h-32`}
            />
            <p
              id="product-description-hint"
              className="mt-1 flex items-center justify-between gap-3 text-xs text-muted-foreground"
            >
              <span>Tùy chọn, tối đa 5.000 ký tự.</span>
              <span className="font-mono">
                {form.description.length.toLocaleString("vi-VN")}/5.000
              </span>
            </p>
            <FieldError id="product-description-error" messages={fieldErrors.description} />
          </div>

          <div>
            <label htmlFor="product-category" className={labelClassName}>
              DANH MỤC
            </label>
            <select
              id="product-category"
              name="categoryId"
              value={form.categoryId}
              onChange={(event) => updateField("categoryId", event.target.value)}
              disabled={formDisabled}
              required
              aria-invalid={Boolean(fieldErrors.categoryId?.length)}
              aria-describedby={
                fieldErrors.categoryId?.length
                  ? "product-category-hint product-category-error"
                  : "product-category-hint"
              }
              className={selectClassName}
            >
              <option value="">Chọn danh mục</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <p id="product-category-hint" className="mt-1 text-xs leading-5 text-muted-foreground">
              {categories.length === 0 ? (
                <>
                  Chưa có danh mục nào.{" "}
                  <Link
                    href="/admin/categories"
                    className="text-forest underline underline-offset-4 hover:text-obsidian"
                  >
                    Tạo danh mục trước
                  </Link>{" "}
                  khi thêm sản phẩm.
                </>
              ) : (
                "Bắt buộc. Dùng để lọc và hiển thị sản phẩm trong cửa hàng."
              )}
            </p>
            <FieldError id="product-category-error" messages={fieldErrors.categoryId} />
          </div>

          <div>
            <label htmlFor="product-brand" className={labelClassName}>
              THƯƠNG HIỆU
            </label>
            <select
              id="product-brand"
              name="brandId"
              value={form.brandId}
              onChange={(event) => updateField("brandId", event.target.value)}
              disabled={formDisabled}
              aria-invalid={Boolean(fieldErrors.brandId?.length)}
              aria-describedby={
                fieldErrors.brandId?.length
                  ? "product-brand-hint product-brand-error"
                  : "product-brand-hint"
              }
              className={selectClassName}
            >
              <option value="">Không chọn thương hiệu</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
            <p id="product-brand-hint" className="mt-1 text-xs leading-5 text-muted-foreground">
              {brands.length === 0 ? (
                "Chưa có thương hiệu nào. Bạn vẫn có thể lưu sản phẩm không gắn thương hiệu."
              ) : (
                "Tùy chọn. Gắn thương hiệu để khách lọc sản phẩm theo hãng."
              )}
            </p>
            <FieldError id="product-brand-error" messages={fieldErrors.brandId} />
          </div>
        </div>
      </section>

      <section aria-labelledby="product-pricing-heading" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
            02 / GIÁ &amp; KHO
          </p>
          <h2
            id="product-pricing-heading"
            className="mt-1 font-display text-2xl font-medium sm:text-3xl"
          >
            Giá bán và tồn kho
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
            Đơn vị tính là VND, nhập số nguyên không dấu phân cách.
          </p>
        </div>
        <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6 lg:grid-cols-3">
          <div>
            <label htmlFor="product-price" className={labelClassName}>
              GIÁ GỐC (VND)
            </label>
            <Input
              id="product-price"
              name="price"
              inputMode="numeric"
              value={form.price}
              onChange={(event) => updateField("price", event.target.value)}
              disabled={formDisabled}
              required
              autoComplete="off"
              placeholder="1290000"
              aria-invalid={Boolean(fieldErrors.price?.length)}
              aria-describedby={
                fieldErrors.price?.length
                  ? "product-price-hint product-price-error"
                  : "product-price-hint"
              }
              className={`${inputClassName} font-mono`}
            />
            <p id="product-price-hint" className="mt-1 text-xs text-muted-foreground">
              Số nguyên từ 1 đến 999.999.999 ₫.
              {pricePreview ? (
                <span className="mt-0.5 block text-forest">{pricePreview}</span>
              ) : null}
            </p>
            <FieldError id="product-price-error" messages={fieldErrors.price} />
          </div>

          <div>
            <label htmlFor="product-sale-price" className={labelClassName}>
              GIÁ KHUYẾN MÃI (VND)
            </label>
            <Input
              id="product-sale-price"
              name="salePrice"
              inputMode="numeric"
              value={form.salePrice}
              onChange={(event) => updateField("salePrice", event.target.value)}
              disabled={formDisabled}
              autoComplete="off"
              placeholder="Để trống nếu không giảm giá"
              aria-invalid={Boolean(fieldErrors.salePrice?.length)}
              aria-describedby={
                fieldErrors.salePrice?.length
                  ? "product-sale-price-hint product-sale-price-error"
                  : "product-sale-price-hint"
              }
              className={`${inputClassName} font-mono`}
            />
            <p id="product-sale-price-hint" className="mt-1 text-xs text-muted-foreground">
              Tùy chọn. Phải lớn hơn 0 và nhỏ hơn giá gốc.
              {salePreview ? (
                <span className="mt-0.5 block text-forest">{salePreview}</span>
              ) : null}
            </p>
            <FieldError id="product-sale-price-error" messages={fieldErrors.salePrice} />
          </div>

          <div>
            <label htmlFor="product-stock" className={labelClassName}>
              TỒN KHO
            </label>
            <Input
              id="product-stock"
              name="stock"
              inputMode="numeric"
              value={optionGroups.length > 0 ? String(variants.reduce((sum, variant) => sum + (variant.isActive ? variant.stock : 0), 0)) : form.stock}
              onChange={(event) => updateField("stock", event.target.value)}
              disabled={formDisabled || optionGroups.length > 0}
              required
              autoComplete="off"
              placeholder="0"
              aria-invalid={Boolean(fieldErrors.stock?.length)}
              aria-describedby={
                fieldErrors.stock?.length
                  ? "product-stock-hint product-stock-error"
                  : "product-stock-hint"
              }
              className={`${inputClassName} font-mono`}
            />
            <p id="product-stock-hint" className="mt-1 text-xs text-muted-foreground">
              {optionGroups.length > 0
                ? "Tổng tự tính từ tồn của các tổ hợp đang bán."
                : "Số nguyên từ 0 đến 99.999. Tồn kho 0 nghĩa là hết hàng."}
            </p>
            <FieldError id="product-stock-error" messages={fieldErrors.stock} />
          </div>
        </div>
      </section>

      <ProductOptionsEditor
        groups={optionGroups}
        variants={variants}
        images={images}
        disabled={formDisabled}
        onChange={(nextGroups, nextVariants) => {
          setOptionGroups(nextGroups);
          setVariants(nextVariants);
          clearFieldError("optionGroups");
          clearFieldError("variants");
        }}
      />
      <FieldError id="product-options-error" messages={fieldErrors.optionGroups ?? fieldErrors.variants} />

      <section aria-labelledby="product-specs-heading" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
            03 / THÔNG SỐ KỸ THUẬT
          </p>
          <h2
            id="product-specs-heading"
            className="mt-1 font-display text-2xl font-medium sm:text-3xl"
          >
            Bảng thông số
          </h2>
        </div>
        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <SpecsEditor
            rows={specRows}
            onRowsChange={setSpecRows}
            onEdit={() => clearFieldError("specs")}
            disabled={formDisabled}
            showErrors={showSpecErrors}
            errors={fieldErrors.specs}
          />
        </div>
      </section>

      <section aria-labelledby="product-images-heading" className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
            04 / HÌNH ẢNH
          </p>
          <h2
            id="product-images-heading"
            className="mt-1 font-display text-2xl font-medium sm:text-3xl"
          >
            Thư viện ảnh ({images.length}/{MAX_PRODUCT_IMAGES})
          </h2>
        </div>
        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <ImageUploader
            images={images}
            setImages={setImages}
            onUploadingChange={setIsUploading}
            onEdit={() => clearFieldError("images")}
            onRemove={(storagePath) => {
              setOptionGroups((current) => current.map((group) => ({
                ...group,
                values: group.values.map((value) => value.imagePath === storagePath ? { ...value, imagePath: null } : value),
              })));
              setVariants((current) => current.map((variant) => variant.imagePath === storagePath ? { ...variant, imagePath: null } : variant));
            }}
            disabled={formDisabled}
            errors={fieldErrors.images}
          />
        </div>
      </section>

      <section
        aria-labelledby="product-visibility-heading"
        className="border border-border bg-card"
      >
        <div className="border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <p className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
            05 / HIỂN THỊ
          </p>
          <h2
            id="product-visibility-heading"
            className="mt-1 font-display text-2xl font-medium sm:text-3xl"
          >
            Trạng thái bán hàng
          </h2>
        </div>
        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-6">
          <div className="flex items-start justify-between gap-4 border border-border bg-background px-4 py-3.5">
            <div className="min-w-0">
              <label
                htmlFor="product-is-featured"
                className="cursor-pointer text-sm font-medium text-foreground"
              >
                Sản phẩm nổi bật
              </label>
              <p id="product-is-featured-hint" className="mt-1 text-xs leading-5 text-muted-foreground">
                Hiển thị trong các khu vực nổi bật ở trang chủ và cửa hàng.
              </p>
            </div>
            <Switch
              id="product-is-featured"
              checked={form.isFeatured}
              onCheckedChange={(checked) => updateField("isFeatured", checked)}
              disabled={formDisabled}
              aria-describedby="product-is-featured-hint"
            />
          </div>

          <div className="flex items-start justify-between gap-4 border border-border bg-background px-4 py-3.5">
            <div className="min-w-0">
              <label
                htmlFor="product-is-active"
                className="cursor-pointer text-sm font-medium text-foreground"
              >
                Đang bán trên cửa hàng
              </label>
              <p id="product-is-active-hint" className="mt-1 text-xs leading-5 text-muted-foreground">
                Tắt để ẩn sản phẩm khỏi cửa hàng. Sản phẩm ẩn vẫn giữ nguyên dữ liệu.
              </p>
            </div>
            <Switch
              id="product-is-active"
              checked={form.isActive}
              onCheckedChange={(checked) => updateField("isActive", checked)}
              disabled={formDisabled}
              aria-describedby="product-is-active-hint"
            />
          </div>
        </div>
      </section>

      {formError ? (
        <p
          role="alert"
          className="border-l-2 border-destructive pl-3 text-sm text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-muted-foreground">
          {isEdit
            ? "Thay đổi được áp dụng cho cửa hàng ngay sau khi lưu. Ảnh đã gỡ khỏi danh sách sẽ bị xóa khỏi kho lưu trữ."
            : "Sản phẩm mới sẽ xuất hiện trên cửa hàng khi được đánh dấu đang bán."}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Link
            href="/admin/products"
            aria-disabled={formDisabled ? "true" : undefined}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-11 w-full rounded-none px-4 text-xs sm:w-auto",
              formDisabled && "pointer-events-none opacity-50",
            )}
          >
            Hủy
          </Link>
          <Button
            type="submit"
            disabled={formDisabled}
            className="min-h-11 w-full rounded-none bg-forest px-5 text-xs font-semibold tracking-[0.08em] text-ivory hover:bg-obsidian sm:w-auto"
          >
            {isUploading || pending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {isUploading
              ? "Đang tải ảnh…"
              : pending
                ? "Đang lưu…"
                : isEdit
                  ? "LƯU THAY ĐỔI"
                  : "TẠO SẢN PHẨM"}
          </Button>
        </div>
      </div>
    </form>
  );
}
