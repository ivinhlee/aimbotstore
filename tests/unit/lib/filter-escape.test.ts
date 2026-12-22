import { describe, expect, it } from "vitest";
import {
  escapeIlike,
  escapePostgrestOrValue,
  sanitizeSearchQuery,
} from "@/server/lib/filter-escape";

describe("filter escaping helpers", () => {
  it("escapes ILIKE escape and wildcard characters", () => {
    expect(escapeIlike(String.raw`50%_off\sale`)).toBe(String.raw`50\%\_off\\sale`);
  });

  it("removes PostgREST OR grammar punctuation and quotes", () => {
    expect(escapePostgrestOrValue('abc,def(foo)"bar\'baz')).toBe("abcdeffoobarbaz");
  });

  it("trims, limits to 100 characters, and applies both escaping steps", () => {
    expect(sanitizeSearchQuery(`  ${"x".repeat(99)}%_  `)).toBe(`${"x".repeat(99)}\\%`);
    expect(sanitizeSearchQuery("   ")).toBe("");
    expect(sanitizeSearchQuery(` ${"a".repeat(105)} `)).toBe("a".repeat(100));
  });
});
