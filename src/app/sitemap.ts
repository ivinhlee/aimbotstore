import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getSiteUrl } from "@/lib/utils";
import { getShopProducts } from "@/server/queries/public";
import type { ShopParams } from "@/types/domain";

const CATALOG_PARAMS: Omit<ShopParams, "page"> = {
  q: "",
  category: null,
  brand: null,
  min: null,
  max: null,
  sort: "newest",
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const siteUrl = getSiteUrl();
  const firstPage = await getShopProducts({ ...CATALOG_PARAMS, page: 1 });
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, (_, index) =>
      getShopProducts({ ...CATALOG_PARAMS, page: index + 2 }),
    ),
  );

  const productSlugs = new Set<string>();
  for (const page of [firstPage, ...remainingPages]) {
    for (const product of page.items) {
      productSlugs.add(product.slug);
    }
  }

  return [
    {
      url: `${siteUrl}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/shop`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...Array.from(productSlugs, (slug) => ({
      url: `${siteUrl}/product/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
