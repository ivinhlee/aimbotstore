import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/shop/add-to-cart-form";
import { Price } from "@/components/shop/price";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductSpecsTable } from "@/components/shop/product-specs-table";
import { RelatedProducts } from "@/components/shop/related-products";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { formatVND } from "@/lib/format/money";
import { cn } from "@/lib/utils";
import { slugSchema } from "@/lib/validators/common";
import {
  getCategories,
  getProductBySlug,
  getRelatedProducts,
} from "@/server/queries/public";
import type { ProductDetail } from "@/types/domain";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

const RELATED_PRODUCTS_LIMIT = 4;
const META_DESCRIPTION_MAX_LENGTH = 160;

function parseProductSlug(value: string): string | null {
  const parsed = slugSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

function buildProductDescription(product: ProductDetail): string {
  const normalized = product.description?.replace(/\s+/g, " ").trim() ?? "";
  if (normalized.length > 0) {
    return truncateText(normalized, META_DESCRIPTION_MAX_LENGTH);
  }

  const brandPart = product.brand ? ` (${product.brand.name})` : "";
  return truncateText(
    `${product.name}${brandPart} thuộc danh mục ${product.category.name}, giá ${formatVND(product.effectivePrice)} tại aimbot — gaming gear tuyển chọn cho từng chuyển động chính xác.`,
    META_DESCRIPTION_MAX_LENGTH,
  );
}

function getDiscountPercent(
  price: number,
  salePrice: number | null,
): number | null {
  if (salePrice === null || price <= 0 || salePrice <= 0 || salePrice >= price) {
    return null;
  }

  const percent = Math.round((1 - salePrice / price) * 100);
  return percent > 0 ? percent : null;
}

const MISSING_PRODUCT_METADATA: Metadata = {
  title: "Không tìm thấy sản phẩm",
  robots: { index: false, follow: false },
};

export async function generateMetadata(
  { params }: ProductPageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  const safeSlug = parseProductSlug(slug);
  if (!safeSlug) return MISSING_PRODUCT_METADATA;

  const product = await getProductBySlug(safeSlug);
  if (!product) return MISSING_PRODUCT_METADATA;

  const description = buildProductDescription(product);
  const canonical = `/product/${product.slug}`;
  const primaryImage = product.images[0];
  // Trang sản phẩm ghi đè toàn bộ `openGraph` của segment cha, nên khi sản phẩm
  // chưa có ảnh cần giữ lại ảnh OG file-based (`(shop)/opengraph-image.tsx`).
  const inheritedImages = primaryImage
    ? []
    : ((await parent).openGraph?.images ?? []);

  return {
    title: product.name,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: "aimbot",
      url: canonical,
      title: `${product.name} | aimbot`,
      description,
      ...(primaryImage
        ? {
            images: [
              {
                url: primaryImage.url,
                alt: primaryImage.alt.trim() || product.name,
              },
            ],
          }
        : inheritedImages.length > 0
          ? { images: inheritedImages }
          : {}),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const safeSlug = parseProductSlug(slug);
  if (!safeSlug) notFound();

  const [product, categories] = await Promise.all([
    getProductBySlug(safeSlug),
    getCategories(),
  ]);
  if (!product) notFound();

  const categoryId = categories.find(
    (category) => category.slug === product.category.slug,
  )?.id;
  const relatedProducts = categoryId
    ? (
        await getRelatedProducts(
          categoryId,
          product.id,
          RELATED_PRODUCTS_LIMIT,
        )
      ).slice(0, RELATED_PRODUCTS_LIMIT)
    : [];

  const isOutOfStock = product.stock <= 0;
  const description = product.description?.trim() ?? "";
  const hasDescription = description.length > 0;
  const hasSpecs = Object.entries(product.specs).some(
    ([key]) => key.trim().length > 0,
  );
  const primaryImageUrl = product.images[0]?.url ?? null;
  const discountPercent = getDiscountPercent(product.price, product.salePrice);
  const categoryHref = `/shop?category=${product.category.slug}`;
  const brandHref = product.brand
    ? `/shop?brand=${product.brand.slug}`
    : null;

  return (
    <article className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
      <Breadcrumb aria-label="Đường dẫn trang">
        <BreadcrumbList className="gap-1.5 text-xs tracking-[0.02em] sm:text-[0.8rem]">
          <BreadcrumbItem>
            <BreadcrumbLink
              render={<Link href="/" />}
              className="inline-flex min-h-9 items-center underline-offset-4 hover:underline"
            >
              Trang chủ
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              render={<Link href="/shop" />}
              className="inline-flex min-h-9 items-center underline-offset-4 hover:underline"
            >
              Cửa hàng
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbLink
              render={<Link href={categoryHref} />}
              className="inline-flex min-h-9 items-center underline-offset-4 hover:underline"
            >
              {product.category.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0 max-w-full">
            <BreadcrumbPage className="inline-block max-w-full break-words">
              {product.name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-12 xl:gap-16">
        <div className="min-w-0 lg:col-span-7">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.65rem] tracking-[0.2em] sm:text-xs">
            {product.brand && brandHref ? (
              <Link
                href={brandHref}
                className="inline-flex min-h-9 items-center text-muted-foreground uppercase underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {product.brand.name}
              </Link>
            ) : null}
            <Link
              href={categoryHref}
              className="inline-flex min-h-9 items-center text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {product.category.name}
            </Link>
            {product.isFeatured ? (
              <span className="inline-flex min-h-6 items-center border border-champagne/70 px-2 font-mono text-[0.6rem] tracking-[0.16em] text-primary uppercase">
                Nổi bật
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,4rem)] leading-[0.98] font-medium tracking-[-0.03em] break-words text-foreground">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Price
              price={product.price}
              salePrice={product.salePrice}
              size="lg"
            />
            {discountPercent !== null ? (
              <span className="inline-flex min-h-7 items-center border border-champagne bg-champagne px-2.5 font-mono text-[0.65rem] font-medium tracking-[0.06em] text-obsidian">
                Giảm {discountPercent}%
              </span>
            ) : null}
          </div>

          <p className="mt-4 flex items-center gap-2.5 font-mono text-[0.68rem] tracking-[0.16em] uppercase">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                isOutOfStock ? "bg-destructive" : "bg-forest",
              )}
            />
            <span
              className={isOutOfStock ? "text-destructive" : "text-forest"}
            >
              {isOutOfStock ? "Hết hàng" : "Còn hàng"}
            </span>
          </p>

          <div className="mt-7 border-t border-border pt-7">
            <AddToCartForm
              productId={product.id}
              slug={product.slug}
              name={product.name}
              imageUrl={primaryImageUrl}
              unitPrice={product.effectivePrice}
              stock={product.stock}
            />
          </div>
        </div>
      </div>

      {hasDescription || hasSpecs ? (
        <div className="mt-14 grid gap-10 border-t border-border pt-10 sm:mt-20 sm:pt-14 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {hasDescription ? (
            <section
              aria-labelledby="product-description-heading"
              className={cn(
                "min-w-0",
                hasSpecs ? "lg:col-span-7" : "lg:col-span-12",
              )}
            >
              <p className="flex items-center gap-3 font-mono text-[0.65rem] font-medium tracking-[0.22em] text-primary">
                <span
                  aria-hidden="true"
                  className="h-px w-6 shrink-0 bg-champagne"
                />
                MÔ TẢ
              </p>
              <h2
                id="product-description-heading"
                className="mt-3 font-display text-3xl leading-tight font-medium tracking-[-0.02em] text-foreground sm:text-4xl"
              >
                Mô tả sản phẩm
              </h2>
              <div className="mt-5 max-w-2xl text-sm leading-7 break-words whitespace-pre-line text-muted-foreground sm:text-base sm:leading-8">
                {description}
              </div>
            </section>
          ) : null}

          {hasSpecs ? (
            <div
              className={cn(
                "min-w-0",
                hasDescription ? "lg:col-span-5" : "max-w-4xl lg:col-span-12",
              )}
            >
              <ProductSpecsTable specs={product.specs} />
            </div>
          ) : null}
        </div>
      ) : null}

      <RelatedProducts
        products={relatedProducts}
        className="mt-14 border-t border-border pt-10 sm:mt-20 sm:pt-14"
      />
    </article>
  );
}
