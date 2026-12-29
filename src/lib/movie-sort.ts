import type { Movie } from '@/types/av';

export type SortOption = 'added' | 'actress' | 'maker';
export type SortDirection = 'asc' | 'desc';

/** 共用同一個 collator；localeCompare 帶 locale 每次都要重新解析，千筆排序會明顯變慢。 */
const collator = new Intl.Collator('zh-Hant');

const compareText = (left: string, right: string, direction: SortDirection) => {
  const result = collator.compare(left, right);
  return direction === 'asc' ? result : -result;
};

/** ISO 8601 字串直接比大小即為時間先後，不需語系排序。 */
const compareIso = (left: string, right: string, direction: SortDirection) => {
  const result = left < right ? -1 : left > right ? 1 : 0;
  return direction === 'asc' ? result : -result;
};

/** 影片牆排序：沒有對應欄位的項目始終排在最後。 */
export function sortMovies(movies: Movie[], option: SortOption, direction: SortDirection): Movie[] {
  return [...movies].sort((left, right) => {
    if (option === 'added') {
      const leftDate = left.addedAt ?? '';
      const rightDate = right.addedAt ?? '';
      if (!leftDate && !rightDate) return 0;
      if (!leftDate) return 1;
      if (!rightDate) return -1;
      return compareIso(leftDate, rightDate, direction);
    }

    const leftValue = option === 'actress' ? left.actress ?? '' : left.maker;
    const rightValue = option === 'actress' ? right.actress ?? '' : right.maker;
    if (!leftValue && !rightValue) return 0;
    if (!leftValue) return 1;
    if (!rightValue) return -1;
    return compareText(leftValue, rightValue, direction);
  });
}
