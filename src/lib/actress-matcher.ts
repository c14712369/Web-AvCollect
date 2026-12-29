/**
 * 常見知名中日女優名字對照表。
 * 用於將中文譯名與官網日文/假名相互對照比對。
 */
export const ACTRESS_NAME_MAP: Record<string, string[]> = {
  '三上悠亞': ['三上悠亜'],
  '吉澤明步': ['吉沢明歩'],
  '桃乃木香奈': ['桃乃木かな', '桃乃木香奈'],
  '深田詠美': ['深田えいみ', '深田詠美'],
  '葵司': ['葵つかさ', '葵司'],
  '葵伊吹': ['葵いぶき', '葵伊吹'],
  '葵いぶき': ['葵いぶき', '葵伊吹'],
  '篠崎沙帆': ['篠崎沙帆', '筱崎沙帆'],
  '相澤南': ['相沢みなみ', '相澤南', '相泽南'],
  '高橋聖子': ['高橋しょう子', '高橋聖子'],
  '河北彩花': ['河北彩花', '河北彩伽'],
  '河北彩伽': ['河北彩伽', '河北彩花'],
  '天海翼': ['天海つばさ', '天海翼'],
  '波多野結衣': ['波多野結衣'],
  '大槻響': ['大槻ひびき', '大槻響'],
  '小宵虎南': ['小宵こなん', '小宵虎南'],
  '山手梨愛': ['山手りあ', '山手梨愛'],
  '八掛海': ['八掛うみ', '八掛海'],
  '美谷朱里': ['美谷朱里'],
  '石原希望': ['石原希望'],
  '伊藤舞雪': ['伊藤舞雪'],
  '櫻空桃': ['桜空もも', '櫻空桃'],
  '明里紬': ['明里つむぎ', '明里紬'],
  '本庄鈴': ['本庄鈴'],
  '香水純': ['香水じゅん', '香水純'],
  '七澤米亞': ['七沢みあ', '七澤米亞', '七澤美亞', '七澤みあ', '七泽美亚'],
  '七澤美亞': ['七沢みあ', '七澤米亞', '七澤美亞', '七澤みあ', '七泽美亚'],
  '二宮沙樹': ['二宮さき', '二宮沙樹'],
  '唯井真尋': ['唯井まひろ', '唯井真尋'],
  '涼森玲夢': ['涼森れむ', '涼森玲夢'],
  '坂道みる': ['miru', '坂道みる', '坂道美琉'],
  '神宮寺奈緒': ['神宮寺ナオ', '神宮寺奈緒', '神宫寺奈緒'],
  '架乃由羅': ['架乃ゆら', '架乃由羅'],
  '古川伊織': ['古川いおり', '古川伊織'],
  '楓可憐': ['楓カレン', '楓可憐', '枫可怜'],
  '愛才莉亞': ['愛才りあ', '愛才リア', '愛才莉亞', '爱才莉亚'],
  '明日葉三葉': ['明日葉みつは', '明日葉三葉', '明日叶三叶'],
  '小湊四葉': ['小湊よつば', '小湊四葉', '小凑四叶', '小湊よつ葉'],
  '松本一香': ['松本いちか', '松本一香'],
  '初美菜乃花': ['初美なのか', '初美菜乃花'],
  '淺野心': ['浅野こころ', '淺野心', '浅野心', '淺野こころ'],
  '白桃花': ['白桃はな', '白桃花'],
  '時田亞美': ['時田あみ', '時田亞美', '时田亚美'],
  '井上桃': ['井上もも', '井上桃'],
  '純白彩永': ['純白さえ', '純白彩永', '纯白彩永'],
  '鳳美優': ['鳳みゆ', '鳳美優', '凤美优'],
  '逢澤美優': ['逢沢みゆ', '逢澤美優', '逢泽美优', '逢澤みゆ'],
  '藍芽美月': ['藍芽みづき', '藍芽みずき', '藍芽美月', '蓝芽美月'],
  '百永紗里奈': ['百永さりな', '百永紗里奈', '百永纱里奈'],
  '善場麻美': ['善場まみ', '善場麻美', '善场麻美'],
  '白峰美羽': ['白峰ミウ', '白峰美羽'],
  '輝星綺羅': ['輝星きら', '輝星綺羅', '辉星绮罗'],
  '三葉千春': ['三葉ちはる', '三葉千春', '三叶千春'],
  '花狩舞': ['花狩まい', '花狩舞'],
  '森日向子': ['森ひなこ', '森日向子'],
  '紗倉真菜': ['紗倉まな', '紗倉真菜', '纱仓真菜', '紗倉真奈'],
  '柴崎春': ['柴崎はる', '柴崎春'],
  '柏木小夏': ['柏木こなつ', '柏木小夏'],
  '青空光': ['青空ひかり', '青空光'],
  '翼舞': ['つばさ舞', '翼舞'],
  '來棲唯希': ['来栖唯希', '來棲唯希', '来栖ゆいき'],
  '山岸綺花': ['山岸あや花', '山岸綺花', '山岸绮花'],
  '日向夏': ['日向なつ', '日嚮なつ', '日向夏', 'ひなたなつ'],
  '瀨戶環奈': ['瀬戸環奈', '瀨戶環奈', '濑户环奈', '瀬户环奈'],
};

