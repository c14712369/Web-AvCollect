import { NextResponse } from 'next/server';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import * as cheerio from 'cheerio';
import { upsertMovieBySourcePriority, listMovies, deleteMovie } from '@/lib/db/queries';
import { addMovieSchema } from '@/lib/validators';
import { db } from '@/lib/db/client';
import { movies } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { extractTagsBySource, extractActressBySource } from '@/lib/scrape/detail-tags';
import { getJavrateSearchUrl, parseJavrateSearchHtml } from '@/lib/scrape/javrate-search';
import { getFallbackCoverUrl, getManualMovieIdentity, isUnusableDetailPage } from '@/lib/manual-movie';
import { enrichPersistedMovie } from '@/lib/metadata-enrichment';
import { canonicalizeActressName } from '@/lib/actress-matcher';

export const dynamic = 'force-dynamic';

const BROWSER_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept':
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
  'Accept-Language': 'zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7',
};

/** 解析標題（og:title 優先）。 */
function parseTitle($: cheerio.CheerioAPI): string {
  return (
    $('meta[property="og:title"]').attr('content') ||
    $('title').text() ||
    'Unknown Title'
  );
}

/** 詳情頁不可用：被 Cloudflare 擋（403/挑戰頁）或已下架（404）。 */
const looksBlocked = isUnusableDetailPage;

/** 直連目標頁。 */
async function fetchDirect(url: string): Promise<{ html: string; status: number }> {
  const res = await fetch(url, {
    headers: { ...BROWSER_HEADERS, 'Cache-Control': 'no-cache', Pragma: 'no-cache', Referer: url },
  });
  return { html: await res.text(), status: res.status };
}

/**
 * 透過 Jina reader 代理抓取，繞過 Cloudflare 的 TLS 指紋封鎖。
 * Node fetch 的 TLS 指紋會被 CF 直接擋（403），代理端用瀏覽器方式抓回頁面。
 * 本機與 Vercel 皆可用。
 */
