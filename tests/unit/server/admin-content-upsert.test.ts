import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockGetCurrentUser,
  mockFrom,
  mockUpdate,
  mockInsert,
  mockEq,
  mockWriteResult,
  mockRpc,
  mockUpdateTag,
} = vi.hoisted(() => ({
  mockGetCurrentUser: vi.fn(),
  mockFrom: vi.fn(),
  mockUpdate: vi.fn(),
  mockInsert: vi.fn(),
  mockEq: vi.fn(),
  mockWriteResult: vi.fn(),
  mockRpc: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock("@/server/auth", () => ({ getCurrentUser: mockGetCurrentUser }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (table: string) => {
      mockFrom(table);
      return {
        update: (values: unknown) => {
          mockUpdate(values);
          return {
            eq: (column: string, value: unknown) => {
              mockEq(column, value);
              return { select: () => ({ maybeSingle: mockWriteResult }) };
            },
          };
        },
        insert: (values: unknown) => {
          mockInsert(values);
          return { select: () => ({ maybeSingle: mockWriteResult }) };
        },
      };
    },
    rpc: mockRpc,
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));
vi.mock("next/cache", () => ({ updateTag: mockUpdateTag }));

import { upsertBanner, upsertFeaturedGroup } from "@/server/actions/admin-content";

const BANNER_ID = "550e8400-e29b-41d4-a716-446655440000";
const GROUP_ID = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";
const PRODUCT_A = "123e4567-e89b-42d3-a456-426614174000";
const PRODUCT_B = "123e4567-e89b-42d3-a456-426614174001";

const bannerInput = {
  title: "Banner hero",
  subtitle: null,
  imagePath: "banners/hero.png",
  href: "/products",
  sortOrder: 1,
  isActive: true,
  startsAt: null,
  endsAt: null,
};

const bannerValues = {
  title: "Banner hero",
  subtitle: null,
  image_path: "banners/hero.png",
  href: "/products",
  sort_order: 1,
  is_active: true,
  starts_at: null,
  ends_at: null,
};

const groupInput = {
  name: "Nhóm nổi bật",
  description: null,
  sortOrder: 2,
  isActive: true,
  products: [
    { productId: PRODUCT_A, sortOrder: 1 },
    { productId: PRODUCT_B, sortOrder: 0 },
  ],
};

const groupPayload = {
  name: "Nhóm nổi bật",
  description: null,
  sortOrder: 2,
  isActive: true,
  products: [
    { productId: PRODUCT_A, sortOrder: 1 },
    { productId: PRODUCT_B, sortOrder: 0 },
  ],
};

function expectNoWrites() {
  expect(mockFrom).not.toHaveBeenCalled();
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(mockInsert).not.toHaveBeenCalled();
  expect(mockEq).not.toHaveBeenCalled();
  expect(mockWriteResult).not.toHaveBeenCalled();
  expect(mockRpc).not.toHaveBeenCalled();
  expect(mockUpdateTag).not.toHaveBeenCalled();
}

beforeEach(() => {
  mockGetCurrentUser.mockResolvedValue({ role: "admin" });
});

afterEach(() => {
  vi.restoreAllMocks();
  mockGetCurrentUser.mockReset();
  mockFrom.mockReset();
  mockUpdate.mockReset();
  mockInsert.mockReset();
  mockEq.mockReset();
  mockWriteResult.mockReset();
  mockRpc.mockReset();
  mockUpdateTag.mockReset();
});

describe("upsertBanner", () => {
  it("rejects unauthenticated callers without touching the database", async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    const result = await upsertBanner(bannerInput);

    expect(result).toMatchObject({ ok: false, code: "UNAUTHENTICATED" });
    expectNoWrites();
  });

  it("rejects customer callers without touching the database", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "customer" });

    const result = await upsertBanner(bannerInput);

    expect(result).toMatchObject({ ok: false, code: "FORBIDDEN" });
    expectNoWrites();
  });

  it("returns VALIDATION_ERROR with fieldErrors for invalid input", async () => {
    const result = await upsertBanner({
      ...bannerInput,
      title: "",
      imagePath: "wrong/hero.png",
    });

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: {
        title: [expect.any(String)],
        imagePath: [expect.any(String)],
      },
    });
    expectNoWrites();
  });

  it("inserts a banner, revalidates the banners tag, and returns the new id", async () => {
    mockWriteResult.mockResolvedValue({ data: { id: BANNER_ID }, error: null });

    const result = await upsertBanner(bannerInput);

    expect(result).toEqual({ ok: true, data: { id: BANNER_ID } });
    expect(mockFrom).toHaveBeenCalledWith("home_banners");
    expect(mockInsert).toHaveBeenCalledWith(bannerValues);
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateTag).toHaveBeenCalledTimes(1);
    expect(mockUpdateTag).toHaveBeenCalledWith("banners");
  });

  it("updates a banner by id, revalidates the banners tag, and returns its id", async () => {
    mockWriteResult.mockResolvedValue({ data: { id: BANNER_ID }, error: null });

    const result = await upsertBanner({ ...bannerInput, id: BANNER_ID, isActive: false });

    expect(result).toEqual({ ok: true, data: { id: BANNER_ID } });
    expect(mockFrom).toHaveBeenCalledWith("home_banners");
    expect(mockUpdate).toHaveBeenCalledWith({ ...bannerValues, is_active: false });
    expect(mockEq).toHaveBeenCalledWith("id", BANNER_ID);
    expect(mockInsert).not.toHaveBeenCalled();
    expect(mockUpdateTag).toHaveBeenCalledTimes(1);
    expect(mockUpdateTag).toHaveBeenCalledWith("banners");
  });

  it("returns NOT_FOUND when the updated row is missing", async () => {
    mockWriteResult.mockResolvedValue({ data: null, error: null });

    const result = await upsertBanner({ ...bannerInput, id: BANNER_ID });

    expect(result).toMatchObject({ ok: false, code: "NOT_FOUND" });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns INTERNAL and skips revalidation when the write fails", async () => {
    mockWriteResult.mockResolvedValue({ data: null, error: { message: "db down" } });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await upsertBanner(bannerInput);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[admin-content.upsertBanner]"));
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });
});

