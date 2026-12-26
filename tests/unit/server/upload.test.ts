import { afterEach, describe, expect, it, vi } from "vitest";

const { mockGetCurrentUser, mockUpload } = vi.hoisted(() => ({
  mockGetCurrentUser: vi.fn(),
  mockUpload: vi.fn(),
}));

vi.mock("@/server/auth", () => ({ getCurrentUser: mockGetCurrentUser }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ storage: { from: () => ({ upload: mockUpload }) } }),
}));
vi.mock("@/server/lib/image-signature", () => ({
  MAX_MEDIA_FILE_BYTES: 5 * 1024 * 1024,
  validateImageUpload: () => ({ extension: "png", mime: "image/png" }),
}));
vi.mock("@/server/lib/media-url", () => ({ getMediaUrl: (path: string) => `https://media.test/${path}` }));

import { uploadMedia } from "@/server/actions/upload";

afterEach(() => {
  mockGetCurrentUser.mockReset();
  mockUpload.mockReset();
});

describe("uploadMedia kind", () => {
  it.each(["products", "categories", "brands", "banners", "editorial"])(
    "uploads to the %s prefix",
    async (kind) => {
      mockGetCurrentUser.mockResolvedValue({ role: "admin" });
      mockUpload.mockResolvedValue({ error: null });
      const formData = new FormData();
      formData.set("kind", kind);
      formData.set("file", new File([new Uint8Array([1])], "image.png", { type: "image/png" }));

      const result = await uploadMedia(formData);

      expect(result.ok).toBe(true);
      expect(mockUpload).toHaveBeenCalledOnce();
      expect(mockUpload.mock.calls[0]?.[0]).toMatch(new RegExp(`^${kind}/[0-9a-f-]+\\.png$`));
    },
  );

  it("rejects an unsupported kind without uploading", async () => {
    mockGetCurrentUser.mockResolvedValue({ role: "admin" });
    const formData = new FormData();
    formData.set("kind", "unknown");
    formData.set("file", new File([new Uint8Array([1])], "image.png", { type: "image/png" }));

    const result = await uploadMedia(formData);

    expect(result).toMatchObject({ ok: false, code: "VALIDATION_ERROR" });
    expect(mockUpload).not.toHaveBeenCalled();
  });
});
