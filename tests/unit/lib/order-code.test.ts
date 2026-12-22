import { describe, expect, it } from "vitest";
import {
  buildOrderCode,
  generateOrderSuffix,
  ORDER_CODE_ALPHABET,
  ORDER_CODE_REGEX,
} from "@/server/lib/order-code";

describe("order code helpers", () => {
  it("builds an order code matching the official format", () => {
    expect(buildOrderCode(new Date("2026-03-04T12:00:00.000Z"), "234A")).toBe("AB-20260304-234A");
    expect(buildOrderCode(new Date("2026-12-21T17:00:00.000Z"), "234A")).toBe("AB-20261222-234A");
    expect(ORDER_CODE_REGEX.test(buildOrderCode(new Date("2026-03-04T12:00:00.000Z"), "234A"))).toBe(true);
  });

  it("uses the unambiguous alphabet and generates four valid suffix characters", () => {
    expect(ORDER_CODE_ALPHABET).toBe("23456789ABCDEFGHJKLMNPQRSTUVWXYZ");
    expect(ORDER_CODE_ALPHABET).not.toMatch(/[0O1I]/);

    const suffix = generateOrderSuffix();
    expect(suffix).toHaveLength(4);
    expect([...suffix].every((character) => ORDER_CODE_ALPHABET.includes(character))).toBe(true);
  });

  it("rejects malformed dates and suffixes", () => {
    expect(() => buildOrderCode(new Date(Number.NaN), "234A")).toThrow(RangeError);
    expect(() => buildOrderCode(new Date("2026-01-01T00:00:00.000Z"), "0O1I")).toThrow(RangeError);
    expect(() => buildOrderCode(new Date("2026-01-01T00:00:00.000Z"), "ABC")).toThrow(RangeError);
  });
});
