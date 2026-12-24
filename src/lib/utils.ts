export { cn } from "cn";

const DEFAULT_SITE_URL = "http://localhost:3000";

/**
 * URL gốc của site (không kèm dấu `/` ở cuối), lấy từ `NEXT_PUBLIC_SITE_URL`.
 * Dùng chung cho `metadataBase`, `robots.ts` và `sitemap.ts`.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const url = (configured || DEFAULT_SITE_URL).replace(/\/+$/, "");
  return url || DEFAULT_SITE_URL;
}
