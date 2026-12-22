import { describe, expect, it } from "vitest";
import {
  emailSchema,
  fullNameSchema,
  isSafeInternalPath,
  normalizePhone,
  orderCodeSchema,
  pageSchema,
  phoneSchema,
  safeRedirectPath,
  slugSchema,
  slugify,
  updateProfileSchema,
  uuidSchema,
} from "@/lib/validators/common";

describe("normalizePhone", () => {
  it("removes formatting and normalizes +84", () => {
    expect(normalizePhone("  +84 (903) 123-456 ")).toBe("0903123456");
    expect(normalizePhone("0903.123.456")).toBe("0903123456");
  });

  it("validates Vietnamese mobile prefixes and length", () => {
    expect(phoneSchema.safeParse("0903123456").success).toBe(true);
    expect(phoneSchema.safeParse("0203123456").success).toBe(false);
    expect(phoneSchema.safeParse("090312345").success).toBe(false);
  });
});

describe("common schemas", () => {
  it("accepts and trims Vietnamese full names but rejects numbers and controls", () => {
    expect(fullNameSchema.parse("  Đặng Thị Ẩn  ")).toBe("Đặng Thị Ẩn");
    expect(fullNameSchema.safeParse("Nguyễn A1").success).toBe(false);
    expect(fullNameSchema.safeParse("Nguyễn\nAn").success).toBe(false);
  });

  it("normalizes email casing and whitespace", () => {
    expect(emailSchema.parse("  USER@Example.COM ")).toBe("user@example.com");
  });

  it("validates slugs and suggests Vietnamese slugs", () => {
    expect(slugSchema.safeParse("ban-phim-co").success).toBe(true);
    expect(slugSchema.safeParse("Ban Phim").success).toBe(false);
    expect(slugify("Bàn Phím Cơ Đặng")).toBe("ban-phim-co-dang");
  });

  it("normalizes order codes and validates UUIDs and pages", () => {
    expect(orderCodeSchema.parse(" ab-20261222-7k9q ")).toBe("AB-20261222-7K9Q");
    expect(orderCodeSchema.safeParse("AB-20261222-0O1I").success).toBe(false);
    expect(uuidSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success).toBe(true);
    expect(pageSchema.parse(undefined)).toBe(1);
    expect(pageSchema.safeParse(0).success).toBe(false);
  });

  it("normalizes an empty optional profile phone to null", () => {
    expect(
      updateProfileSchema.parse({ fullName: "An Nguyen", phone: "  " }),
    ).toEqual({ fullName: "An Nguyen", phone: null });
    expect(updateProfileSchema.parse({ fullName: "An Nguyen" }).phone).toBeUndefined();
  });
});

describe("safe internal redirect paths", () => {
  it.each([
    ["/account", true],
    ["/account/orders?page=2", true],
    ["//evil.com", false],
    ["/\\evil.com", false],
    ["https://evil.com", false],
    ["/foo\\bar", false],
    ["/%5Cevil.com", false],
    ["/foo\nbar", false],
  ] as const)("isSafeInternalPath(%j) returns %s", (path, expected) => {
    expect(isSafeInternalPath(path)).toBe(expected);
  });

  it("uses the fallback for empty and non-string values", () => {
    expect(safeRedirectPath("", "/shop")).toBe("/shop");
    expect(safeRedirectPath(undefined, "/shop")).toBe("/shop");
    expect(safeRedirectPath(["/admin"], "/shop")).toBe("/shop");
  });

  it("preserves a safe path and defaults to account", () => {
    expect(safeRedirectPath("/shop?q=mouse")).toBe("/shop?q=mouse");
    expect(safeRedirectPath("//evil.com")).toBe("/account");
  });
});
