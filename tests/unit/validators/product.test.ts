import { describe, expect, it } from "vitest";
import {
  adminProductFiltersSchema,
  productInputSchema,
  productImageInputSchema,
  specsSchema,
} from "@/lib/validators/product";

const uuid = "550e8400-e29b-41d4-a716-446655440000";
const product = {
  name: "Mouse Gaming",
  slug: "mouse-gaming",
  description: "",
  categoryId: uuid,
  brandId: null,
  price: 1_000_000,
  salePrice: null,
  stock: 5,
  specs: { Sensor: "PAW3395" },
  isFeatured: false,
  isActive: true,
  images: [],
};

describe("productInputSchema", () => {
  it("normalizes blank descriptions and accepts a valid product", () => {
    expect(productInputSchema.parse(product)).toMatchObject({ description: null, price: 1_000_000 });
  });

  it.each([0, -1, 1_000_000])("rejects sale price %s against a price of 1,000,000", (salePrice) => {
    expect(productInputSchema.safeParse({ ...product, salePrice }).success).toBe(false);
  });

  it("accepts a sale price lower than price and enforces numeric bounds", () => {
    expect(productInputSchema.safeParse({ ...product, salePrice: 999_999 }).success).toBe(true);
    expect(productInputSchema.safeParse({ ...product, price: 1_000_000_000 }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...product, stock: 100_000 }).success).toBe(false);
  });

  it("validates variant combinations and requires their images to belong to the gallery", () => {
    const switchId = "550e8400-e29b-41d4-a716-446655440001";
    const variantId = "550e8400-e29b-41d4-a716-446655440002";
    const imagePath = "products/black.webp";
    const variant = { id: variantId, valueIds: [uuid, switchId], stock: 3, isActive: true, imagePath };
    const configurableProduct = {
      ...product,
      images: [{ storagePath: imagePath, sortOrder: 0 }],
      optionGroups: [
        { name: "Màu", values: [{ id: uuid, name: "Đen", imagePath }] },
        { name: "Switch", values: [{ id: switchId, name: "Red", imagePath: null }] },
      ],
      variants: [variant],
    };
    expect(productInputSchema.safeParse(configurableProduct).success).toBe(true);
    expect(productInputSchema.safeParse({ ...configurableProduct, images: [] }).success).toBe(false);
    expect(productInputSchema.safeParse({
      ...configurableProduct,
      variants: [{ ...variant, valueIds: [switchId, uuid] }],
    }).success).toBe(false);
    expect(productInputSchema.safeParse({
      ...configurableProduct,
      variants: [variant, { ...variant, id: switchId }],
    }).success).toBe(false);
  });
});

describe("specsSchema", () => {
  it("trims keys and values and allows empty values", () => {
    expect(specsSchema.parse({ " Sensor ": " PAW3395 ", Switch: "" })).toEqual({
      Sensor: "PAW3395",
      Switch: "",
    });
  });

  it("enforces 1-30 rows, unique normalized keys and the value limit", () => {
    expect(specsSchema.safeParse({}).success).toBe(false);
    expect(specsSchema.safeParse({ A: "1", " A ": "2" }).success).toBe(false);
    expect(specsSchema.safeParse({ Spec: "x".repeat(301) }).success).toBe(false);
    expect(specsSchema.safeParse(Object.fromEntries(Array.from({ length: 31 }, (_, i) => [`K${i}`, ""]))).success).toBe(false);
  });
});

describe("productImageInputSchema and images list", () => {
  it("requires a products storage path and applies defaults", () => {
    expect(productImageInputSchema.parse({ storagePath: "products/image.webp", sortOrder: 0 })).toEqual({
      storagePath: "products/image.webp",
      alt: "",
      sortOrder: 0,
    });
    expect(productImageInputSchema.safeParse({ storagePath: "brands/image.webp", sortOrder: 0 }).success).toBe(false);
  });

  it("rejects more than eight images", () => {
    const images = Array.from({ length: 9 }, (_, i) => ({
      storagePath: `products/${i}.webp`,
      sortOrder: i,
    }));
    expect(productInputSchema.safeParse({ ...product, images }).success).toBe(false);
  });
});

describe("adminProductFiltersSchema", () => {
  it("defaults missing filters", () => {
    expect(adminProductFiltersSchema.parse({})).toEqual({ status: "all", page: 1 });
  });

  it("trims and caps q, and falls back on invalid status and page", () => {
    expect(
      adminProductFiltersSchema.parse({ q: ` ${"x".repeat(110)} `, status: "unknown", page: "0" }),
    ).toEqual({ q: "x".repeat(100), status: "all", page: 1 });
  });
});