/**
 * 將中文漢字中的繁體/簡體字轉換成日文漢字。
 * 例如：亞 -> 亜, 澤 -> 沢 等。
 */
export function toJapaneseKanji(name: string): string {
  const map: Record<string, string> = {
    '亞': '亜', '亚': '亜',
    '澤': '沢', '泽': '沢',
    '步': '歩',
    '條': '条', '条': '条',
    '繪': '絵', '绘': '絵',
    '櫻': '桜', '樱': '桜',
    '實': '実', '实': '実',
    '鄉': '郷', '乡': '郷',
    '廣': '広', '广': '広',
    '齊': '斉', '齐': '斉',
    '齋': '斎', '斋': '斎',
    '瀧': '滝', '泷': '滝',
    '濱': '浜', '滨': '浜',
    '澀': '渋', '涩': '渋',
    '龍': '竜', '龙': '竜',
    '體': '体',
    '國': '国',
    '藝': '芸',
    '宫': '宮',
    '纱': '紗', '仓': '倉',
    '濑': '瀬', '瀨': '瀬',
    '户': '戸', '戶': '戸',
    '结': '結',
  };
  return name.split('').map(char => map[char] || char).join('');
}

function buildActressVariants(prefName: string): string[] {
  const list = [prefName, toJapaneseKanji(prefName)];
  const upperPref = prefName.toUpperCase().trim();
  
  // 查找譯名對照表
  if (ACTRESS_NAME_MAP[prefName]) {
    list.push(...ACTRESS_NAME_MAP[prefName]);
  }
  
  // 反向查找
  for (const [zh, jpList] of Object.entries(ACTRESS_NAME_MAP)) {
    if (zh.toUpperCase() === upperPref || jpList.some(jp => jp.toUpperCase() === upperPref)) {
      list.push(zh, ...jpList);
    }
  }
  
  return Array.from(new Set(list.map(s => s.toLowerCase().trim()).filter(Boolean)));
}

interface CompiledActress {
  variants: readonly string[];
  /** 中日文變體：子字串比對。 */
  substrings: readonly string[];
  /** 英文變體：需有單字邊界。 */
  patterns: readonly RegExp[];
}

/**
 * 每個名字的變體與比對器只建一次。對照表是常數，結果永遠不變；
 * 影片牆一次重算就有數十萬次比對，逐次重建會讓畫面卡住十幾秒。
 */
const compiledActresses = new Map<string, CompiledActress>();

function compileActress(prefName: string): CompiledActress {
  const cached = compiledActresses.get(prefName);
  if (cached) return cached;

  const variants = buildActressVariants(prefName);
  // 只有純 ASCII（英文名）需要單字邊界防護；
  // CJK/假名/長音/全形符號等一律用子字串比對（\b 在非 ASCII 字元旁永遠不成立）
  const isAscii = (variant: string) => /^[\x00-\x7F]+$/.test(variant);
  const substrings = variants.filter((v) => !isAscii(v));
  const patterns = variants.filter(isAscii).map((variant) => {
    const escaped = variant.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    return new RegExp('\\b' + escaped.replace(/\s+/g, '\\s+') + '\\b', 'i');
  });

  const compiled: CompiledActress = { variants, substrings, patterns };
  compiledActresses.set(prefName, compiled);
  return compiled;
}

/**
 * 取得一位女優的所有中日文變體（小寫且已去空格）。
 * 回傳複本，呼叫端可自由排序或修改。
 */
export function getActressVariants(prefName: string): string[] {
  return [...compileActress(prefName).variants];
}

/** actress 欄位的多人切割規則（與收藏限定下拉、喜愛女優篩選共用）。 */
export const ACTRESS_SPLIT_REGEX = /[\s,，、・]+/;

/**
 * 將多個 actress 欄位切割後，以中日變體歸一分組計數。
 * 回傳 { 顯示名: 出現次數 }；同一人的不同寫法（大小寫/譯名）合併為一組，
 * 顯示名取該組出現最多的原始寫法。計數邏輯必須與 matchActress 的歸一規則一致，
 * 否則下拉選單數字會與實際篩選結果不符。
 */
