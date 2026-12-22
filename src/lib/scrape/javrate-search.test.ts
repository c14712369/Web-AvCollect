import test from 'node:test';
import assert from 'node:assert/strict';
import { getJavrateSearchUrl, parseJavrateSearchHtml } from './javrate-search';

const card = (code: string, id: string, type: string) => `
  <div class="mgn-item"><div class="mgn-picture">
    <a href="/movie/detail/${id}.html" class="movie-card-link" data-movie-code="${code}"></a></div>
    <span class="mgn-badge mgn-badge-year">2026</span><span class="mgn-badge mgn-badge-type">${type}</span></div>`;
const page = (body: string) => `<html><head><title>x找到 - 1部A片 | </title></head><body>${body}</body></html>`;

test('Javrate 搜尋：番號完全相符才算命中，前導零視為同番號', () => {
  const html = page(card('START-6860', 'aaaa-1', '有碼') + card('START-686', 'bbbb-2', '有碼'));
  assert.equal(parseJavrateSearchHtml(html, 'START-686')?.url, 'https://www.javrate.com/movie/detail/bbbb-2.html');
  assert.equal(parseJavrateSearchHtml(html, 'START-0686')?.url, 'https://www.javrate.com/movie/detail/bbbb-2.html');
  assert.equal(parseJavrateSearchHtml(html, 'START-68'), null);
});

test('Javrate 搜尋：-U 只接受無碼結果', () => {
  assert.equal(parseJavrateSearchHtml(page(card('PRED-858', 'aaaa-1', '有碼')), 'PRED-858-U'), null);
  const both = page(card('PRED-858', 'aaaa-1', '有碼') + card('PRED-858', 'bbbb-2', '無碼'));
  assert.deepEqual(parseJavrateSearchHtml(both, 'PRED-858-U'), {
    code: 'PRED-858-U', url: 'https://www.javrate.com/movie/detail/bbbb-2.html', uncensored: true,
  });
});

test('Javrate 搜尋：查無此片回 null，挑戰頁／錯誤頁丟錯而非當成查無', () => {
  assert.equal(parseJavrateSearchHtml('<title>ssis-531找到 -  | </title>', 'SSIS-531'), null);
  assert.throws(() => parseJavrateSearchHtml('<title>Just a moment...</title>', 'SSIS-531'));
  assert.throws(() => parseJavrateSearchHtml('', 'SSIS-531'));
});

test('Javrate 搜尋網址去掉 -U 後綴', () => {
  assert.equal(getJavrateSearchUrl('PRED-858-U'), 'https://www.javrate.com/search/PRED-858');
});
