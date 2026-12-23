import { describe, expect, it } from "vitest";
import {
  MAX_MEDIA_FILE_BYTES,
  detectImageType,
  getFileExtension,
  resolveDeclaredImageType,
  validateImageUpload,
} from "@/server/lib/image-signature";

function bytes(...values: number[]): Uint8Array {
  return Uint8Array.from(values);
}

function ascii(text: string): number[] {
  return Array.from(text, (character) => character.charCodeAt(0));
}

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const JPEG_BUFFER = bytes(...JPEG_SIGNATURE, 0xe0, 0x00, 0x10, 0x4a, 0x46);
const PNG_BUFFER = bytes(...PNG_SIGNATURE, 0x00, 0x00, 0x00, 0x0d);
const WEBP_BUFFER = bytes(
  ...ascii("RIFF"),
  0x24,
  0x00,
  0x00,
  0x00,
  ...ascii("WEBP"),
  ...ascii("VP8 "),
);

describe("detectImageType", () => {
  it("detects valid JPEG, PNG and WebP magic bytes", () => {
    expect(detectImageType(JPEG_BUFFER)).toBe("jpeg");
    expect(detectImageType(PNG_BUFFER)).toBe("png");
    expect(detectImageType(WEBP_BUFFER)).toBe("webp");
  });

  it("detects the minimal signature-length buffers", () => {
    expect(detectImageType(bytes(...JPEG_SIGNATURE))).toBe("jpeg");
    expect(detectImageType(bytes(...PNG_SIGNATURE))).toBe("png");
    expect(
      detectImageType(bytes(...ascii("RIFF"), 0x00, 0x00, 0x00, 0x00, ...ascii("WEBP"))),
    ).toBe("webp");
  });

  it("checks WebP magic at the exact offsets", () => {
    // WEBP in the wrong place (offset 4 instead of 8).
    expect(detectImageType(bytes(...ascii("RIFF"), ...ascii("WEBP"), 0x00, 0x00, 0x00, 0x00))).toBeNull();
    // RIFF missing at offset 0 even though WEBP sits at offset 8.
    expect(detectImageType(bytes(...ascii("RIFX"), 0x00, 0x00, 0x00, 0x00, ...ascii("WEBP")))).toBeNull();
    // WEBP shifted one byte before/after offset 8.
    expect(
      detectImageType(bytes(...ascii("RIFF"), 0x00, 0x00, 0x00, ...ascii("WEBP"), 0x00)),
    ).toBeNull();
    expect(
      detectImageType(bytes(...ascii("RIFF"), 0x00, 0x00, 0x00, 0x00, 0x00, ...ascii("WEBP"))),
    ).toBeNull();
    // Signatures are case-sensitive.
    expect(detectImageType(Uint8Array.from([...ascii("riff"), 0, 0, 0, 0, ...ascii("webp")]))).toBeNull();
  });

  it("rejects short buffers for every signature", () => {
    expect(detectImageType(new Uint8Array())).toBeNull();
    expect(detectImageType(bytes(0xff))).toBeNull();
    expect(detectImageType(bytes(0xff, 0xd8))).toBeNull();
    expect(detectImageType(bytes(0xff, 0xd8, 0x00))).toBeNull();
    expect(detectImageType(bytes(...PNG_SIGNATURE.slice(0, 7)))).toBeNull();
    expect(
      detectImageType(bytes(...ascii("RIFF"), 0x00, 0x00, 0x00, 0x00, ...ascii("WEB"))),
    ).toBeNull();
  });

  it("rejects non-image content", () => {
    expect(detectImageType(Uint8Array.from(ascii("hello world")))).toBeNull();
    expect(detectImageType(Uint8Array.from(ascii("%PDF-1.7")))).toBeNull();
    expect(detectImageType(Uint8Array.from(ascii("GIF87a")))).toBeNull();
    expect(detectImageType(Uint8Array.from(ascii("<svg xmlns=")))).toBeNull();
  });

  it("works on a Uint8Array view with a non-zero byte offset", () => {
    const combined = bytes(0x00, 0x01, ...JPEG_BUFFER);
    expect(detectImageType(combined.subarray(2))).toBe("jpeg");
    expect(detectImageType(combined.subarray(1))).toBeNull();
  });
});

describe("getFileExtension", () => {
  it("returns lowercased extensions", () => {
    expect(getFileExtension("photo.JPG")).toBe("jpg");
    expect(getFileExtension("photo.jpeg")).toBe("jpeg");
    expect(getFileExtension("archive.tar.png")).toBe("png");
    expect(getFileExtension("banner.WebP")).toBe("webp");
  });

  it("strips directory components", () => {
    expect(getFileExtension("C:\\fakepath\\mouse.jpg")).toBe("jpg");
    expect(getFileExtension("folder/sub/logo.png")).toBe("png");
  });

  it("returns null when there is no usable extension", () => {
    expect(getFileExtension("photo")).toBeNull();
    expect(getFileExtension("photo.")).toBeNull();
    expect(getFileExtension(".jpg")).toBeNull();
    expect(getFileExtension("")).toBeNull();
  });
});

