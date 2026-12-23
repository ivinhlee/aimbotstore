const DATE_TIME_ZONE = "Asia/Ho_Chi_Minh";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: DATE_TIME_ZONE,
});

const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: DATE_TIME_ZONE,
});

function toValidDate(value: Date | string): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: Date | string): string {
  const date = toValidDate(value);
  return date ? dateFormatter.format(date) : "—";
}

export function formatDateTime(value: Date | string): string {
  const date = toValidDate(value);
  return date ? dateTimeFormatter.format(date) : "—";
}
