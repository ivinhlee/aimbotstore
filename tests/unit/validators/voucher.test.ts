import { describe, expect, it } from "vitest";
import { voucherAdminSchema, voucherCodeSchema } from "@/lib/validators/voucher";

const base = {
  code: "sale2026",
  discountPercent: 10,
  minSubtotal: 0,
  maxDiscount: "",
  usageLimit: "",
  isActive: true,
  startsAt: "",
  endsAt: "",
};

describe("voucherCodeSchema", () => {
  it("trims, uppercases and validates 3–20 chars", () => {
    expect(voucherCodeSchema.parse(" sale10 ")).toBe("SALE10");
    expect(voucherCodeSchema.safeParse("ab").success).toBe(false);
    expect(voucherCodeSchema.safeParse("A".repeat(21)).success).toBe(false);
    expect(voucherCodeSchema.safeParse("SALE-10").success).toBe(false);
  });
});

describe("voucherAdminSchema", () => {
  it("accepts a valid voucher and normalizes blanks to null", () => {
    const parsed = voucherAdminSchema.parse(base);
    expect(parsed).toMatchObject({
      code: "SALE2026",
      maxDiscount: null,
      usageLimit: null,
      minSubtotal: 0,
      isActive: true,
      startsAt: null,
      endsAt: null,
    });
  });

  it("rejects percent outside 1..100, negative minSubtotal, maxDiscount 0, usageLimit 0", () => {
    expect(voucherAdminSchema.safeParse({ ...base, discountPercent: 0 }).success).toBe(false);
    expect(voucherAdminSchema.safeParse({ ...base, discountPercent: 101 }).success).toBe(false);
    expect(voucherAdminSchema.safeParse({ ...base, minSubtotal: -1 }).success).toBe(false);
    expect(voucherAdminSchema.safeParse({ ...base, maxDiscount: 0 }).success).toBe(false);
    expect(voucherAdminSchema.safeParse({ ...base, usageLimit: 0 }).success).toBe(false);
  });

  it("rejects endsAt <= startsAt", () => {
    expect(
      voucherAdminSchema.safeParse({
        ...base,
        startsAt: "2026-01-02T00:00:00Z",
        endsAt: "2026-01-01T00:00:00Z",
      }).success,
    ).toBe(false);
    expect(
      voucherAdminSchema.safeParse({
        ...base,
        startsAt: "2026-01-01T00:00:00Z",
        endsAt: "2026-01-02T00:00:00Z",
      }).success,
    ).toBe(true);
  });
});
