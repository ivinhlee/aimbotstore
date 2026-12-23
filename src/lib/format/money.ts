const vndFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
});

export function formatVND(amount: number): string {
  return `${vndFormatter.format(amount)} ₫`;
}
