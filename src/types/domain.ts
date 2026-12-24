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
  images: { id: string; url: string; alt: string; sortOrder: number }[];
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
  total: number;
  hasInvalidLines: boolean;
};

export type OrderItemSnapshot = {
  id: string;
  productId: string;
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
