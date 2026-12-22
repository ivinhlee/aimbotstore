import { describe, expect, it } from "vitest";
import { computeShippingFee, DEFAULT_SITE_SETTINGS, effectivePrice } from "@/server/lib/pricing";

describe("effectivePrice", () => {
  it("uses the sale price when present and otherwise the regular price", () => {
    expect(effectivePrice({ price: 1_000_000, sale_price: 850_000 })).toBe(850_000);
    expect(effectivePrice({ price: 1_000_000, sale_price: null })).toBe(1_000_000);
  });
});

describe("computeShippingFee", () => {
  const settings = { shippingFee: 30_000, freeShippingThreshold: 500_000 };

  it("charges the configured fee below the free-shipping threshold", () => {
    expect(computeShippingFee(499_999, settings)).toBe(30_000);
  });

  it("waives shipping at and above the threshold", () => {
    expect(computeShippingFee(500_000, settings)).toBe(0);
    expect(computeShippingFee(700_000, settings)).toBe(0);
  });

  it("keeps the configured fee when the threshold is zero", () => {
    expect(computeShippingFee(10_000_000, { shippingFee: 30_000, freeShippingThreshold: 0 })).toBe(30_000);
  });

  it("uses the documented defaults when settings are omitted", () => {
    expect(DEFAULT_SITE_SETTINGS.shippingFee).toBe(30_000);
    expect(DEFAULT_SITE_SETTINGS.freeShippingThreshold).toBe(500_000);
    expect(computeShippingFee(499_999)).toBe(30_000);
    expect(computeShippingFee(500_000)).toBe(0);
  });
});
