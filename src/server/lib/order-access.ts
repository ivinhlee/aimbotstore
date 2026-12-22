import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { ORDER_CODE_REGEX } from "@/server/lib/order-code";

export const ORDER_ACCESS_COOKIE = "ab_order_access";
const ORDER_ACCESS_TTL_SECONDS = 86_400;

function getSecret(): string {
  const secret = process.env.ORDER_ACCESS_SECRET;

  if (!secret) {
    throw new Error("ORDER_ACCESS_SECRET is not configured.");
  }

  return secret;
}

function toUnixSeconds(now: Date): number {
  const milliseconds = now.getTime();

  if (!Number.isFinite(milliseconds)) {
    throw new RangeError("Order access token time must be a valid Date.");
  }

  return Math.floor(milliseconds / 1_000);
}

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
}

export function signOrderAccessToken(orderCode: string, now: Date = new Date()): string {
  const secret = getSecret();

  if (!ORDER_CODE_REGEX.test(orderCode)) {
    throw new RangeError("Order code is not valid.");
  }

  const expiresAt = toUnixSeconds(now) + ORDER_ACCESS_TTL_SECONDS;
  const payload = `${orderCode}.${expiresAt}`;
  const signature = signPayload(payload, secret);

  return `${payload}.${signature}`;
}

export function verifyOrderAccessToken(
  token: string,
  orderCode: string,
  now: Date = new Date(),
): boolean {
  const secret = getSecret();
  const parts = token.split(".");

  if (parts.length !== 3 || !ORDER_CODE_REGEX.test(orderCode)) {
    return false;
  }

  const [tokenOrderCode, expiresAtText, signature] = parts;

  if (
    tokenOrderCode !== orderCode ||
    !expiresAtText ||
    !/^\d+$/.test(expiresAtText) ||
    !signature ||
    !/^[A-Za-z0-9_-]+$/.test(signature)
  ) {
    return false;
  }

  const expiresAt = Number(expiresAtText);
  const currentTime = toUnixSeconds(now);

  if (!Number.isSafeInteger(expiresAt) || expiresAt <= currentTime) {
    return false;
  }

  const expectedSignature = signPayload(`${tokenOrderCode}.${expiresAtText}`, secret);
  const suppliedBytes = Buffer.from(signature, "utf8");
  const expectedBytes = Buffer.from(expectedSignature, "utf8");

  if (suppliedBytes.byteLength !== expectedBytes.byteLength) {
    return false;
  }

  return timingSafeEqual(suppliedBytes, expectedBytes);
}
