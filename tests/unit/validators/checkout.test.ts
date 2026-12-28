import { describe, expect, it } from "vitest";
import {
  cartItemsSchema,
  checkoutSchema,
  lookupOrderSchema,
} from "@/lib/validators/checkout";

const uuid = "550e8400-e29b-41d4-a716-446655440000";
const token = "550e8400-e29b-41d4-a716-446655440001";

const checkout = {
  customerName: "Nguyễn Văn An",
  phone: "+84 903 123 456",
  email: "",
  shippingAddress: "12 Nguyễn Huệ, Quận 1",
  note: "",
  paymentMethod: "cod",
  clientToken: token,
  items: [{ productId: uuid, quantity: 2 }],
};

describe("cartItemsSchema", () => {
  it("accepts one to fifty valid rows", () => {
    expect(cartItemsSchema.safeParse([{ productId: uuid, quantity: 1 }]).success).toBe(true);
    expect(cartItemsSchema.safeParse([]).success).toBe(false);
    expect(
      cartItemsSchema.safeParse(
        Array.from({ length: 51 }, (_, index) => ({
          productId: `550e8400-e29b-41d4-a716-${String(index).padStart(12, "0")}`,
          quantity: 1,
        })),
      ).success,
    ).toBe(false);
  });

  it("combines duplicate product rows and rejects totals over 99", () => {
    expect(
      cartItemsSchema.parse([
        { productId: uuid, quantity: 2 },
        { productId: uuid, quantity: 3 },
      ]),
    ).toEqual([{ productId: uuid, quantity: 5 }]);
    expect(
      cartItemsSchema.safeParse([
        { productId: uuid, quantity: 99 },
        { productId: uuid, quantity: 1 },
      ]).success,
    ).toBe(false);
  });

  it("merges by product and variant with a separate quantity limit for each combination", () => {
    const secondVariantId = "550e8400-e29b-41d4-a716-446655440002";
    const item = { productId: uuid, variantId: token, quantity: 50 };
    const otherVariant = { ...item, variantId: secondVariantId, quantity: 99 };
    expect(cartItemsSchema.parse([
      item,
      otherVariant,
      { ...item, variantId: token.toUpperCase(), quantity: 49 },
    ])).toEqual([{ ...item, quantity: 99 }, otherVariant]);
    expect(cartItemsSchema.safeParse([item, item]).success).toBe(false);
  });
});

describe("checkoutSchema", () => {
  it("normalizes phone and blank optional email/note", () => {
    expect(checkoutSchema.parse(checkout)).toMatchObject({
      phone: "0903123456",
      email: null,
      note: null,
    });
  });

  it("requires contact, address, payment, token and items", () => {
    expect(checkoutSchema.safeParse({ ...checkout, customerName: "A" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...checkout, shippingAddress: "x" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...checkout, paymentMethod: "cash" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...checkout, items: [] }).success).toBe(false);
  });

  it("does not accept client-supplied prices or totals", () => {
    expect(checkoutSchema.safeParse({ ...checkout, total: 1, shippingFee: 0 }).success).toBe(false);
  });

  it("enforces the note length limit", () => {
    expect(checkoutSchema.safeParse({ ...checkout, note: "n".repeat(501) }).success).toBe(false);
  });
});

describe("lookupOrderSchema", () => {
  it("normalizes the order code and phone", () => {
    expect(
      lookupOrderSchema.parse({ orderCode: " ab-20261222-7k9q ", phone: "+84 903 123 456" }),
    ).toEqual({ orderCode: "AB-20261222-7K9Q", phone: "0903123456" });
  });
});
