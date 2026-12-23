export const MAX_MEDIA_FILE_BYTES = 5 * 1024 * 1024;

export type ImageType = "jpeg" | "png" | "webp";

export type ImageExtension = "jpg" | "png" | "webp";

export type ValidatedImage = {
  type: ImageType;
  mime: string;
  extension: ImageExtension;
};

export const IMAGE_TYPE_MIME: Record<ImageType, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const IMAGE_TYPE_EXTENSION: Record<ImageType, ImageExtension> = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff] as const;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const WEBP_CONTAINER_SIGNATURE = "RIFF";
const WEBP_FORMAT_SIGNATURE = "WEBP";
const WEBP_FORMAT_OFFSET = 8;

const IMAGE_TYPE_BY_MIME = new Map<string, ImageType>([
  ["image/jpeg", "jpeg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

const IMAGE_TYPE_BY_EXTENSION = new Map<string, ImageType>([
  ["jpg", "jpeg"],
  ["jpeg", "jpeg"],
  ["png", "png"],
  ["webp", "webp"],
]);

function matchesBytes(
  buffer: Uint8Array,
  offset: number,
  signature: readonly number[],
): boolean {
  if (buffer.length < offset + signature.length) {
    return false;
  }

  for (let index = 0; index < signature.length; index += 1) {
    if (buffer[offset + index] !== signature[index]) {
      return false;
    }
  }

  return true;
}

function matchesAscii(buffer: Uint8Array, offset: number, text: string): boolean {
  if (buffer.length < offset + text.length) {
    return false;
  }

  for (let index = 0; index < text.length; index += 1) {
    if (buffer[offset + index] !== text.charCodeAt(index)) {
      return false;
    }
  }

  return true;
}

export function detectImageType(buffer: Uint8Array): ImageType | null {
  if (matchesBytes(buffer, 0, JPEG_SIGNATURE)) {
    return "jpeg";
  }

  if (matchesBytes(buffer, 0, PNG_SIGNATURE)) {
    return "png";
  }

  if (
    matchesAscii(buffer, 0, WEBP_CONTAINER_SIGNATURE) &&
    matchesAscii(buffer, WEBP_FORMAT_OFFSET, WEBP_FORMAT_SIGNATURE)
  ) {
    return "webp";
  }

  return null;
}

export function getFileExtension(fileName: string): string | null {
  const baseName = fileName.trim().split(/[\\/]/).pop() ?? "";
  const dotIndex = baseName.lastIndexOf(".");

  if (dotIndex <= 0 || dotIndex === baseName.length - 1) {
    return null;
  }

  return baseName.slice(dotIndex + 1).toLowerCase();
}

export function resolveDeclaredImageType(
  mime: string,
  extension: string | null,
): ImageType | null {
  if (!extension) {
    return null;
  }

  const mimeType = IMAGE_TYPE_BY_MIME.get(mime.trim().toLowerCase());
  const extensionType = IMAGE_TYPE_BY_EXTENSION.get(extension.trim().toLowerCase());

  if (!mimeType || !extensionType || mimeType !== extensionType) {
    return null;
  }

  return mimeType;
}

export type ImageUploadCandidate = {
  buffer: Uint8Array;
  mime: string;
  fileName: string;
};

export function validateImageUpload({
  buffer,
  mime,
  fileName,
}: ImageUploadCandidate): ValidatedImage | null {
  const declaredType = resolveDeclaredImageType(mime, getFileExtension(fileName));
  if (!declaredType) {
    return null;
  }

  const detectedType = detectImageType(buffer);
  if (!detectedType || detectedType !== declaredType) {
    return null;
  }

  return {
    type: detectedType,
    mime: IMAGE_TYPE_MIME[detectedType],
    extension: IMAGE_TYPE_EXTENSION[detectedType],
  };
}