describe("resolveDeclaredImageType", () => {
  it("accepts matching MIME and extension pairs", () => {
    expect(resolveDeclaredImageType("image/jpeg", "jpg")).toBe("jpeg");
    expect(resolveDeclaredImageType("image/jpeg", "jpeg")).toBe("jpeg");
    expect(resolveDeclaredImageType("IMAGE/PNG", "png")).toBe("png");
    expect(resolveDeclaredImageType("image/webp", "webp")).toBe("webp");
  });

  it("rejects MIME/extension mismatches and unsupported types", () => {
    expect(resolveDeclaredImageType("image/jpeg", "png")).toBeNull();
    expect(resolveDeclaredImageType("image/png", "jpg")).toBeNull();
    expect(resolveDeclaredImageType("image/jpg", "jpg")).toBeNull();
    expect(resolveDeclaredImageType("image/gif", "gif")).toBeNull();
    expect(resolveDeclaredImageType("application/octet-stream", "jpg")).toBeNull();
    expect(resolveDeclaredImageType("", "jpg")).toBeNull();
    expect(resolveDeclaredImageType("image/png", null)).toBeNull();
  });
});

describe("validateImageUpload", () => {
  it("accepts valid JPEG, PNG and WebP uploads and returns canonical metadata", () => {
    expect(
      validateImageUpload({ buffer: JPEG_BUFFER, mime: "image/jpeg", fileName: "mouse.jpg" }),
    ).toEqual({ type: "jpeg", mime: "image/jpeg", extension: "jpg" });

    expect(
      validateImageUpload({ buffer: JPEG_BUFFER, mime: "image/jpeg", fileName: "mouse.JPEG" }),
    ).toEqual({ type: "jpeg", mime: "image/jpeg", extension: "jpg" });

    expect(
      validateImageUpload({ buffer: PNG_BUFFER, mime: "image/png", fileName: "logo.png" }),
    ).toEqual({ type: "png", mime: "image/png", extension: "png" });

    expect(
      validateImageUpload({ buffer: WEBP_BUFFER, mime: "image/webp", fileName: "banner.webp" }),
    ).toEqual({ type: "webp", mime: "image/webp", extension: "webp" });
  });

  it("rejects a forged .jpg whose content is a PNG", () => {
    expect(
      validateImageUpload({ buffer: PNG_BUFFER, mime: "image/jpeg", fileName: "forged.jpg" }),
    ).toBeNull();
  });

  it("rejects when the declared MIME or extension disagrees with the detected type", () => {
    // Correct extension but lying MIME.
    expect(
      validateImageUpload({ buffer: JPEG_BUFFER, mime: "image/png", fileName: "photo.jpg" }),
    ).toBeNull();
    // Correct MIME but lying extension.
    expect(
      validateImageUpload({ buffer: JPEG_BUFFER, mime: "image/jpeg", fileName: "photo.png" }),
    ).toBeNull();
    // Extension and MIME agree with each other but not with the content.
    expect(
      validateImageUpload({ buffer: WEBP_BUFFER, mime: "image/png", fileName: "photo.png" }),
    ).toBeNull();
    // PNG content declared as PNG extension but JPEG MIME.
    expect(
      validateImageUpload({ buffer: PNG_BUFFER, mime: "image/jpeg", fileName: "photo.png" }),
    ).toBeNull();
  });

  it("rejects non-image content even with an image MIME and extension", () => {
    expect(
      validateImageUpload({
        buffer: Uint8Array.from(ascii("not really an image")),
        mime: "image/jpeg",
        fileName: "photo.jpg",
      }),
    ).toBeNull();
  });

  it("rejects empty or short content and missing extensions", () => {
    expect(
      validateImageUpload({ buffer: new Uint8Array(), mime: "image/png", fileName: "logo.png" }),
    ).toBeNull();
    expect(
      validateImageUpload({
        buffer: bytes(...PNG_SIGNATURE.slice(0, 7)),
        mime: "image/png",
        fileName: "logo.png",
      }),
    ).toBeNull();
    expect(
      validateImageUpload({ buffer: PNG_BUFFER, mime: "image/png", fileName: "logo" }),
    ).toBeNull();
  });

  it("exposes the 5 MB media size limit", () => {
    expect(MAX_MEDIA_FILE_BYTES).toBe(5 * 1024 * 1024);
  });
});
