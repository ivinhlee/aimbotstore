import { describe, expect, it } from "vitest";
import {
  bannerInputSchema,
  editorialPostInputSchema,
  featuredGroupInputSchema,
} from "@/lib/validators/content";

const uuid = "550e8400-e29b-41d4-a716-446655440000";

const banner = {
  title: "Sale cuối năm",
  subtitle: "",
  imagePath: "banners/abc-123.png",
  href: "",
  sortOrder: 0,
  isActive: true,
  startsAt: "",
  endsAt: "",
};

describe("bannerInputSchema", () => {
  it("accepts internal path and external https href", () => {
    expect(bannerInputSchema.safeParse({ ...banner, href: "/shop" }).success).toBe(true);
    expect(
      bannerInputSchema.safeParse({ ...banner, href: "https://example.com/x" }).success,
    ).toBe(true);
  });

  it("defaults omitted schedule boundaries to null", () => {
    const parsed = bannerInputSchema.safeParse({
      title: "Sale cuối năm",
      imagePath: "banners/abc-123.png",
      isActive: true,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.startsAt).toBeNull();
      expect(parsed.data.endsAt).toBeNull();
    }
  });

  it("rejects javascript: href, bad image path, endsAt <= startsAt", () => {
    expect(bannerInputSchema.safeParse({ ...banner, href: "javascript:alert(1)" }).success).toBe(
      false,
    );
    expect(
      bannerInputSchema.safeParse({ ...banner, imagePath: "products/abc.png" }).success,
    ).toBe(false);
    expect(
      bannerInputSchema.safeParse({
        ...banner,
        startsAt: "2026-01-02T00:00:00Z",
        endsAt: "2026-01-01T00:00:00Z",
      }).success,
    ).toBe(false);
  });
});

describe("featuredGroupInputSchema", () => {
  const group = {
    name: "Bàn phím hot",
    description: "",
    sortOrder: 0,
    isActive: true,
    products: [{ productId: uuid, sortOrder: 0 }],
  };

  it("accepts up to 12 products", () => {
    const twelve = Array.from({ length: 12 }, (_, index) => ({
      productId: `550e8400-e29b-41d4-a716-${String(index).padStart(12, "0")}`,
      sortOrder: index,
    }));
    expect(featuredGroupInputSchema.safeParse({ ...group, products: twelve }).success).toBe(true);
  });

  it("rejects more than 12 products and duplicate productIds", () => {
    const thirteen = Array.from({ length: 13 }, (_, index) => ({
      productId: `550e8400-e29b-41d4-a716-${String(index).padStart(12, "0")}`,
      sortOrder: index,
    }));
    expect(featuredGroupInputSchema.safeParse({ ...group, products: thirteen }).success).toBe(
      false,
    );
    expect(
      featuredGroupInputSchema.safeParse({
        ...group,
        products: [
          { productId: uuid, sortOrder: 0 },
          { productId: uuid, sortOrder: 1 },
        ],
      }).success,
    ).toBe(false);
  });
});

describe("editorialPostInputSchema", () => {
  const post = {
    slug: "huong-dan-mua-chuot",
    title: "Hướng dẫn chọn chuột",
    excerpt: "",
    body: "**Markdown** bình thường.",
    coverPath: "",
    status: "published",
    publishedAt: "2026-01-01T00:00:00Z",
  };

  it("accepts plain markdown and valid slug", () => {
    expect(editorialPostInputSchema.safeParse(post).success).toBe(true);
  });

  it("defaults an omitted publishedAt to null", () => {
    const { publishedAt, ...withoutPublishedAt } = post;
    expect(publishedAt).toBe("2026-01-01T00:00:00Z");
    const parsed = editorialPostInputSchema.safeParse(withoutPublishedAt);

    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.publishedAt).toBeNull();
  });

  it("rejects raw HTML and invalid slug", () => {
    expect(
      editorialPostInputSchema.safeParse({ ...post, body: "<script>alert(1)</script>" }).success,
    ).toBe(false);
    expect(editorialPostInputSchema.safeParse({ ...post, slug: "Invalid Slug!" }).success).toBe(
      false,
    );
  });
});
