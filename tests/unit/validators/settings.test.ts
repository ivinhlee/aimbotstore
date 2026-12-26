import { describe, expect, it } from "vitest";
import { siteSettingsSchema } from "@/lib/validators/settings";

const settings = {
  siteName: "aimbot",
  hotline: "0903 123 456",
  contactEmail: "",
  bankName: "",
  bankAccountNumber: "",
  bankAccountHolder: "",
  bankQrUrl: "",
  shippingFee: 30_000,
  freeShippingThreshold: 500_000,
};

describe("siteSettingsSchema", () => {
  it("accepts empty optional values and zero limits", () => {
    expect(siteSettingsSchema.safeParse({ ...settings, shippingFee: 0, freeShippingThreshold: 0 }).success).toBe(true);
    expect(siteSettingsSchema.safeParse(settings).success).toBe(true);
  });

  it("enforces non-negative integer limits", () => {
    expect(siteSettingsSchema.safeParse({ ...settings, shippingFee: -1 }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, shippingFee: 10_000_001 }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, freeShippingThreshold: 1_000_000_001 }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, freeShippingThreshold: 1.5 }).success).toBe(false);
  });

  it("validates email, bank account number and HTTP(S) QR URL", () => {
    expect(siteSettingsSchema.safeParse({ ...settings, contactEmail: "not-an-email" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, bankAccountNumber: "123ABC" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, bankAccountNumber: "123456" }).success).toBe(true);
    expect(siteSettingsSchema.safeParse({ ...settings, bankQrUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, bankQrUrl: "https://example.com/qr.png" }).success).toBe(true);
  });

  it("validates hotline characters and required site name", () => {
    expect(siteSettingsSchema.safeParse({ ...settings, siteName: " " }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, hotline: "call-me" }).success).toBe(false);
  });

  it("validates promo nav text and href", () => {
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavText: " " }).success).toBe(true);
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavText: "x".repeat(81) }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavHref: "" }).success).toBe(true);
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavHref: "/collections/chuot" }).success).toBe(true);
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavHref: "https://example.com" }).success).toBe(true);
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavHref: "javascript:alert(1)" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavHref: "//evil.com" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...settings, promoNavHref: "x".repeat(501) }).success).toBe(false);
  });
});
