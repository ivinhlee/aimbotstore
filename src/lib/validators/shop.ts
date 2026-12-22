import type { ShopParams } from "@/types/domain";
import { slugSchema } from "@/lib/validators/common";

const SORT_OPTIONS = ["newest", "price_asc", "price_desc", "featured"] as const;

function firstValue(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : value?.[0];
}

function parseNonNegativeInteger(value: string | undefined): number | null {
  if (value === undefined || !/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function parsePositiveInteger(value: string | undefined): number {
  const parsed = parseNonNegativeInteger(value);
  return parsed !== null && parsed >= 1 ? parsed : 1;
}

function parseSlug(value: string | undefined): string | null {
  if (value === undefined) return null;
  const result = slugSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function parseShopParams(
  raw: Record<string, string | string[] | undefined>,
): ShopParams {
  const rawQuery = firstValue(raw.q)?.trim() ?? "";
  const min = parseNonNegativeInteger(firstValue(raw.min));
  const max = parseNonNegativeInteger(firstValue(raw.max));
  const validPriceRange = !(min !== null && max !== null && min > max) &&
    (firstValue(raw.min) === undefined || min !== null) &&
    (firstValue(raw.max) === undefined || max !== null);
  const rawSort = firstValue(raw.sort);

  return {
    q: rawQuery.slice(0, 100),
    category: parseSlug(firstValue(raw.category)),
    brand: parseSlug(firstValue(raw.brand)),
    min: validPriceRange ? min : null,
    max: validPriceRange ? max : null,
    sort: SORT_OPTIONS.includes(rawSort as (typeof SORT_OPTIONS)[number])
      ? (rawSort as ShopParams["sort"])
      : "newest",
    page: parsePositiveInteger(firstValue(raw.page)),
  };
}
