"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { z, type ZodError } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { cartItemsSchema, checkoutSchema } from "@/lib/validators/checkout";
import { orderCodeSchema, uuidSchema } from "@/lib/validators/common";
import { productOptionGroupsSchema, productVariantsRowSchema } from "@/lib/validators/product";
import { voucherCodeSchema } from "@/lib/validators/voucher";
import { getMediaUrl } from "@/server/lib/media-url";
import { ORDER_ACCESS_COOKIE, signOrderAccessToken } from "@/server/lib/order-access";
import { computeShippingFee } from "@/server/lib/pricing";
import { supportsFeaturedCombo } from "@/server/queries/featured-combo";
import { getSiteSettings } from "@/server/queries/public";
import type {
  ActionResult,
  CheckoutLine,
  CheckoutSummary,
  ErrorCode,
} from "@/types/domain";

const ORDER_ACCESS_MAX_AGE_SECONDS = 86_400;
const SAFE_MEDIA_PATH = /^(products|categories|brands|banners|editorial)\/[A-Za-z0-9._-]+$/;

const voucherRowSchema = z.object({
  code: z.string().min(1),
  is_active: z.boolean(),
  discount_percent: z.number().int().min(1).max(100),
  min_subtotal: z.number().int().safe().nonnegative(),
  max_discount: z.number().int().safe().positive().nullable(),
  starts_at: z.string().nullable(),
  ends_at: z.string().nullable(),
});

const comboQuoteSchema = z.object({
  combo_discount_amount: z.number().int().safe().nonnegative(),
  combo_group_name: z.string().min(1).nullable(),
});

const previewProductRowSchema = z.object({
  id: uuidSchema,
  name: z.string().min(1),
  slug: z.string().min(1),
  price: z.coerce.number().int().safe().positive(),
  sale_price: z.coerce.number().int().safe().positive().nullable(),
  stock: z.coerce.number().int().safe().nonnegative(),
  is_active: z.boolean(),
  option_groups: productOptionGroupsSchema,
  product_variants: productVariantsRowSchema,
  product_images: z.array(z.object({
    storage_path: z.string(),
    sort_order: z.number().int(),
    created_at: z.string(),
  })),
});
const previewProductRowsSchema = z.array(previewProductRowSchema);

const optionalVoucherCodeSchema = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value),
  voucherCodeSchema.nullable().optional(),
);

const createOrderSuccessSchema = z.object({
  ok: z.literal(true),
  order_code: orderCodeSchema,
  order_id: uuidSchema.optional(),
  idempotent: z.boolean().optional(),
  discount_amount: z.number().int().safe().nonnegative().optional(),
});

const createOrderFailureSchema = z.object({
  ok: z.literal(false),
  code: z.string().min(1),
  message: z.string().optional(),
  product_id: z.string().optional(),
  variant_id: uuidSchema.nullable().optional(),
  product_name: z.string().optional(),
  available: z.number().int().safe().nonnegative().optional(),
  requested: z.number().int().safe().positive().optional(),
});

const createOrderResponseSchema = z.union([
  createOrderSuccessSchema,
  createOrderFailureSchema,
]);

type PreviewProductRow = z.infer<typeof previewProductRowSchema>;
type CreateOrderFailure = z.infer<typeof createOrderFailureSchema>;

function validationFailure(error: ZodError): ActionResult<never> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string") {
      (fieldErrors[field] ??= []).push(issue.message);
    } else if (typeof field === "number") {
      // Validation input was a bare array (cart items) — surface issues under the cart field.
      (fieldErrors.items ??= []).push(issue.message);
    }
  }

  return {
    ok: false,
    code: "VALIDATION_ERROR",
    error: "Vui lòng kiểm tra lại thông tin.",
    fieldErrors,
  };
}

function internalFailure(): ActionResult<never> {
  return {
    ok: false,
    code: "INTERNAL",
    error: "Đã có lỗi xảy ra, vui lòng thử lại.",
  };
}

const VOUCHER_ERROR_MESSAGES: Record<string, string> = {
  VOUCHER_NOT_FOUND: "Mã giảm giá không tồn tại.",
  VOUCHER_INACTIVE: "Mã giảm giá đã bị tắt.",
  VOUCHER_EXPIRED: "Mã giảm giá không trong thời hạn áp dụng.",
  VOUCHER_MIN_SUBTOTAL: "Đơn hàng chưa đạt giá trị tối thiểu để dùng mã giảm giá.",
  VOUCHER_EXHAUSTED: "Mã giảm giá đã hết lượt sử dụng.",
  VOUCHER_ALREADY_USED: "Bạn đã sử dụng mã giảm giá này.",
};

