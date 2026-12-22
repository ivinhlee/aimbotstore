export const ORDER_CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const ORDER_CODE_REGEX = /^AB-\d{8}-[2-9A-HJ-NP-Z]{4}$/;
const ORDER_CODE_SUFFIX_REGEX = /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;

export function buildOrderCode(date: Date, suffix: string): string {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("Order code date must be a valid Date.");
  }

  if (!ORDER_CODE_SUFFIX_REGEX.test(suffix)) {
    throw new RangeError("Order code suffix must contain four characters from the order code alphabet.");
  }

  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: "year" | "month" | "day") => dateParts.find((item) => item.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");

  if (!year || !month || !day) {
    throw new RangeError("Could not format the order code date.");
  }

  return `AB-${year}${month}${day}-${suffix}`;
}

export function generateOrderSuffix(): string {
  return Array.from({ length: 4 }, () => {
    const index = Math.floor(Math.random() * ORDER_CODE_ALPHABET.length);
    return ORDER_CODE_ALPHABET.charAt(index);
  }).join("");
}
