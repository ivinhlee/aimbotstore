import { afterEach, describe, expect, it, vi } from "vitest";

const { mockFetch } = vi.hoisted(() => ({ mockFetch: vi.fn() }));

vi.mock("@/lib/supabase/public", async () => {
  const { PostgrestClient } = await import("@supabase/postgrest-js");
  return {
    createPublicClient: () => new PostgrestClient("https://example.test/rest/v1", { fetch: mockFetch }),
  };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

import { getActiveBanners } from "@/server/queries/public";

const now = "2026-12-27T12:00:00.000Z";

afterEach(() => {
  vi.useRealTimers();
  mockFetch.mockReset();
});

describe("getActiveBanners PostgREST filter", () => {
  it("serializes one nested AND/OR expression with active, projection, and sort filters", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    mockFetch.mockResolvedValue(new Response("[]", {
      status: 200,
      headers: { "content-type": "application/json" },
    }));

    await getActiveBanners();

    const requestUrl = new URL(String(mockFetch.mock.calls[0]?.[0]));
    expect(requestUrl.searchParams.getAll("or")).toEqual([
      `(and(or(starts_at.is.null,starts_at.lte.${now}),or(ends_at.is.null,ends_at.gt.${now})))`,
    ]);
    expect(requestUrl.searchParams.get("is_active")).toBe("eq.true");
    expect(requestUrl.searchParams.get("select")).toBe("id,title,subtitle,image_path,href,sort_order");
    expect(requestUrl.searchParams.get("order")).toBe("sort_order.asc,id.asc");
  });
});
