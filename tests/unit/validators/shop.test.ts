import { describe, expect, it } from "vitest";
import { parseShopParams } from "@/lib/validators/shop";

describe("parseShopParams", () => {
  it("returns defaults and sanitizes q", () => {
    expect(parseShopParams({})).toEqual({
      q: "",
      category: null,
      brand: null,
      min: null,
      max: null,
      sort: "newest",
      page: 1,
    });
    expect(parseShopParams({ q: ` ${"x".repeat(105)} ` }).q).toBe("x".repeat(100));
  });

  it("keeps valid filters and uses the first occurrence", () => {
    expect(
      parseShopParams({
        category: ["mouse", "keyboard"],
        brand: "atk",
        min: "1000",
        max: "2000",
        sort: "price_desc",
        page: "3",
      }),
    ).toEqual({ q: "", category: "mouse", brand: "atk", min: 1000, max: 2000, sort: "price_desc", page: 3 });
  });

  it("drops malformed slugs and uses defaults for unknown sort/page", () => {
    expect(parseShopParams({ category: "Bad Slug", brand: "x", sort: "random", page: "-2" })).toEqual({
      q: "",
      category: null,
      brand: null,
      min: null,
      max: null,
      sort: "newest",
      page: 1,
    });
  });

  it("drops both price filters if either is invalid or min exceeds max", () => {
    expect(parseShopParams({ min: "200", max: "100" })).toMatchObject({ min: null, max: null });
    expect(parseShopParams({ min: "10.5", max: "20" })).toMatchObject({ min: null, max: null });
    expect(parseShopParams({ min: "10", max: "nope" })).toMatchObject({ min: null, max: null });
  });
});