export function countActressAppearances(
  actressFields: (string | null | undefined)[]
): Record<string, number> {
  const groups = new Map<string, { total: number; forms: Map<string, number> }>();

  for (const field of actressFields) {
    if (!field) continue;
    // 括號內是別名/讀音，同一人不另計（listActressNames 已處理）
    for (const raw of listActressNames(field)) {
      const form = raw.trim();
      if (!form) continue;
      const key = getActressVariants(form).sort().join('|');
      let group = groups.get(key);
      if (!group) {
        group = { total: 0, forms: new Map() };
        groups.set(key, group);
      }
      group.total += 1;
      group.forms.set(form, (group.forms.get(form) || 0) + 1);
    }
  }

  const counts: Record<string, number> = {};
  for (const group of groups.values()) {
    let label = '';
    let best = -1;
    for (const [form, n] of group.forms) {
      if (n > best) {
        label = form;
        best = n;
      }
    }
    const canonicalLabel = CANONICAL_ACTRESS_MAP[label] || label;
    counts[canonicalLabel] = (counts[canonicalLabel] || 0) + group.total;
  }
  return counts;
}

/**
 * 比對喜愛女優名與目標字串（標題/主演欄位等），支援中日變體與英文單字邊界防護。
 */
export function matchActress(prefName: string, targetText: string): boolean {
  if (!prefName || !targetText) return false;
  const targetLower = targetText.toLowerCase();
  const { substrings, patterns } = compileActress(prefName);
  return substrings.some((v) => targetLower.includes(v)) || patterns.some((p) => p.test(targetLower));
}

interface ActressSearchable {
  actress?: string | null;
  title: string;
}

/** 這部片（女優欄位或標題）是否有該女優。 */
export function isActressInMovie(name: string, movie: ActressSearchable): boolean {
  return (!!movie.actress && matchActress(name, movie.actress)) || matchActress(name, movie.title);
}

/**
 * 一次找出文字裡出現名單中的哪些女優，命中規則與 matchActress 完全相同。
 * 變體依首字建索引，每段文字只掃一遍；名單再長也不會變成「女優 × 影片」逐一比對。
 */
export function createActressFinder(names: readonly string[]) {
  const byFirstChar = new Map<string, { variant: string; name: string }[]>();
  const patterns: { pattern: RegExp; name: string }[] = [];
  for (const name of new Set(names)) {
    if (!name) continue;
    const compiled = compileActress(name);
    for (const variant of compiled.substrings) {
      const bucket = byFirstChar.get(variant[0]);
      if (bucket) bucket.push({ variant, name });
      else byFirstChar.set(variant[0], [{ variant, name }]);
    }
    for (const pattern of compiled.patterns) patterns.push({ pattern, name });
  }

  return (text: string | null | undefined, found: Set<string> = new Set()): Set<string> => {
    if (!text) return found;
    const lower = text.toLowerCase();
    for (let i = 0; i < lower.length; i++) {
      for (const { variant, name } of byFirstChar.get(lower[i]) ?? []) {
        if (lower.startsWith(variant, i)) found.add(name);
      }
    }
    for (const { pattern, name } of patterns) {
      if (pattern.test(lower)) found.add(name);
    }
    return found;
  };
}

/** 名單中每位女優各有幾部片（女優欄位或標題命中），0 部的不列出。 */
export function countMoviesByActress(
  names: readonly string[],
  movies: readonly ActressSearchable[]
): Record<string, number> {
  const find = createActressFinder(names);
  const counts: Record<string, number> = {};
  for (const movie of movies) {
    for (const name of find(movie.title, find(movie.actress))) counts[name] = (counts[name] ?? 0) + 1;
  }
  return counts;
}

/** 結構化女優欄位 → 女優名清單；括號內的別名/讀音（如「松本一香 (松本いちか)」）視為同一人。 */
export function listActressNames(actress: string | null | undefined): string[] {
  if (!actress) return [];
  const cleaned = actress.replace(/\s*[（(][^）)]*[）)]/g, '').trim();
  if (!cleaned) return [];
  // 若為純英文字串且不含標點分隔（逗號、頓號等），保留完整英文姓名（如 "Rae Lil Black"）
  if (/^[A-Za-z0-9\s.'-]+$/.test(cleaned) && !/[,/|]/.test(cleaned)) {
    return [cleaned];
  }
  const names = cleaned
    .split(ACTRESS_SPLIT_REGEX)
    .map((a) => a.trim())
    .filter(Boolean);
  return Array.from(new Set(names));
}

