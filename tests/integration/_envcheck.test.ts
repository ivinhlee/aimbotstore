import { afterEach, describe, expect, it } from "vitest";
import { assertTestProjectSafe, getProjectRef, readTestEnv } from "./helpers";

const originalEnv = { ...process.env };

afterEach(() => {
  for (const key of [
    "SUPABASE_TEST_URL",
    "SUPABASE_TEST_SERVICE_ROLE_KEY",
    "SUPABASE_TEST_ANON_KEY",
    "SUPABASE_TEST_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_SUPABASE_URL",
  ]) {
    const value = originalEnv[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe("integration test env guard", () => {
  it("returns null when test env vars are missing or blank", () => {
    delete process.env.SUPABASE_TEST_URL;
    delete process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;
    expect(readTestEnv()).toBeNull();

    process.env.SUPABASE_TEST_URL = "   ";
    process.env.SUPABASE_TEST_SERVICE_ROLE_KEY = "placeholder";
    expect(readTestEnv()).toBeNull();
  });

  it("extracts the project ref from a Supabase URL", () => {
    expect(getProjectRef("https://abcdefghijklmnopqrst.supabase.co")).toBe("abcdefghijklmnopqrst");
    expect(getProjectRef("not-a-url")).toBe("");
  });

  it("refuses to run against the hosted production project ref", () => {
    const hostedEnv = {
      url: "https://zsafhyhuqikbmozsvvhz.supabase.co",
      serviceKey: "placeholder",
      anonKey: null,
      hostedRef: null,
    };
    expect(() => assertTestProjectSafe(hostedEnv)).toThrow(/Refusing/);

    const sameAsHostedEnv = {
      url: "https://zsafhyhuqikbmozsvvhz.supabase.co",
      serviceKey: "placeholder",
      anonKey: null,
      hostedRef: "zsafhyhuqikbmozsvvhz",
    };
    expect(() => assertTestProjectSafe(sameAsHostedEnv)).toThrow(/Refusing/);
  });

  it("accepts a distinct test project ref and rejects invalid URLs", () => {
    const testEnv = {
      url: "https://testprojectref123456.supabase.co",
      serviceKey: "placeholder",
      anonKey: null,
      hostedRef: "zsafhyhuqikbmozsvvhz",
    };
    expect(() => assertTestProjectSafe(testEnv)).not.toThrow();
    expect(() => assertTestProjectSafe({ ...testEnv, url: "not-a-url" })).toThrow(/valid Supabase/);
  });
});
