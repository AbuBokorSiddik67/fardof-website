import type { AllowedImageMimeType } from "@/modules/media/domain/media";

function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((value, index) => bytes[index] === value);
}

function ascii(value: string): number[] {
  return [...value].map((character) => character.charCodeAt(0));
}

/**
 * Detects the real image type from magic bytes. File extensions and
 * client-provided MIME types are not trusted on their own. SVG is
 * intentionally unsupported because it can contain active content.
 */
export function detectImageMimeType(
  bytes: Uint8Array,
): AllowedImageMimeType | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return "image/jpeg";
  }

  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }

  if (
    startsWith(bytes, ascii("GIF87a")) ||
    startsWith(bytes, ascii("GIF89a"))
  ) {
    return "image/gif";
  }

  if (
    startsWith(bytes, ascii("RIFF")) &&
    bytes.length >= 12 &&
    bytes[8] === ascii("W")[0] &&
    bytes[9] === ascii("E")[0] &&
    bytes[10] === ascii("B")[0] &&
    bytes[11] === ascii("P")[0]
  ) {
    return "image/webp";
  }

  // ISO base media file format: 4-byte box size, "ftyp", brand, minor version.
  if (
    bytes.length >= 12 &&
    bytes[4] === ascii("f")[0] &&
    bytes[5] === ascii("t")[0] &&
    bytes[6] === ascii("y")[0] &&
    bytes[7] === ascii("p")[0]
  ) {
    const brand = String.fromCharCode(
      bytes[8] ?? 0,
      bytes[9] ?? 0,
      bytes[10] ?? 0,
      bytes[11] ?? 0,
    );

    if (brand === "avif" || brand === "avis") {
      return "image/avif";
    }
  }

  return null;
}
