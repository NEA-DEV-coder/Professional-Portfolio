/**
 * Frontend security helpers:
 * - Strict URL protocol allowlisting (prevents javascript: / data: XSS)
 * - Binary magic-byte inspection for uploaded images and PDFs (prevents MIME spoofing)
 */

export function sanitizeExternalUrl(
  rawUrl: string | null | undefined,
  options: { allowMailto?: boolean } = {},
): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  // Support plain email addresses when mailto is allowed
  if (
    options.allowMailto &&
    !trimmed.includes('://') &&
    !trimmed.startsWith('mailto:') &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
  ) {
    return `mailto:${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'https:' || protocol === 'http:') {
      return parsed.href;
    }
    if (options.allowMailto && protocol === 'mailto:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'application/pdf': 'pdf',
};

/**
 * Inspects the binary header (magic bytes) of an uploaded file to ensure
 * its actual contents match its declared MIME type.
 */
export async function verifyFileMagicBytes(file: File): Promise<boolean> {
  if (typeof file.slice !== 'function') return true;

  const headerBuffer = await file.slice(0, 16).arrayBuffer();
  const bytes = new Uint8Array(headerBuffer);
  if (bytes.length < 4) return false;

  switch (file.type) {
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

    case 'image/png':
      return (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
      );

    case 'image/webp':
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 && // R
        bytes[1] === 0x49 && // I
        bytes[2] === 0x46 && // F
        bytes[3] === 0x46 && // F
        bytes[8] === 0x57 && // W
        bytes[9] === 0x45 && // E
        bytes[10] === 0x42 && // B
        bytes[11] === 0x50 // P
      );

    case 'image/avif':
      return (
        bytes.length >= 12 &&
        bytes[4] === 0x66 && // f
        bytes[5] === 0x74 && // t
        bytes[6] === 0x79 && // y
        bytes[7] === 0x70 // p
      );

    case 'application/pdf':
      return (
        bytes.length >= 5 &&
        bytes[0] === 0x25 && // %
        bytes[1] === 0x50 && // P
        bytes[2] === 0x44 && // D
        bytes[3] === 0x46 && // F
        bytes[4] === 0x2d // -
      );

    default:
      return false;
  }
}
