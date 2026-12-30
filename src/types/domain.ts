export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "SLUG_TAKEN"
  | "OUT_OF_STOCK"
  | "PRODUCT_UNAVAILABLE"
  | "PRODUCT_IN_USE"
  | "CATEGORY_IN_USE"
  | "BRAND_IN_USE"
  | "INVALID_TRANSITION"
  | "INVALID_STATUS"
  | "CODE_GEN_FAILED"
  | "TOKEN_CONFLICT"
  | "INVALID_CREDENTIALS"
  | "EMAIL_TAKEN"
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FILE_TYPE"
  | "VOUCHER_NOT_FOUND"
  | "VOUCHER_INACTIVE"
  | "VOUCHER_EXPIRED"
  | "VOUCHER_MIN_SUBTOTAL"
  | "VOUCHER_EXHAUSTED"
  | "VOUCHER_ALREADY_USED"
  | "VOUCHER_IN_USE"
  | "CODE_TAKEN"
  | "PRODUCT_NOT_FOUND"
  | "INTERNAL";

export type ActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      code?: ErrorCode;
      fieldErrors?: Record<string, string[]>;
      details?: {
        productId?: string;
        variantId?: string;
        productName?: string;
        available?: number;
        requested?: number;
      };
    };

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipping"
  | "delivered"
  | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "failed";
export type PaymentMethod = "cod" | "bank_transfer" | "mock_online";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "customer" | "admin";
};

export type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
};

export type BrandItem = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
};

export type SiteSettings = {
  siteName: string;
  hotline: string;
  contactEmail: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  bankQrUrl: string | null;
  shippingFee: number;
  freeShippingThreshold: number;
  promoNavText: string;
  promoNavHref: string | null;
};

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  effectivePrice: number;
  stock: number;
  imageUrl: string | null;
  imageAlt: string;
  brandName: string | null;
};

export type ProductOptionGroup = {
  name: string;
  values: { id: string; name: string; imagePath: string | null }[];
};

export type ProductVariant = {
  id: string;
  valueIds: string[];
  stock: number;
  isActive: boolean;
  imagePath: string | null;
};

export type ProductDetail = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  salePrice: number | null;
  effectivePrice: number;
  stock: number;
  specs: Record<string, string>;
  isFeatured: boolean;
  category: { name: string; slug: string };
  brand: { name: string; slug: string } | null;
  images: { id: string; url: string; alt: string; sortOrder: number; storagePath: string }[];
  optionGroups: ProductOptionGroup[];
  variants: ProductVariant[];
  createdAt: string;
};

export type ShopParams = {
  q: string;
  category: string | null;
  brand: string | null;
  min: number | null;
  max: number | null;
  sort: "newest" | "price_asc" | "price_desc" | "featured";
  page: number;
};

export type CartLine = {
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
  slug: string;
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  // Snapshot tham khảo tại lần xem/thêm sản phẩm gần nhất — không đồng bộ server (D-030).
  stock?: number;
  isActive?: boolean;
};

export type CheckoutLine = {
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
  name: string;
  slug: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  stock: number;
  status: "ok" | "out_of_stock" | "insufficient_stock" | "inactive" | "not_found";
  available: number;
};

export type CheckoutSummary = {
  lines: CheckoutLine[];
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  discountAmount: number;
  comboDiscountAmount: number;
  comboGroupName: string | null;
  voucher: { code: string; discountPercent: number } | null;
  total: number;
  hasInvalidLines: boolean;
};

export type OrderItemSnapshot = {
  id: string;
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
  productName: string;
  productPrice: number;
  quantity: number;
  lineTotal: number;
};

export type OrderSummary = {
  id: string;
  orderCode: string;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  total: number;
  itemCount: number;
  createdAt: string;
};

export type OrderDetail = {
  id: string;
  orderCode: string;
  userId: string | null;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  customerName: string;
  phone: string;
  email: string | null;
  shippingAddress: string;
  note: string | null;
  subtotal: number;
  discountAmount: number;
  comboDiscountAmount: number;
  comboGroupName: string | null;
  voucherCode: string | null;
  voucherDiscountPercent: number | null;
  shippingFee: number;
  total: number;
  items: OrderItemSnapshot[];
  createdAt: string;
  updatedAt: string;
};

export type PublicOrder = Omit<
  OrderDetail,
  "id" | "userId" | "note" | "updatedAt" | "phone" | "email"
> & {
  phoneMasked: string;
  emailMasked: string | null;
};

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  primaryImageUrl: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  categoryId: string;
  categoryName: string;
  isActive: boolean;
  isFeatured: boolean;
  updatedAt: string;
};

export type AdminOrderRow = {
  id: string;
  orderCode: string;
  createdAt: string;
  customerName: string;
  phone: string;
  total: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
};

export type ProductAdminForm = {
  id: string;
  updatedAt: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string;
  brandId: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  specs: Record<string, string>;
  isFeatured: boolean;
  isActive: boolean;
  optionGroups: ProductOptionGroup[];
  variants: ProductVariant[];
  images: {
    id: string;
    storagePath: string;
    url: string;
    alt: string;
    sortOrder: number;
  }[];
};

export type AdminCategoryItem = CategoryItem & { productCount: number };
export type AdminBrandItem = BrandItem & { productCount: number };

export type DashboardStats = {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  shippingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  revenue: number;
  totalProducts: number;
  activeProducts: number;
};

export type BannerItem = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  href: string | null;
  sortOrder: number;
};

export type AdminEditorialPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string;
  coverPath: string | null;
  coverUrl: string | null;
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string;
};

export type FeaturedGroupCard = {
  id: string;
  name: string;
  description: string | null;
  products: ProductCard[];
};

export type EditorialCard = {
  slug: string;
  title: string;
  excerpt: string | null;
  coverUrl: string | null;
  publishedAt: string;
};

export type EditorialPost = EditorialCard & { body: string };

export type VoucherAdminRow = {
  id: string;
  code: string;
  discountPercent: number;
  minSubtotal: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usageCount: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  redemptionCount: number;
  updatedAt: string;
};