function voucherFailure(code: string): ActionResult<never> {
  return {
    ok: false,
    code: code as ErrorCode,
    error: VOUCHER_ERROR_MESSAGES[code] ?? "Mã giảm giá không hợp lệ.",
  };
}

function configurationFailure(): ActionResult<never> {
  console.error("[checkout.createOrder] ORDER_ACCESS_SECRET is not configured.");
  return {
    ok: false,
    code: "INTERNAL",
    error: "Hệ thống chưa được cấu hình đầy đủ để tạo đơn hàng. Vui lòng thử lại sau.",
  };
}

function logUnexpectedError(action: string, error: unknown): void {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[${action}] Unexpected server error (${errorName})`);
}

function toSafeMediaUrl(storagePath: string | null): string | null {
  if (!storagePath || !SAFE_MEDIA_PATH.test(storagePath)) {
    return null;
  }

  return getMediaUrl(storagePath);
}

function mapCreateOrderFailure(failure: CreateOrderFailure): ActionResult<never> {
  switch (failure.code) {
    case "OUT_OF_STOCK": {
      const details: {
        productId?: string;
        variantId?: string;
        productName?: string;
        available?: number;
        requested?: number;
      } = {};

      if (failure.product_id && uuidSchema.safeParse(failure.product_id).success) {
        details.productId = failure.product_id;
      }
      if (failure.variant_id) details.variantId = failure.variant_id;
      if (failure.product_name) {
        details.productName = failure.product_name;
      }
      if (failure.available !== undefined) {
        details.available = failure.available;
      }
      if (failure.requested !== undefined) {
        details.requested = failure.requested;
      }

      const error =
        failure.product_name && failure.available !== undefined
          ? `Sản phẩm "${failure.product_name}" chỉ còn ${failure.available} sản phẩm.`
          : "Sản phẩm trong giỏ hàng không đủ tồn kho, vui lòng kiểm tra lại.";

      return {
        ok: false,
        code: "OUT_OF_STOCK",
        error,
        ...(Object.keys(details).length > 0 ? { details } : {}),
      };
    }
    case "PRODUCT_UNAVAILABLE": {
      const details: { productId?: string; variantId?: string } = {};
      if (failure.product_id && uuidSchema.safeParse(failure.product_id).success) {
        details.productId = failure.product_id;
      }
      if (failure.variant_id) details.variantId = failure.variant_id;

      return {
        ok: false,
        code: "PRODUCT_UNAVAILABLE",
        error: "Sản phẩm trong giỏ hàng không còn bán, vui lòng kiểm tra lại.",
        ...(Object.keys(details).length > 0 ? { details } : {}),
      };
    }
    case "CODE_GEN_FAILED":
      return {
        ok: false,
        code: "CODE_GEN_FAILED",
        error: "Không thể tạo mã đơn hàng, vui lòng thử lại.",
      };
    case "TOKEN_CONFLICT":
      return {
        ok: false,
        code: "TOKEN_CONFLICT",
        error: "Phiên đặt hàng không hợp lệ, vui lòng tải lại trang và thử lại.",
      };
    case "VOUCHER_NOT_FOUND":
    case "VOUCHER_INACTIVE":
    case "VOUCHER_EXPIRED":
    case "VOUCHER_MIN_SUBTOTAL":
    case "VOUCHER_EXHAUSTED":
    case "VOUCHER_ALREADY_USED":
      return voucherFailure(failure.code);
    case "INVALID_INPUT":
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Thông tin đặt hàng không hợp lệ, vui lòng kiểm tra lại.",
      };
    default:
      logUnexpectedError(
        "checkout.createOrder",
        new Error("Unexpected create_order failure code."),
      );
      return internalFailure();
  }
}

async function readPreviewProducts(productIds: string[]): Promise<PreviewProductRow[]> {
  // Server client keeps the caller's JWT (RLS still hides inactive products from non-admins)
  // while letting admins see inactive rows so they can be reported as `inactive` in previews.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, price, sale_price, stock, is_active, option_groups, product_variants(id, value_ids, stock, is_active, image_path), product_images(storage_path, sort_order, created_at)")
    .in("id", productIds);

  if (error) {
    throw error;
  }

  const parsed = previewProductRowsSchema.safeParse(data ?? []);
  if (!parsed.success) {
    throw new Error("Checkout preview query returned an invalid row shape.");
  }

  return parsed.data;
}

function mapPreviewLine(
  item: { productId: string; variantId?: string | null; quantity: number },
  product: PreviewProductRow | undefined,
): CheckoutLine {
  if (!product) {
    return {
      productId: item.productId,
      ...(item.variantId ? { variantId: item.variantId } : {}),
      name: "Sản phẩm không còn tồn tại",
      slug: "",
      imageUrl: null,
      unitPrice: 0,
      quantity: item.quantity,
      lineTotal: 0,
      stock: 0,
      status: "not_found",
      available: 0,
    };
  }

  const hasVariants = product.option_groups.length > 0;
  const variant = hasVariants
    ? product.product_variants.find((candidate) => candidate.id === item.variantId && candidate.isActive)
    : undefined;
  const unavailable = hasVariants ? !variant : Boolean(item.variantId);
  const stock = hasVariants ? (variant?.stock ?? 0) : product.stock;
  const selectedValues = product.option_groups.map((group, index) =>
    group.values.find((value) => value.id === variant?.valueIds[index]),
  );
  const variantLabel = variant
    ? product.option_groups.map((group, index) => `${group.name}: ${selectedValues[index]?.name ?? ""}`).join(" · ")
    : null;
  const primaryImagePath = [...product.product_images]
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))[0]?.storage_path;
  const imagePath = variant?.imagePath ?? selectedValues.find((value) => value?.imagePath)?.imagePath ?? primaryImagePath ?? null;
  const unitPrice = product.sale_price ?? product.price;
  const lineTotal = unitPrice * item.quantity;
  let status: CheckoutLine["status"];
  let available = 0;

  if (!product.is_active || unavailable) {
    status = "inactive";
  } else if (stock <= 0) {
    status = "out_of_stock";
  } else if (stock < item.quantity) {
    status = "insufficient_stock";
    available = stock;
  } else {
    status = "ok";
    available = stock;
  }

  return {
    productId: item.productId,
    ...(item.variantId ? { variantId: item.variantId, variantLabel } : {}),
    name: product.name,
    slug: product.slug,
    imageUrl: toSafeMediaUrl(imagePath),
    unitPrice,
    quantity: item.quantity,
    lineTotal,
    stock,
    status,
    available,
  };
}

async function readVoucherForPreview(code: string) {
  // Vouchers are admin-only under RLS. Keep this exact-code, read-only lookup server-side;
  // the submitted code is validated before reaching this function.
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("vouchers")
    .select("code, is_active, discount_percent, min_subtotal, max_discount, starts_at, ends_at")
    .eq("code", code)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return voucherRowSchema.nullable().safeParse(data);
}

export async function previewCheckout(
  items: unknown,
  voucherCode?: unknown,
): Promise<ActionResult<CheckoutSummary>> {
  const parsedItems = cartItemsSchema.safeParse(items);
  if (!parsedItems.success) {
    return validationFailure(parsedItems.error);
  }

  const parsedVoucher = optionalVoucherCodeSchema.safeParse(voucherCode);
  if (!parsedVoucher.success) {
    return voucherFailure("VOUCHER_NOT_FOUND");
  }

  try {
    const rows = await readPreviewProducts(parsedItems.data.map((item) => item.productId));
    const productsById = new Map(rows.map((row) => [row.id, row]));

    const lines = parsedItems.data.map((item) =>
      mapPreviewLine(item, productsById.get(item.productId)),
    );

    const subtotal = lines.reduce(
      (sum, line) => (line.status === "ok" ? sum + line.lineTotal : sum),
      0,
    );
    const hasInvalidLines = lines.some((line) => line.status !== "ok");

    let comboDiscountAmount = 0;
    let comboGroupName: string | null = null;
    if (
      !hasInvalidLines &&
      new Set(lines.map(({ productId }) => productId)).size >= 2 &&
      await supportsFeaturedCombo()
    ) {
      const supabase = await createClient();
      const { data, error } = await supabase.rpc("quote_featured_combo", {
        p_items: lines.map(({ productId, quantity }) => ({ product_id: productId, quantity })),
      });
      if (error) throw error;
      const quote = comboQuoteSchema.parse(data);
      if (quote.combo_discount_amount > subtotal) {
        throw new Error("Checkout combo exceeds the current subtotal.");
      }
      comboDiscountAmount = quote.combo_discount_amount;
      comboGroupName = quote.combo_group_name;
    }
    const voucherSubtotal = subtotal - comboDiscountAmount;

    const settings = await getSiteSettings();
    const shippingFee = computeShippingFee(subtotal, settings);

    // Preview là tham khảo (D-034): không kiểm usage_limit/redemption ở đây.
    let discountAmount = 0;
    let voucher: CheckoutSummary["voucher"] = null;
    if (parsedVoucher.data) {
      const parsedRow = await readVoucherForPreview(parsedVoucher.data);
      if (!parsedRow.success) {
        return voucherFailure("VOUCHER_NOT_FOUND");
      }
      const row = parsedRow.data;
      if (row === null) {
        return voucherFailure("VOUCHER_NOT_FOUND");
      }
      if (!row.is_active) {
        return voucherFailure("VOUCHER_INACTIVE");
      }
      const now = Date.now();
      if (
        (row.starts_at !== null && Date.parse(row.starts_at) > now) ||
        (row.ends_at !== null && Date.parse(row.ends_at) <= now)
      ) {
        return voucherFailure("VOUCHER_EXPIRED");
      }
      if (voucherSubtotal < row.min_subtotal) {
        return voucherFailure("VOUCHER_MIN_SUBTOTAL");
      }

      discountAmount = Math.min(
        Math.floor((voucherSubtotal * row.discount_percent) / 100),
        row.max_discount ?? voucherSubtotal,
        voucherSubtotal,
      );
      if (discountAmount <= 0) {
        return voucherFailure("VOUCHER_MIN_SUBTOTAL");
      }
      voucher = { code: row.code, discountPercent: row.discount_percent };
    }

    return {
      ok: true,
      data: {
        lines,
        subtotal,
        shippingFee,
        freeShippingThreshold: settings.freeShippingThreshold,
        discountAmount,
        comboDiscountAmount,
        comboGroupName,
        voucher,
        total: voucherSubtotal - discountAmount + shippingFee,
        hasInvalidLines,
      },
    };
  } catch (error) {
    logUnexpectedError("checkout.previewCheckout", error);
    return internalFailure();
  }
}

export async function createOrder(
  input: unknown,
): Promise<ActionResult<{ orderCode: string }>> {
  const parsedInput = checkoutSchema.safeParse(input);
  if (!parsedInput.success) {
    return validationFailure(parsedInput.error);
  }

  if (!process.env.ORDER_ACCESS_SECRET) {
    return configurationFailure();
  }

  const data = parsedInput.data;

  try {
    // Server client forwards the auth cookies so create_order can bind user_id = auth.uid()
    // for signed-in customers; guest requests run as anon. Prices/fees/totals are never
    // accepted from the client — the RPC computes everything from the database.
    const supabase = await createClient();
    const { data: rpcData, error: rpcError } = await supabase.rpc("create_order", {
      p_items: data.items.map((item) => ({
        product_id: item.productId,
        ...(item.variantId ? { variant_id: item.variantId } : {}),
        quantity: item.quantity,
      })),
      p_customer_name: data.customerName,
      p_phone: data.phone,
      p_email: data.email ?? null,
      p_shipping_address: data.shippingAddress,
      p_note: data.note ?? null,
      p_payment_method: data.paymentMethod,
      p_client_token: data.clientToken,
      p_voucher_code: data.voucherCode ?? null,
    });

    if (rpcError) {
      logUnexpectedError("checkout.createOrder", rpcError);
      return internalFailure();
    }

    const parsedResponse = createOrderResponseSchema.safeParse(rpcData);
    if (!parsedResponse.success) {
      logUnexpectedError(
        "checkout.createOrder",
        new Error("create_order returned an invalid response."),
      );
      return internalFailure();
    }

    const response = parsedResponse.data;
    if (!response.ok) {
      return mapCreateOrderFailure(response);
    }

    const orderCode = response.order_code;

    // Stock changed: expire the cached catalog for read-your-own-writes.
    updateTag("products");
    if (data.voucherCode) {
      updateTag("vouchers");
    }

    const token = signOrderAccessToken(orderCode);
    const cookieStore = await cookies();
    cookieStore.set(ORDER_ACCESS_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ORDER_ACCESS_MAX_AGE_SECONDS,
    });

    return { ok: true, data: { orderCode } };
  } catch (error) {
    logUnexpectedError("checkout.createOrder", error);
    return internalFailure();
  }
}
