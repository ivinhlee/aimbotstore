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
  effective_price: 100_000,
  stock: 5,
  is_active: true,
  primary_image_path: null,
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
});
