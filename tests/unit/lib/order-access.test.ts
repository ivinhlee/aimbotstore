import { afterEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";

vi.mock("server-only", () => ({}));

import {
  ORDER_ACCESS_COOKIE,
  signOrderAccessToken,
  verifyOrderAccessToken,
} from "@/server/lib/order-access";

const ORDER_CODE = "AB-20261222-234A";
const FIXED_NOW = new Date("2026-12-22T10:00:00.000Z");
const originalSecret = process.env.ORDER_ACCESS_SECRET;

afterEach(() => {
  if (originalSecret === undefined) {
    delete process.env.ORDER_ACCESS_SECRET;
  } else {
    process.env.ORDER_ACCESS_SECRET = originalSecret;
  }
  vi.restoreAllMocks();
});

describe("order access token", () => {
  it("signs a 24-hour token in the documented format and verifies it", () => {
    const secret = "unit-test-order-access-secret";
    process.env.ORDER_ACCESS_SECRET = secret;

    const token = signOrderAccessToken(ORDER_CODE, FIXED_NOW);
    const parts = token.split(".");

    expect(ORDER_ACCESS_COOKIE).toBe("ab_order_access");
    expect(parts).toHaveLength(3);
    expect(parts[0]).toBe(ORDER_CODE);
    expect(parts[1]).toBe(String(Math.floor(FIXED_NOW.getTime() / 1_000) + 86_400));
    expect(parts[2]).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(parts[2]).not.toContain("=");
    expect(verifyOrderAccessToken(token, ORDER_CODE, FIXED_NOW)).toBe(true);

    const expectedSignature = createHmac("sha256", secret)
      .update(`${parts[0]}.${parts[1]}`)
      .digest("base64url");
    expect(parts[2]).toBe(expectedSignature);
  });

  it("rejects a token for a different order code", () => {
    process.env.ORDER_ACCESS_SECRET = "unit-test-order-access-secret";
    const token = signOrderAccessToken(ORDER_CODE, FIXED_NOW);

    expect(verifyOrderAccessToken(token, "AB-20261222-234B", FIXED_NOW)).toBe(false);
  });

  it("rejects expired tokens, including the exact expiry second", () => {
    process.env.ORDER_ACCESS_SECRET = "unit-test-order-access-secret";
    const token = signOrderAccessToken(ORDER_CODE, FIXED_NOW);
    const expiry = Number(token.split(".")[1]);

    expect(verifyOrderAccessToken(token, ORDER_CODE, new Date(expiry * 1_000 - 1))).toBe(true);
    expect(verifyOrderAccessToken(token, ORDER_CODE, new Date(expiry * 1_000))).toBe(false);
  });

  it("rejects tampered, malformed, and mismatched-length signatures without throwing", () => {
    process.env.ORDER_ACCESS_SECRET = "unit-test-order-access-secret";
    const token = signOrderAccessToken(ORDER_CODE, FIXED_NOW);
    const [code, expiry, signature] = token.split(".");

    expect(verifyOrderAccessToken(`${code}.${expiry}.${signature}x`, ORDER_CODE, FIXED_NOW)).toBe(false);
    expect(verifyOrderAccessToken(`${code}.${Number(expiry) + 1}.${signature}`, ORDER_CODE, FIXED_NOW)).toBe(false);
    expect(verifyOrderAccessToken(`${code}.${expiry}.short`, ORDER_CODE, FIXED_NOW)).toBe(false);
    expect(verifyOrderAccessToken(`${code}.${expiry}.${signature}.extra`, ORDER_CODE, FIXED_NOW)).toBe(false);
    expect(verifyOrderAccessToken(`${code}.not-a-time.${signature}`, ORDER_CODE, FIXED_NOW)).toBe(false);
  });

  it("throws a clear configuration error when the secret is missing", () => {
    delete process.env.ORDER_ACCESS_SECRET;

    expect(() => signOrderAccessToken(ORDER_CODE, FIXED_NOW)).toThrow(/ORDER_ACCESS_SECRET/);
    expect(() => verifyOrderAccessToken(`${ORDER_CODE}.1.invalid`, ORDER_CODE, FIXED_NOW)).toThrow(
      /ORDER_ACCESS_SECRET/,
    );
  });
});
