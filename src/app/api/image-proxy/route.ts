import { NextResponse } from 'next/server';
import { getImageReferer, isAllowedImageHost } from '@/lib/image-proxy';
import { detectImageType, optimizeCover } from '@/lib/cover-image';

/** 封面網址內容固定：瀏覽器留 7 天、CDN 留 30 天。登入驗證在 middleware，CDN 命中前仍會先驗。 */
const COVER_CACHE = 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=604800';
const MAX_REDIRECTS = 3;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const reject = (message: string, status: number) =>
  new NextResponse(message, { status, headers: { 'Cache-Control': 'no-store' } });

/** SSRF 防護：協議與白名單網域都要符合（白名單唯一來源：src/lib/image-proxy.ts）。 */
const isAllowedTarget = (target: URL): boolean =>
  (target.protocol === 'https:' || target.protocol === 'http:') && isAllowedImageHost(target.hostname);

/** 逐跳驗證轉址目標；轉到白名單外就回 null，不會連過去。 */
async function fetchAllowed(start: URL): Promise<Response | null> {
  const signal = AbortSignal.timeout(15_000);
  let target = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!isAllowedTarget(target)) return null;
    const response = await fetch(target, {
      signal,
      redirect: 'manual',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': getImageReferer(target),
        'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });
    const location = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !location) return response;
    target = new URL(location, target);
  }
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) return reject('Missing url parameter', 400);

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return reject('Invalid url', 400);
  }
  if (!isAllowedTarget(parsed)) return reject('Disallowed url', 400);

  try {
    const response = await fetchAllowed(parsed);
    if (!response) return reject('Disallowed redirect', 502);
    if (!response.ok) return reject('Failed to fetch image', response.status);
    if (Number(response.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES) return reject('Image too large', 502);

    const body = Buffer.from(await response.arrayBuffer());
    // 不信任圖床宣稱的類型：錯誤頁常以 200 + image/jpeg 回傳，SVG 則可能夾帶腳本
    const contentType = detectImageType(body);
    if (!contentType) return reject('Not an image', 502);

    const cover = await optimizeCover(body, contentType);
    return new NextResponse(new Uint8Array(cover.body), {
      headers: {
        'Content-Type': cover.contentType,
        'Cache-Control': cover.verified ? COVER_CACHE : 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Image proxy error:', error);
    return reject('Internal Server Error', 500);
  }
}
