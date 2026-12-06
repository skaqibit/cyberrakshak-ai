import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { validateAndSanitizeImage } from '../services/imageSecurity.js';

const DEFAULT_LIMITS = {
  maxUploadBytes: 4 * 1024 * 1024,
  maxDimension: 4096,
  maxPixels: 16_777_216,
};

async function createSyntheticImage(
  format: 'png' | 'jpeg' | 'webp',
  width = 32,
  height = 32
): Promise<Buffer> {
  const base = sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 12, g: 34, b: 64 },
    },
  });

  if (format === 'png') return base.png().toBuffer();
  if (format === 'jpeg') return base.jpeg().toBuffer();
  return base.webp().toBuffer();
}

describe('imageSecurity (secure upload & metadata stripping)', () => {
  it('accepts valid PNG, JPEG, and WebP images and strips EXIF metadata', async () => {
    const pngBuf = await createSyntheticImage('png', 24, 24);
    const pngRes = await validateAndSanitizeImage(
      { mimeType: 'image/png', imageBase64: pngBuf.toString('base64') },
      DEFAULT_LIMITS
    );
    expect(pngRes.width).toBe(24);
    expect(pngRes.height).toBe(24);
    expect(pngRes.metadataStripped).toBe(true);

    // JPEG with synthetic EXIF metadata that must be stripped
    const jpegWithExif = await sharp({
      create: {
        width: 20,
        height: 20,
        channels: 3,
        background: { r: 20, g: 50, b: 90 },
      },
    })
      .withExif({ IFD0: { ImageDescription: 'SensitiveCameraTag' } })
      .jpeg()
      .toBuffer();

    const jpegRes = await validateAndSanitizeImage(
      { mimeType: 'image/jpeg', imageBase64: jpegWithExif.toString('base64') },
      DEFAULT_LIMITS
    );
    const outMeta = await sharp(jpegRes.sanitizedBuffer).metadata();
    expect(outMeta.exif).toBeUndefined();
    expect(jpegRes.metadataStripped).toBe(true);

    const webpBuf = await createSyntheticImage('webp', 16, 16);
    const webpRes = await validateAndSanitizeImage(
      { mimeType: 'image/webp', imageBase64: webpBuf.toString('base64') },
      DEFAULT_LIMITS
    );
    expect(webpRes.mimeType).toBe('image/webp');
    expect(webpRes.width).toBe(16);
  });

  it('rejects SVG, executables, and unsupported file signatures', async () => {
    const svgBase64 = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    ).toString('base64');

    await expect(
      validateAndSanitizeImage(
        { mimeType: 'image/png', imageBase64: svgBase64 },
        DEFAULT_LIMITS
      )
    ).rejects.toMatchObject({ code: 'UNSUPPORTED_IMAGE_FORMAT' });

    const mzExeBase64 = Buffer.from('MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00\xff\xff').toString(
      'base64'
    );
    await expect(
      validateAndSanitizeImage(
        { mimeType: 'image/png', imageBase64: mzExeBase64 },
        DEFAULT_LIMITS
      )
    ).rejects.toMatchObject({ code: 'UNSUPPORTED_IMAGE_FORMAT' });
  });

  it('detects MIME spoofing when file signature disagrees with declared MIME type', async () => {
    const pngBuf = await createSyntheticImage('png', 12, 12);
    await expect(
      validateAndSanitizeImage(
        { mimeType: 'image/jpeg', imageBase64: pngBuf.toString('base64') },
        DEFAULT_LIMITS
      )
    ).rejects.toMatchObject({ code: 'MIME_SPOOFING_DETECTED' });
  });

  it('rejects oversized images beyond configured upload limit', async () => {
    const pngBuf = await createSyntheticImage('png', 64, 64);
    await expect(
      validateAndSanitizeImage(
        { mimeType: 'image/png', imageBase64: pngBuf.toString('base64') },
        { ...DEFAULT_LIMITS, maxUploadBytes: 32 }
      )
    ).rejects.toMatchObject({ code: 'IMAGE_TOO_LARGE' });
  });

  it('rejects corrupted image payloads', async () => {
    const fakePng = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.from('corrupted-not-valid-ihdr-chunk'),
    ]);

    await expect(
      validateAndSanitizeImage(
        { mimeType: 'image/png', imageBase64: fakePng.toString('base64') },
        DEFAULT_LIMITS
      )
    ).rejects.toMatchObject({ code: 'CORRUPTED_IMAGE' });
  });

  it('rejects images exceeding dimension or pixel limits', async () => {
    const tallPng = await createSyntheticImage('png', 200, 200);
    await expect(
      validateAndSanitizeImage(
        { mimeType: 'image/png', imageBase64: tallPng.toString('base64') },
        { ...DEFAULT_LIMITS, maxDimension: 100 }
      )
    ).rejects.toMatchObject({ code: 'IMAGE_DIMENSIONS_EXCEEDED' });
  });
});
