import { afterEach, describe, expect, it, vi } from "vitest";

const {
  mockGetCurrentUser,
  mockLookup,
  mockDeleteInvoked,
  mockDeleteResult,
  mockRemoveStorage,
  mockUpdateTag,
} = vi.hoisted(() => ({
  mockGetCurrentUser: vi.fn(),
  mockLookup: vi.fn(),
  mockDeleteInvoked: vi.fn(),
  mockDeleteResult: vi.fn(),
  mockRemoveStorage: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock("@/server/auth", () => ({ getCurrentUser: mockGetCurrentUser }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mockLookup }) }),
      delete: () => {
        mockDeleteInvoked();
        return {
          eq: () => ({
            select: () => ({ maybeSingle: mockDeleteResult }),
          }),
        };
      },
    }),
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    storage: { from: () => ({ remove: mockRemoveStorage }) },
  }),
}));
vi.mock("next/cache", () => ({ updateTag: mockUpdateTag }));

import { deleteBanner, deleteEditorialPost } from "@/server/actions/admin-content";

const BANNER_ID = "550e8400-e29b-41d4-a716-446655440000";
const POST_ID = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";

afterEach(() => {
  vi.restoreAllMocks();
  mockGetCurrentUser.mockReset();
  mockLookup.mockReset();
  mockDeleteInvoked.mockReset();
  mockDeleteResult.mockReset();
  mockRemoveStorage.mockReset();
  mockUpdateTag.mockReset();
});

describe("deleteBanner lookup handling", () => {
  it("returns INTERNAL and skips delete/storage when the lookup fails", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockLookup.mockResolvedValue({ data: null, error: { message: "db down" } });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await deleteBanner(BANNER_ID);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("[admin-content.deleteBanner]"));
    expect(mockDeleteInvoked).not.toHaveBeenCalled();
    expect(mockRemoveStorage).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("keeps NOT_FOUND when the banner does not exist", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockLookup.mockResolvedValue({ data: null, error: null });

    const result = await deleteBanner(BANNER_ID);

    expect(result).toMatchObject({ ok: false, code: "NOT_FOUND" });
    expect(mockDeleteInvoked).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("deletes the banner, removes its image, and tags banners on success", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockLookup.mockResolvedValue({ data: { image_path: "banners/test.png" }, error: null });
    mockDeleteResult.mockResolvedValue({ data: { id: BANNER_ID }, error: null });
    mockRemoveStorage.mockResolvedValue({ error: null });

    const result = await deleteBanner(BANNER_ID);

    expect(result).toEqual({ ok: true, data: null });
    expect(mockDeleteInvoked).toHaveBeenCalledOnce();
    expect(mockRemoveStorage).toHaveBeenCalledWith(["banners/test.png"]);
    expect(mockUpdateTag).toHaveBeenCalledWith("banners");
  });
});

describe("deleteEditorialPost lookup handling", () => {
  it("returns INTERNAL and skips delete/storage when the lookup fails", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockLookup.mockResolvedValue({ data: null, error: { message: "db down" } });
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await deleteEditorialPost(POST_ID);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining("[admin-content.deleteEditorialPost]"),
    );
    expect(mockDeleteInvoked).not.toHaveBeenCalled();
    expect(mockRemoveStorage).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("keeps NOT_FOUND when the post does not exist", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockLookup.mockResolvedValue({ data: null, error: null });

    const result = await deleteEditorialPost(POST_ID);

    expect(result).toMatchObject({ ok: false, code: "NOT_FOUND" });
    expect(mockDeleteInvoked).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  it("deletes the post, removes its cover, and tags editorial caches on success", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockLookup.mockResolvedValue({
      data: { cover_path: "editorial/test.png", slug: "bai-test" },
      error: null,
    });
    mockDeleteResult.mockResolvedValue({ data: { id: POST_ID }, error: null });
    mockRemoveStorage.mockResolvedValue({ error: null });

    const result = await deleteEditorialPost(POST_ID);

    expect(result).toEqual({ ok: true, data: null });
    expect(mockDeleteInvoked).toHaveBeenCalledOnce();
    expect(mockRemoveStorage).toHaveBeenCalledWith(["editorial/test.png"]);
    expect(mockUpdateTag).toHaveBeenCalledWith("editorial");
    expect(mockUpdateTag).toHaveBeenCalledWith("editorial:bai-test");
  });
});
