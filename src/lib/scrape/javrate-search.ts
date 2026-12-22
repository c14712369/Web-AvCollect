import * as cheerio from 'cheerio';

/** 番號正規化：去掉數字段前導零（MIDA-007 與 MIDA-7 視為同片）。 */
const normalizeCode = (code: string): string =>
  code.toUpperCase().replace(/^([A-Z0-9]+)-0+(\d+)/, '$1-$2');

export interface JavrateSearchResult {
  code: string;
  url: string;
  uncensored: boolean;
}

const JAVRATE_ORIGIN = 'https://www.javrate.com';

/**
 * 解析 Javrate 搜尋結果頁（/search/<番號>），只接受番號完全相符的影片。
 * 與 AvBatch 的 src/scrapers/javrate-search.ts 同步，改一邊要改另一邊。
 *
 * - -U（無碼流出）番號只接受標示「無碼」的結果，避免無碼片被換成有碼版。
 * - 不是搜尋結果頁（挑戰頁／錯誤頁）→ 丟錯，不可當成「查無此片」。
 */
export function parseJavrateSearchHtml(html: string, targetCode: string): JavrateSearchResult | null {
  const $ = cheerio.load(html);
  if (!$('title').first().text().includes('找到')) {
    throw new Error('Javrate 回傳的不是搜尋結果頁');
  }

  const wantUncensored = /-U$/i.test(targetCode);
  const target = normalizeCode(targetCode.replace(/-U$/i, ''));

  for (const el of $('a.movie-card-link[data-movie-code]').toArray()) {
    if (normalizeCode($(el).attr('data-movie-code') ?? '') !== target) continue;
    const href = $(el).attr('href') ?? '';
    if (!/^\/movie\/detail\/[0-9a-f-]+\.html$/i.test(href)) continue;
    const uncensored = $(el).closest('.mgn-item').find('.mgn-badge-type').text().includes('無碼');
    if (wantUncensored && !uncensored) continue;
    return { code: targetCode, url: `${JAVRATE_ORIGIN}${href}`, uncensored };
  }
  return null;
}

/** 某番號的 Javrate 搜尋頁網址（-U 是站內自訂後綴，查詢時去掉）。 */
export function getJavrateSearchUrl(code: string): string {
  return `${JAVRATE_ORIGIN}/search/${encodeURIComponent(code.replace(/-U$/i, ''))}`;
}
