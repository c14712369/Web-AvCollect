import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countActressAppearances, getActressVariants, matchActress, canonicalizeActressName } from './actress-matcher';
import { ACTRESS_NAME_MAP, countMoviesByActress, createActressFinder, isActressInMovie, listActressNames } from './actress-matcher';

// 收藏限定的女優下拉選項來自收藏片的 actress 欄位切割，
// 因此「同字串自比對」必須恆為 true，否則篩選必定零結果。

test('含全形括號的別名格式可比對（收藏限定下拉案例）', () => {
  assert.equal(matchActress('善場まみ（茉城ねね）', '善場まみ（茉城ねね）'), true);
});

test('U+9632 之後的常用漢字可比對（高、香等）', () => {
  assert.equal(matchActress('高橋聖子', '高橋聖子'), true);
  assert.equal(matchActress('香月りお', '香月りお'), true);
});

test('含片假名長音「ー」的名字可比對', () => {
  assert.equal(matchActress('ローラ', 'ローラ'), true);
});

test('一般 CJK 名字與譯名變體維持可比對（回歸）', () => {
  assert.equal(matchActress('明里紬', '明里つむぎ 主演作品'), true);
  assert.equal(matchActress('三上悠亞', '三上悠亜'), true);
});

test('英文變體維持單字邊界防護（回歸）', () => {
  assert.equal(matchActress('坂道みる', 'featuring miru today'), true);
  assert.equal(matchActress('坂道みる', 'miruku drink'), false);
});

test('目標為空字串時回傳 false（回歸）', () => {
  assert.equal(matchActress('明里紬', ''), false);
});

// 下拉選單計數必須與 matchActress 篩選同一套歸一邏輯，
// 否則會出現「選單顯示 1 部、實際篩出 16 部」的不一致。

test('計數：大小寫不同的同名合併為一個選項，取多數寫法當顯示名', () => {
  assert.deepEqual(
    countActressAppearances(['miru', 'Miru', 'miru']),
    { miru: 3 }
  );
});

test('計數：譯名變體（miru／坂道みる／坂道美琉）合併為同一人', () => {
  const counts = countActressAppearances(['坂道みる', 'miru', '坂道美琉']);
  const entries = Object.entries(counts);
  assert.equal(entries.length, 1);
  assert.equal(entries[0][1], 3);
});

test('計數：不同女優不互相合併', () => {
  assert.deepEqual(
    countActressAppearances(['明里紬', '高橋聖子', '明里紬']),
    { '明里紬': 2, '高橋聖子': 1 }
  );
});

test('計數：多人欄位切割後分別計數，空值忽略', () => {
  assert.deepEqual(
    countActressAppearances(['明里紬 高橋聖子', null, undefined, '', '明里紬']),
    { '明里紬': 2, '高橋聖子': 1 }
  );
});

test('listActressNames：括號內的別名/讀音視為同一人，不拆成另一位女優，並保留英文姓名完整度', () => {
  assert.deepEqual(listActressNames('松本一香 (松本いちか)'), ['松本一香']);
  assert.deepEqual(listActressNames('小野六花、三田真鈴'), ['小野六花', '三田真鈴']);
  assert.deepEqual(listActressNames('天然美月（天然みづき） 伊藤舞雪'), ['天然美月', '伊藤舞雪']);
  assert.deepEqual(listActressNames('Rae Lil Black'), ['Rae Lil Black']);
  assert.deepEqual(listActressNames(null), []);
});

test('countActressAppearances：括號別名不另成一位女優', () => {
  const counts = countActressAppearances(['松本一香 (松本いちか)', '松本一香']);
  assert.equal(Object.keys(counts).some((k) => k.includes('(') || k.includes('（')), false);
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 2);
});

test('canonicalizeActressName：將異體字/假名/舊藝名與括號別名統一為標準藝名', () => {
  assert.equal(canonicalizeActressName('河北彩花'), '河北彩伽');
  assert.equal(canonicalizeActressName('香水じゅん'), '香水純');
  assert.equal(canonicalizeActressName('松本一香 (松本いちか)'), '松本一香');
  assert.equal(canonicalizeActressName('逢沢みゆ、桜空もも'), '逢澤美優、櫻空桃');
  assert.equal(canonicalizeActressName(null), null);
});

// 2026-12-29：按一次愛心，「收藏限定」畫面會重算 214 位女優 × 1151 部片，
// 每次比對都重建整份譯名對照，主執行緒卡住約 13 秒。
test('matchActress：收藏限定的整批比對量不可卡住畫面', () => {
  const names = Array.from({ length: 200 }, (_, i) => `測試女優${i}`);
  const titles = Array.from({ length: 1000 }, (_, i) => `作品標題 ${i} 明里つむぎ`);
  const startedAt = performance.now();
  for (const name of names) for (const title of titles) matchActress(name, title);
  const elapsed = performance.now() - startedAt;
  // 修正前約 5 秒以上、修正後數十毫秒；門檻留寬，避免慢機器誤報。
  assert.ok(elapsed < 1000, `200×1000 次比對耗時 ${Math.round(elapsed)}ms`);
});

test('getActressVariants：改動回傳陣列不會污染後續比對', () => {
  const first = getActressVariants('明里紬');
  const expected = [...first];
  first.length = 0;
  assert.deepEqual(getActressVariants('明里紬'), expected);
  assert.equal(matchActress('明里紬', '明里つむぎ'), true);
});

test('isActressInMovie：女優欄位或標題任一命中即算', () => {
  const byActress = { actress: '明里つむぎ', title: '作品' };
  const byTitle = { actress: null, title: '作品 明里つむぎ' };
  const none = { actress: '高橋聖子', title: '作品' };
  assert.equal(isActressInMovie('明里紬', byActress), true);
  assert.equal(isActressInMovie('明里紬', byTitle), true);
  assert.equal(isActressInMovie('明里紬', none), false);
  assert.equal(isActressInMovie('高橋聖子', none), true);
});

// 索引法是 matchActress 的加速版，兩者規則一旦分歧，選單片數就會和篩選結果對不上。
test('createActressFinder：對照表全部名字 × 全部譯名，結果與逐一 matchActress 相同', () => {
  const names = [...Object.keys(ACTRESS_NAME_MAP), 'miru', 'Rae Lil Black'];
  const texts = [
    ...Object.values(ACTRESS_NAME_MAP).flat().map((n) => `作品 ${n} 主演`),
    'featuring miru today', 'miruku drink', 'RAE  LIL BLACK 特集', '三上悠亜、明里つむぎ 共演', '',
  ];
  const find = createActressFinder(names);
  for (const text of texts) {
    assert.deepEqual([...find(text)].sort(), names.filter((n) => matchActress(n, text)).sort(), text);
  }
});

test('countMoviesByActress：欄位與標題同時命中只算一部，0 部不列出', () => {
  assert.deepEqual(
    countMoviesByActress(['明里紬', '明里紬', '高橋聖子'], [
      { actress: '明里つむぎ', title: '明里紬 作品' },
      { actress: null, title: '明里つむぎ 作品' },
    ]),
    { 明里紬: 2 }
  );
});