async function fetchViaJina(url: string, timeoutMs = 60_000): Promise<{ html: string; status: number }> {
  const res = await fetch(`https://r.jina.ai/${url}`, {
    // 不可帶 BROWSER_HEADERS：Jina 對假冒瀏覽器 UA 的程式請求一律回 403（2026-12-22 實測）
    headers: { 'Accept-Language': BROWSER_HEADERS['Accept-Language'], 'X-Return-Format': 'html' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  return { html: await res.text(), status: res.status };
}

const execFileAsync = promisify(execFile);

/**
 * 改用 curl 子行程抓取。CF 對 Node TLS 堆疊（fetch/undici）做 JA3 指紋封鎖
 * （同 headers 下 curl 200、Node 403，與 AvBatch 2026-06 實測一致），
 * curl 的 OpenSSL 指紋可通過。本機必有 curl；Vercel 等無 curl 環境會
 * 直接丟錯，由呼叫端 fallback 到下一招。
 * 安全性：execFile + 參數陣列傳 URL，無 shell 字串插值。
 */
async function fetchViaCurl(url: string): Promise<{ html: string; status: number }> {
  const args = ['-sS', '--compressed', '-L', '--max-time', '45', '-w', '\n%{http_code}'];
  for (const [k, v] of Object.entries({ ...BROWSER_HEADERS, Referer: `${new URL(url).origin}/` })) {
    args.push('-H', `${k}: ${v}`);
  }
  args.push(url);
  const { stdout } = await execFileAsync('curl', args, {
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true,
    timeout: 45_000,
  });
  const cut = stdout.lastIndexOf('\n');
  return { html: stdout.slice(0, cut), status: Number(stdout.slice(cut + 1).trim()) };
}

type DetailPage = { $: cheerio.CheerioAPI; title: string; blocked: boolean };

/** 抓詳情頁，被擋就逐級降級：直連 → curl → Jina。 */
async function fetchDetailPage(url: string): Promise<DetailPage> {
  let { html, status } = await fetchDirect(url);
  let $ = cheerio.load(html);
  let title = parseTitle($);

  // 直連被 Cloudflare 擋下 → 先試 curl 子行程（繞 JA3 指紋封鎖，本機最可靠）
  if (looksBlocked(status, title)) {
    try {
      ({ html, status } = await fetchViaCurl(url));
      $ = cheerio.load(html);
      title = parseTitle($);
    } catch (curlError) {
      // 無 curl 的環境（如 Vercel）或 curl 也失敗 → 交給下一招
      console.warn('[POST /api/movies] curl 降級失敗:', (curlError as Error).message);
    }
  }

  // curl 也不行 → 改走 Jina reader 代理重抓
  if (looksBlocked(status, title)) {
    ({ html, status } = await fetchViaJina(url));
    $ = cheerio.load(html);
    title = parseTitle($);
  }
  return { $, title, blocked: looksBlocked(status, title) };
}

/** 其他站的網址先用番號找 Javrate；查無或任何一步失敗都回 null，改用原網址。 */
async function findJavratePage(code: string): Promise<{ url: string; page: DetailPage } | null> {
  try {
    const { html } = await fetchViaJina(getJavrateSearchUrl(code), 20_000);
    const match = parseJavrateSearchHtml(html, code);
    if (!match) return null;
    // Javrate 直連與 curl 都會被 Cloudflare 擋，直接走 Jina
    const detail = await fetchViaJina(match.url, 30_000);
    const $ = cheerio.load(detail.html);
    const title = parseTitle($);
    if (looksBlocked(detail.status, title)) return null;
    return { url: match.url, page: { $, title, blocked: false } };
  } catch (error) {
    console.warn(`[POST /api/movies] ${code} 查 Javrate 失敗，改用原網址:`, (error as Error).message);
    return null;
  }
}

export async function GET() {
  try {
    const movies = await listMovies();
    return NextResponse.json({ success: true, movies });
  } catch (error) {
    console.error('[GET /api/movies]', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = addMovieSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const identity = getManualMovieIdentity(parsed.data.url);
    const javrate = identity.source !== 'Javrate' && identity.code
      ? await findJavratePage(identity.code)
      : null;
    const url = javrate?.url ?? parsed.data.url;
    const source = javrate ? 'Javrate' : identity.source;

    const { $, title: pageTitle, blocked: metadataUnavailable } = javrate?.page ?? await fetchDetailPage(url);

    // 詳情頁被封鎖時仍可用網址中的番號建立收藏；避免把挑戰頁標題存進 DB。
    if (metadataUnavailable && !identity.code) {
      return NextResponse.json(
        { success: false, error: `${source} 詳情頁受保護，且網址無法辨識番號` },
        { status: 502 }
      );
    }

    // 去掉標題尾端的站名後綴（如「… | Javrate」），同時讓女優名落在標題結尾以利擷取
    const title = metadataUnavailable
      ? identity.code!
      : pageTitle.replace(/\s*[|｜]\s*(?:Javrate|Jable|MissAV|SupJav)\s*$/i, '').trim();

    let imageUrl = metadataUnavailable ? '' : $('meta[property="og:image"]').attr('content') || '';

    let code = 'UNKNOWN';
    // 改良後的 Regex: 支援多個連字號 (如 FC2-PPV-xxxxxx) 且 URL 匹配也支援不分大小寫
    const codeRegex = /[a-z0-9]+(?:-[a-z0-9]+)+/i;
    const urlRegex = /\/([a-z0-9]+(?:-[a-z0-9]+)+)[\/\?]?/i;

    const titleMatch = title.match(codeRegex);
    const urlMatch = url.match(urlRegex);

    if (identity.code) {
      code = identity.code;
    } else if (titleMatch) {
      code = titleMatch[0].toUpperCase();
    } else if (urlMatch) {
      code = urlMatch[1].toUpperCase();
    }

    if (!imageUrl) {
      if (source === 'Jable') {
        imageUrl = $('.video-img-box img').attr('src') || '';
      } else if (source === 'MissAV') {
        imageUrl = $('video').attr('poster') || '';
      } else if (source === 'SupJav') {
        // SupJav 無 og:image；詳情頁主圖在 .post-meta img.img（全尺寸）
        imageUrl = $('.post-meta img.img').attr('src') || '';
      }
    }

    // 詳情頁被擋（Vercel 無 curl、Jina 機房 IP 也被 CF 擋）→ 封面改走不在 CF 後面的 fourhoi CDN
    if (!imageUrl && (source === 'MissAV' || source === 'Jable')) {
      imageUrl = getFallbackCoverUrl(url, code);
    }

    // 詳情頁順手抽真實內容標籤（頁面已抓，幾乎零成本）
    let tags: string | null = null;
    const genres = extractTagsBySource(source, $);
    if (genres.length > 0) tags = JSON.stringify(genres);

    // 從結構化欄位抓女優名（比 regex 從標題猜可靠得多）
    const rawActress = extractActressBySource(source, $);
    const actress = canonicalizeActressName(rawActress) || rawActress;

    const result = await upsertMovieBySourcePriority({
      code,
      title,
      url,
      imageUrl,
      source,
      category: '使用者新增',
      tags,
      actress,
    }, { metadataUnavailable });

    const enrichment = await enrichPersistedMovie(result.movie, { source, url, metadataUnavailable }, {
      loadMetadata: async () => {
        const [persisted] = await db.select({ tags: movies.tags, actress: movies.actress }).from(movies)
          .where(eq(movies.code, result.movie.code)).limit(1);
        return { tags: persisted?.tags ?? null, actress: persisted?.actress ?? null };
      },
    });

    return NextResponse.json({
      success: true,
      movie: result.movie,
      outcome: result.outcome,
      enrichment,
    });
  } catch (error) {
    console.error('[POST /api/movies]', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    if (!code) return NextResponse.json({ success: false, error: 'Missing code' }, { status: 400 });
    await deleteMovie(code);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/movies]', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
