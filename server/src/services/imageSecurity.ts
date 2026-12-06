import sharp from 'sharp';
import type { AllowedScreenshotMimeType } from '@cyberrakshak/shared';
import { AppError } from '../middleware/errorHandler.js';

export interface ImageSecurityLimits {
  maxUploadBytes: number;
  maxDimension: number;
  maxPixels: number;
}

export interface SanitizedImageResult {
  mimeType: AllowedScreenshotMimeType;
  sanitizedBuffer: Buffer;
  sanitizedBase64: string;
  width: number;
  height: number;
  sizeBytes: number;
  metadataStripped: boolean;
}

const MIME_TO_SHARP_FORMAT: Record<
  AllowedScreenshotMimeType,
  'png' | 'jpeg' | 'webp'
> = {
  'image/png': 'png',
  'image/jpeg': 'jpeg',
  'image/webp': 'webp',
};

function stripAllowedImageDataPrefix(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed.startsWith('data:')) {
    return trimmed;
  }

  const commaIndex = trimmed.indexOf(',');
  if (commaIndex === -1) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_IMAGE_DATA',
      message: 'Malformed image data URL.',
      expose: true,
    });
  }

  const header = trimmed.slice(5, commaIndex).toLowerCase();
  if (
    !header.startsWith('image/png;') &&
    !header.startsWith('image/jpeg;') &&
    !header.startsWith('image/webp;')
  ) {
    throw new AppError({
      statusCode: 400,
      code: 'UNSUPPORTED_IMAGE_FORMAT',
      message:
        'Only PNG, JPEG, and WebP screenshots are supported. SVG and other formats are rejected.',
      expose: true,
    });
  }

  return trimmed.slice(commaIndex + 1).trim();
}