describe("upsertFeaturedGroup", () => {
  it("rejects unauthenticated callers without calling the RPC", async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toMatchObject({ ok: false, code: "UNAUTHENTICATED" });
    expectNoWrites();
  });

  it("rejects customer callers without calling the RPC", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "customer" });

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toMatchObject({ ok: false, code: "FORBIDDEN" });
    expectNoWrites();
  });

  it("returns VALIDATION_ERROR with fieldErrors for invalid input", async () => {
    const result = await upsertFeaturedGroup({
      ...groupInput,
      name: "A",
      products: [
        { productId: PRODUCT_A, sortOrder: 0 },
        { productId: PRODUCT_A, sortOrder: 1 },
      ],
    });

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: {
        name: [expect.any(String)],
        products: [expect.any(String)],
      },
    });
    expectNoWrites();
  });

  it("returns INTERNAL and skips revalidation when the RPC fails", async () => {
    mockRpc.mockResolvedValue({ data: null, error: { message: "rpc down" } });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining("[admin-content.upsertFeaturedGroup]"),
    );
    expect(mockRpc).toHaveBeenCalledWith("admin_upsert_featured_group", { p_group: groupPayload });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it.each([
    { label: "null data", rpcData: null },
    { label: "ok true without group_id", rpcData: { ok: true } },
    { label: "invalid group_id", rpcData: { ok: true, group_id: "not-a-uuid" } },
    { label: "ok false without code", rpcData: { ok: false } },
  ])("returns INTERNAL when the RPC response is invalid ($label)", async ({ rpcData }) => {
    mockRpc.mockResolvedValue({ data: rpcData, error: null });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining("[admin-content.upsertFeaturedGroup]"),
    );
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("maps NOT_FOUND from the RPC", async () => {
    mockRpc.mockResolvedValue({ data: { ok: false, code: "NOT_FOUND" }, error: null });

    const result = await upsertFeaturedGroup({ ...groupInput, id: GROUP_ID });

    expect(result).toMatchObject({ ok: false, code: "NOT_FOUND" });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("maps PRODUCT_NOT_FOUND to a products field validation error", async () => {
    mockRpc.mockResolvedValue({ data: { ok: false, code: "PRODUCT_NOT_FOUND" }, error: null });

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: { products: [expect.any(String)] },
    });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("maps FORBIDDEN from the RPC", async () => {
    mockRpc.mockResolvedValue({ data: { ok: false, code: "FORBIDDEN" }, error: null });

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toMatchObject({ ok: false, code: "FORBIDDEN" });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it.each([
    { label: "with RPC message", message: "Nhóm không hợp lệ.", expectedError: "Nhóm không hợp lệ." },
    {
      label: "without RPC message",
      message: undefined,
      expectedError: "Dữ liệu nhóm không hợp lệ.",
    },
  ])("maps unknown RPC codes to VALIDATION_ERROR ($label)", async ({ message, expectedError }) => {
    mockRpc.mockResolvedValue({
      data: { ok: false, code: "INVALID_GROUP", ...(message === undefined ? {} : { message }) },
      error: null,
    });

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toMatchObject({ ok: false, code: "VALIDATION_ERROR", error: expectedError });
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("returns the group id and revalidates featured + products on success", async () => {
    mockRpc.mockResolvedValue({ data: { ok: true, group_id: GROUP_ID }, error: null });

    const result = await upsertFeaturedGroup(groupInput);

    expect(result).toEqual({ ok: true, data: { id: GROUP_ID } });
    expect(mockRpc).toHaveBeenCalledWith("admin_upsert_featured_group", { p_group: groupPayload });
    expect(mockUpdateTag).toHaveBeenCalledTimes(2);
    expect(mockUpdateTag).toHaveBeenCalledWith("featured");
    expect(mockUpdateTag).toHaveBeenCalledWith("products");
  });

  it("passes the group id through in the RPC payload for updates", async () => {
    mockRpc.mockResolvedValue({ data: { ok: true, group_id: GROUP_ID }, error: null });

    await upsertFeaturedGroup({ ...groupInput, id: GROUP_ID });

    expect(mockRpc).toHaveBeenCalledWith("admin_upsert_featured_group", {
      p_group: { id: GROUP_ID, ...groupPayload },
    });
  });
});
