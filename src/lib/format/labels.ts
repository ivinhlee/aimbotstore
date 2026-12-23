import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/types/domain";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link";

export const ORDER_STATUS_LABELS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
} satisfies Record<OrderStatus, string>;

export const PAYMENT_STATUS_LABELS = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  failed: "Thất bại",
} satisfies Record<PaymentStatus, string>;

export const PAYMENT_METHOD_LABELS = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank_transfer: "Chuyển khoản ngân hàng",
  mock_online: "Thanh toán online (mô phỏng)",
} satisfies Record<PaymentMethod, string>;

export const ORDER_STATUS_BADGE_VARIANT = {
  pending: "secondary",
  confirmed: "default",
  shipping: "outline",
  delivered: "default",
  cancelled: "destructive",
} satisfies Record<OrderStatus, BadgeVariant>;