function detectSignature(
  buffer: Buffer
): AllowedScreenshotMimeType | 'dangerous' | null {
  if (buffer.length < 12) {
    return null;
  }

  const asciiHead = buffer
    .subarray(0, Math.min(256, buffer.length))
    .toString('utf8')
    .trimStart()
    .toLowerCase();

  if (
    asciiHead.startsWith('<svg') ||
    asciiHead.startsWith('<?xml') ||
    asciiHead.startsWith('<!doctype') ||
    asciiHead.startsWith('<html') ||
    asciiHead.startsWith('<script') ||
    asciiHead.startsWith('#!') ||
    asciiHead.startsWith('%pdf-')
  ) {
    return 'dangerous';
  }

  if (
    (buffer[0] === 0x4d && buffer[1] === 0x5a) || // MZ executable
    (buffer[0] === 0x7f &&
      buffer[1] === 0x45 &&
      buffer[2] === 0x4c &&
      buffer[3] === 0x46) || // ELF binary
    (buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04) // ZIP / APK / DOCX
  ) {
    return 'dangerous';
  }

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

/**
 * Validates base64 payload, magic-byte file signature, MIME consistency,
 * full image decoding, dimension/pixel limits, and strips EXIF/XMP metadata in memory.
 * Never persists uploaded images to disk or logs raw image bytes.
 */
export async function validateAndSanitizeImage(
  input: {
    mimeType: AllowedScreenshotMimeType;
    imageBase64: string;
  },
  limits: ImageSecurityLimits
): Promise<SanitizedImageResult> {
  const cleaned = stripAllowedImageDataPrefix(input.imageBase64).replace(
    /\s+/g,
    ''
  );

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned) || cleaned.length % 4 !== 0) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_IMAGE_DATA',
      message: 'Screenshot payload must be valid base64 image data.',
      expose: true,
    });
  }

  const rawBuffer = Buffer.from(cleaned, 'base64');
  if (rawBuffer.length === 0) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_IMAGE_DATA',
      message: 'Screenshot image cannot be empty.',
      expose: true,
    });
  }

  if (rawBuffer.length > limits.maxUploadBytes) {
    const maxMb = (limits.maxUploadBytes / (1024 * 1024)).toFixed(1);
    throw new AppError({
      statusCode: 400,
      code: 'IMAGE_TOO_LARGE',
      message: `Screenshot exceeds the ${maxMb} MB maximum upload limit.`,
      expose: true,
    });
  }

  const detectedMime = detectSignature(rawBuffer);
  if (detectedMime === 'dangerous') {
    throw new AppError({
      statusCode: 400,
      code: 'UNSUPPORTED_IMAGE_FORMAT',
      message:
        'Rejected dangerous or unsupported file signature. Only PNG, JPEG, and WebP images are permitted.',
      expose: true,
    });
  }

  if (!detectedMime) {
    throw new AppError({
      statusCode: 400,
      code: 'UNSUPPORTED_IMAGE_FORMAT',
      message:
        'File signature does not match a supported PNG, JPEG, or WebP image.',
      expose: true,
    });
  }

  if (detectedMime !== input.mimeType) {
    throw new AppError({
      statusCode: 400,
      code: 'MIME_SPOOFING_DETECTED',
      message: `Declared MIME type (${input.mimeType}) does not match actual image signature (${detectedMime}).`,
      expose: true,
    });
  }

  try {
    const metadata = await sharp(rawBuffer, {
      limitInputPixels: limits.maxPixels,
      failOn: 'error',
    }).metadata();

    const expectedFormat = MIME_TO_SHARP_FORMAT[input.mimeType];
    if (
      metadata.format !== expectedFormat ||
      typeof metadata.width !== 'number' ||
      typeof metadata.height !== 'number' ||
      metadata.width <= 0 ||
      metadata.height <= 0
    ) {
      throw new AppError({
        statusCode: 400,
        code: 'CORRUPTED_IMAGE',
        message: 'Screenshot appears corrupted or has invalid image headers.',
        expose: true,
      });
    }

    if (
      metadata.width > limits.maxDimension ||
      metadata.height > limits.maxDimension ||
      metadata.width * metadata.height > limits.maxPixels
    ) {
      throw new AppError({
        statusCode: 400,
        code: 'IMAGE_DIMENSIONS_EXCEEDED',
        message: `Screenshot dimensions (${metadata.width}x${metadata.height}) exceed allowed safety bounds (${limits.maxDimension}px max side, ${limits.maxPixels.toLocaleString()} max pixels).`,
        expose: true,
      });
    }

    // Re-encode in memory without .keepMetadata() to force full pixel decode and strip EXIF/XMP/IPTC metadata.
    const normalized = sharp(rawBuffer, {
      limitInputPixels: limits.maxPixels,
      failOn: 'error',
    }).rotate();

    let sanitizedBuffer: Buffer;
    if (input.mimeType === 'image/png') {
      sanitizedBuffer = await normalized.png({ compressionLevel: 6 }).toBuffer();
    } else if (input.mimeType === 'image/jpeg') {
      sanitizedBuffer = await normalized.jpeg({ quality: 88 }).toBuffer();
    } else {
      sanitizedBuffer = await normalized.webp({ quality: 88 }).toBuffer();
    }

    if (sanitizedBuffer.length > limits.maxUploadBytes) {
      throw new AppError({
        statusCode: 400,
        code: 'IMAGE_TOO_LARGE',
        message: 'Processed screenshot exceeds maximum allowed size.',
        expose: true,
      });
    }

    const sanitizedMeta = await sharp(sanitizedBuffer).metadata();

    return {
      mimeType: input.mimeType,
      sanitizedBuffer,
      sanitizedBase64: sanitizedBuffer.toString('base64'),
      width: sanitizedMeta.width ?? metadata.width,
      height: sanitizedMeta.height ?? metadata.height,
      sizeBytes: sanitizedBuffer.length,
      metadataStripped: true,
    };
  } catch (err: unknown) {
    if (err instanceof AppError) {
      throw err;
    }

    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('pixel limit')) {
      throw new AppError({
        statusCode: 400,
        code: 'IMAGE_DIMENSIONS_EXCEEDED',
        message: 'Screenshot pixel count exceeds maximum allowed safety bounds.',
        expose: true,
      });
    }

    throw new AppError({
      statusCode: 400,
      code: 'CORRUPTED_IMAGE',
      message:
        'Unable to decode screenshot image. The file may be corrupted or unsupported.',
      expose: true,
    });
  }
}
