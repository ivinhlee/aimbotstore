import type { OrderDetail, OrderItemSnapshot, OrderStatus, PaymentMethod, PaymentStatus, PublicOrder } from "@/types/domain";

export type OrderView = {
  orderCode: string;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  items: OrderItemSnapshot[];
  subtotal: number;
  discountAmount: number;
  comboDiscountAmount: number;
  comboGroupName: string | null;
  voucherCode: string | null;
  voucherDiscountPercent: number | null;
  shippingFee: number;
  total: number;
  createdAt: string;
  customerName: string;
  shippingAddress: string;
  phoneDisplay: string;
  emailDisplay: string | null;
  note?: string | null;
};

export function toOrderView(order: OrderDetail | PublicOrder): OrderView {
  if ("phone" in order) {
    return {
      orderCode: order.orderCode,
      orderStatus: order.orderStatus,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      items: order.items,
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      comboDiscountAmount: order.comboDiscountAmount,
      comboGroupName: order.comboGroupName,
      voucherCode: order.voucherCode,
      voucherDiscountPercent: order.voucherDiscountPercent,
      shippingFee: order.shippingFee,
      total: order.total,
      createdAt: order.createdAt,
      customerName: order.customerName,
      shippingAddress: order.shippingAddress,
      phoneDisplay: order.phone,
      emailDisplay: order.email,
      note: order.note,
    };
  }

  return {
    orderCode: order.orderCode,
    orderStatus: order.orderStatus,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    items: order.items,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    comboDiscountAmount: order.comboDiscountAmount,
    comboGroupName: order.comboGroupName,
    voucherCode: order.voucherCode,
    voucherDiscountPercent: order.voucherDiscountPercent,
    shippingFee: order.shippingFee,
    total: order.total,
    createdAt: order.createdAt,
    customerName: order.customerName,
    shippingAddress: order.shippingAddress,
    phoneDisplay: order.phoneMasked,
    emailDisplay: order.emailMasked,
  };
}
