import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockProductQuery, mockVoucherQuery, mockAdminClient } = vi.hoisted(() => ({
  mockProductQuery: vi.fn(),
  mockVoucherQuery: vi.fn(),
  mockAdminClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({
      select: () => ({
        in: mockProductQuery,
      }),
    }),
  }),
}));

vi.mock("@/lib/supabase/public", () => ({
  createPublicClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: mockVoucherQuery }),
      }),
    }),
  }),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => mockAdminClient(),
}));

vi.mock("@/server/queries/public", () => ({
  getSiteSettings: async () => ({ shippingFee: 0, freeShippingThreshold: 0 }),
}));

vi.mock("@/server/lib/order-access", () => ({
  ORDER_ACCESS_COOKIE: "ab_order_access",
  signOrderAccessToken: () => "token",
}));

vi.mock("next/cache", () => ({ updateTag: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));

import { previewCheckout } from "@/server/actions/checkout";

const productId = "123e4567-e89b-42d3-a456-426614174000";
const item = { productId, quantity: 1 };
const product = {
  id: productId,
  name: "Mouse",
  slug: "mouse",
  price: 100_000,
  sale_price: null,
  stock: 5,
  is_active: true,
  option_groups: [],
  product_variants: [],
  product_images: [],
};

function voucher(isActive: unknown) {
  return {
    code: "SAVE10",
    is_active: isActive,
    discount_percent: 10,
    min_subtotal: 0,
    max_discount: null,
    starts_at: null,
    ends_at: null,
  };
}

describe("previewCheckout voucher trust boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockProductQuery.mockResolvedValue({ data: [product], error: null });
    mockAdminClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({ maybeSingle: mockVoucherQuery }),
        }),
      }),
    });
  });

  it("applies an active voucher using the validated row", async () => {
    mockVoucherQuery.mockResolvedValue({ data: voucher(true), error: null });

    const result = await previewCheckout([item], "SAVE10");

    expect(result).toMatchObject({
      ok: true,
      data: { discountAmount: 10_000, voucher: { code: "SAVE10", discountPercent: 10 } },
    });
    expect(mockAdminClient).toHaveBeenCalledOnce();
  });

  it("returns VOUCHER_INACTIVE for a valid inactive voucher", async () => {
    mockVoucherQuery.mockResolvedValue({ data: voucher(false), error: null });

    const result = await previewCheckout([item], "SAVE10");

    expect(result).toMatchObject({ ok: false, code: "VOUCHER_INACTIVE" });
  });

  it("rejects an invalid is_active value at the row boundary", async () => {
    mockVoucherQuery.mockResolvedValue({ data: voucher("true"), error: null });

    const result = await previewCheckout([item], "SAVE10");

    expect(result).toMatchObject({ ok: false, code: "VOUCHER_NOT_FOUND" });
  });

  it("previews separate variants with their own availability and shared price", async () => {
    const black = "123e4567-e89b-42d3-a456-426614174001";
    const white = "123e4567-e89b-42d3-a456-426614174002";
    const blackVariant = "123e4567-e89b-42d3-a456-426614174003";
    const whiteVariant = "123e4567-e89b-42d3-a456-426614174004";
    mockProductQuery.mockResolvedValue({
      error: null,
      data: [{
        ...product,
        sale_price: 80_000,
        option_groups: [{ name: "Màu", values: [
          { id: black, name: "Đen", imagePath: null },
          { id: white, name: "Trắng", imagePath: null },
        ] }],
        product_variants: [
          { id: blackVariant, value_ids: [black], stock: 1, is_active: true, image_path: null },
          { id: whiteVariant, value_ids: [white], stock: 4, is_active: true, image_path: null },
        ],
      }],
    });

    expect(await previewCheckout([
      { ...item, variantId: blackVariant, quantity: 2 },
      { ...item, variantId: whiteVariant, quantity: 2 },
      item,
    ])).toMatchObject({
      ok: true,
      data: {
        subtotal: 160_000,
        hasInvalidLines: true,
        lines: [
          { status: "insufficient_stock", variantId: blackVariant, variantLabel: "Màu: Đen", available: 1 },
          { status: "ok", variantId: whiteVariant, variantLabel: "Màu: Trắng", available: 4, unitPrice: 80_000 },
          { status: "inactive", available: 0 },
        ],
      },
    });
  });
});
