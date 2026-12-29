/** 卡片最寬約 340 CSS px，以 2x 螢幕計。 */
export const COVER_MAX_WIDTH = 720;
/** 小於此大小的圖重壓省不了多少，還會再損一次畫質。 */
const PASS_THROUGH_BYTES = 60 * 1024;
const WEBP_QUALITY = 82;
const CONVERTIBLE = /^image\/(jpe?g|png|webp)\b/i;

export interface CoverImage {
  body: Buffer;
  contentType: string;
  /** false = 解碼失敗（圖可能損毀），呼叫端不可長期快取。 */
  verified: boolean;
}

/** 依檔頭判斷點陣圖格式；HTML、SVG、空內容等一律回 null。 */
export function detectImageType(body: Buffer): string | null {
  const ascii = (start: number, end: number) => body.toString('latin1', start, end);
  if (body[0] === 0xff && body[1] === 0xd8 && body[2] === 0xff) return 'image/jpeg';
  if (ascii(0, 8) === '\x89PNG\r\n\x1a\n') return 'image/png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (/^GIF8[79]a$/.test(ascii(0, 6))) return 'image/gif';
  if (/^ftypavi[fs]$/.test(ascii(4, 12))) return 'image/avif';
  return null;
}

/** 大封面縮到卡片尺寸並轉 WebP；不適合轉或轉檔失敗時一律回原圖。 */
export async function optimizeCover(body: Buffer, contentType: string): Promise<CoverImage> {
  const original = { body, contentType, verified: true };
  if (body.byteLength <= PASS_THROUGH_BYTES || !CONVERTIBLE.test(contentType)) return original;
  try {
    const { default: sharp } = await import('sharp');
    // 一頁同時來 24 張：單圖單執行緒、不留解碼快取，避免函式記憶體暴增
    sharp.concurrency(1);
    sharp.cache(false);
    const image = sharp(body);
    // 動態 WebP 轉檔只會剩第一格
    if (((await image.metadata()).pages ?? 1) > 1) return original;
    const webp = await image
      .rotate()
      .resize({ width: COVER_MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
    return webp.byteLength < body.byteLength ? { body: webp, contentType: 'image/webp', verified: true } : original;
  } catch (error) {
    console.warn('[cover-image] 轉檔失敗，改送原圖:', (error as Error).message);
    return { ...original, verified: false };
  }
}
