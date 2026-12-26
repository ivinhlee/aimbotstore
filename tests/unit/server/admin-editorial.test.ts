import { afterEach, describe, expect, it, vi } from "vitest";

const { mockGetCurrentUser, mockExisting, mockUpdate, mockUpdateTag } = vi.hoisted(() => ({
  mockGetCurrentUser: vi.fn(),
  mockExisting: vi.fn(),
  mockUpdate: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock("@/server/auth", () => ({ getCurrentUser: mockGetCurrentUser }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mockExisting }) }),
      update: mockUpdate,
    }),
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));
vi.mock("next/cache", () => ({ updateTag: mockUpdateTag }));

import { upsertEditorialPost } from "@/server/actions/admin-content";

const input = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  slug: "huong-dan-mua-chuot",
  title: "Hướng dẫn chọn chuột",
  excerpt: "",
  body: "Bài viết.",
  coverPath: null,
  status: "published" as const,
};

afterEach(() => {
  mockGetCurrentUser.mockReset();
  mockExisting.mockReset();
  mockUpdate.mockReset();
  mockUpdateTag.mockReset();
});

describe("upsertEditorialPost publication timestamp", () => {
  it("preserves published_at when editing a published post without publishedAt", async () => {
    const publishedAt = "2026-12-20T10:30:00.000Z";
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockExisting.mockResolvedValue({
      data: { slug: input.slug, status: "published", published_at: publishedAt },
      error: null,
    });
    mockUpdate.mockReturnValue({
      eq: () => ({
        select: () => ({ maybeSingle: async () => ({ data: { id: input.id, slug: input.slug }, error: null }) }),
      }),
    });

    const result = await upsertEditorialPost(input);

    expect(result.ok).toBe(true);
    expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ published_at: new Date(publishedAt) }));
  });

  it("sets published_at on the first transition from draft to published", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockExisting.mockResolvedValue({
      data: { slug: input.slug, status: "draft", published_at: null },
      error: null,
    });
    mockUpdate.mockReturnValue({
      eq: () => ({
        select: () => ({ maybeSingle: async () => ({ data: { id: input.id, slug: input.slug }, error: null }) }),
      }),
    });

    const before = Date.now();
    const result = await upsertEditorialPost(input);
    const after = Date.now();
    const values = mockUpdate.mock.calls[0]?.[0] as { published_at: Date };

    expect(result.ok).toBe(true);
    expect(values.published_at).toBeInstanceOf(Date);
    expect(values.published_at.getTime()).toBeGreaterThanOrEqual(before);
    expect(values.published_at.getTime()).toBeLessThanOrEqual(after);
  });

  it("returns INTERNAL when the existing-post lookup fails", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    mockExisting.mockResolvedValue({ data: null, error: { code: "XX000" } });

    const result = await upsertEditorialPost(input);

    expect(result).toMatchObject({ ok: false, code: "INTERNAL" });
    expect(mockUpdate).not.toHaveBeenCalled();
  });
});