/** 異體字/假名/舊藝名至官方標準藝名的映射表 */
export const CANONICAL_ACTRESS_MAP: Record<string, string> = {
  '河北彩花': '河北彩伽',
  '香水じゅん': '香水純',
  '香水纯': '香水純',
  '桜空もも': '櫻空桃',
  '樱空桃': '櫻空桃',
  '相沢みなみ': '相澤南',
  '相泽南': '相澤南',
  '松本いちか': '松本一香',
  '坂道みる': 'miru',
  '坂道美琉': 'miru',
  '三上悠亜': '三上悠亞',
  '三上悠亚': '三上悠亞',
  '吉沢明歩': '吉澤明步',
  '吉泽明步': '吉澤明步',
  '桃乃木かな': '桃乃木香奈',
  '深田えいみ': '深田詠美',
  '深田咏美': '深田詠美',
  '葵つかさ': '葵司',
  '葵伊吹': '葵いぶき',
  '高橋しょう子': '高橋聖子',
  '高桥圣子': '高橋聖子',
  '天海つばさ': '天海翼',
  '波多野结衣': '波多野結衣',
  '大槻ひびき': '大槻響',
  '大槻响': '大槻響',
  '小宵こなん': '小宵虎南',
  '山手りあ': '山手梨愛',
  '山手梨爱': '山手梨愛',
  '八掛うみ': '八掛海',
  '明里つむぎ': '明里紬',
  '本庄铃': '本庄鈴',
  '七沢みあ': '七澤美亞',
  '七澤米亞': '七澤美亞',
  '七泽美亚': '七澤美亞',
  '二宮さき': '二宮沙樹',
  '二宫沙树': '二宮沙樹',
  '唯井まひろ': '唯井真尋',
  '唯井真寻': '唯井真尋',
  '涼森れむ': '涼森玲夢',
  '凉森玲梦': '涼森玲夢',
  '神宮寺ナオ': '神宮寺奈緒',
  '神宫寺奈绪': '神宮寺奈緒',
  '神宫寺奈緒': '神宮寺奈緒',
  '架乃ゆら': '架乃由羅',
  '架乃由罗': '架乃由羅',
  '古川いおり': '古川伊織',
  '古川伊织': '古川伊織',
  '紗倉まな': '紗倉真菜',
  '纱仓真菜': '紗倉真菜',
  '楓カレン': '楓可憐',
  '枫可怜': '楓可憐',
  '愛才りあ': '愛才莉亞',
  '愛才リア': '愛才莉亞',
  '爱才莉亚': '愛才莉亞',
  '明日葉みつは': '明日葉三葉',
  '明日叶三叶': '明日葉三葉',
  '小湊よつば': '小湊四葉',
  '小湊よつ葉': '小湊四葉',
  '小凑四叶': '小湊四葉',
  '初美なのか': '初美菜乃花',
  '浅野こころ': '淺野心',
  '浅野心': '淺野心',
  '白桃はな': '白桃花',
  '時田あみ': '時田亞美',
  '时田亚美': '時田亞美',
  '井上もも': '井上桃',
  '純白さえ': '純白彩永',
  '纯白彩永': '純白彩永',
  '鳳みゆ': '鳳美優',
  '凤美优': '鳳美優',
  '逢沢みゆ': '逢澤美優',
  '逢泽美优': '逢澤美優',
  '逢澤みゆ': '逢澤美優',
  '藍芽みづき': '藍芽美月',
  '藍芽みずき': '藍芽美月',
  '蓝芽美月': '藍芽美月',
  '百永さりな': '百永紗里奈',
  '百永纱里奈': '百永紗里奈',
  '善場まみ': '善場麻美',
  '善场麻美': '善場麻美',
  '白峰ミウ': '白峰美羽',
  '輝星きら': '輝星綺羅',
  '辉星绮罗': '輝星綺羅',
  '三葉ちはる': '三葉千春',
  '三叶千春': '三葉千春',
  '花狩まい': '花狩舞',
  '森ひなこ': '森日向子',
  '柴崎はる': '柴崎春',
  '柏木こなつ': '柏木小夏',
  '青空ひかり': '青空光',
  'つばさ舞': '翼舞',
  '来栖ゆいき': '來棲唯希',
  '来栖唯希': '來棲唯希',
  '山岸あや花': '山岸綺花',
  '山岸绮花': '山岸綺花',
  '日向なつ': '日向夏',
  '日嚮なつ': '日向夏',
  'ひなたなつ': '日向夏',
  '瀬戸環奈': '瀨戶環奈',
  '濑户环奈': '瀨戶環奈',
  '瀬户环奈': '瀨戶環奈',
  '石川美緒': '石川澪',
};

/**
 * 將女優名欄位正規化為統一標準藝名。
 * 支援多位女優（以頓號串接），去除括號別名，並將假名/舊藝名/異體字轉為標準中文藝名。
 */
export function canonicalizeActressName(actress: string | null | undefined): string | null {
  if (!actress) return null;
  const list = listActressNames(actress);
  if (list.length === 0) return null;
  const canonicalList = list.map((name) => CANONICAL_ACTRESS_MAP[name] || name);
  const unique = Array.from(new Set(canonicalList));
  return unique.length > 0 ? unique.join('、') : null;
}
