import "server-only";

export const PAGINATION = {
  shopProducts: 12,
  adminProducts: 20,
  adminOrders: 20,
  accountOrders: 20,
} as const;

export const HOME_LIMITS = {
  featuredProducts: 8,
  newestProducts: 8,
  relatedProducts: 4,
  recentOrders: 8,
} as const;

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
} as const;

export const ORDER_CODE_REGEX = /^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/;
