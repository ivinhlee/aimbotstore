import type { SiteSettings } from "@/types/domain";

export const DEFAULT_SITE_SETTINGS = {
  siteName: "aimbot",
  hotline: "",
  contactEmail: "",
  bankName: "",
  bankAccountNumber: "",
  bankAccountHolder: "",
  bankQrUrl: null,
  shippingFee: 30_000,
  freeShippingThreshold: 500_000,
  promoNavText: "",
  promoNavHref: null,
} as const satisfies SiteSettings;

type ShippingSettings = Pick<SiteSettings, "shippingFee" | "freeShippingThreshold">;
type PriceFields = { price: number; sale_price: number | null };

export function effectivePrice(product: PriceFields): number {
  return product.sale_price ?? product.price;
}

export function computeShippingFee(
  subtotal: number,
  settings: ShippingSettings = DEFAULT_SITE_SETTINGS,
): number {
  const { shippingFee, freeShippingThreshold } = settings;

  if (freeShippingThreshold > 0 && subtotal >= freeShippingThreshold) {
    return 0;
  }

  return shippingFee;
}
