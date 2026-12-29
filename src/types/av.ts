import type { MatchBreakdown, MatchTier } from '@/lib/taste/core';

export interface Movie {
  code: string;
  title: string;
  url: string;
  imageUrl: string;
  source: string;
  category: string;
  /** 寫入收藏牆的時間（ISO 8601）；用於「新增時間」排序。 */
  addedAt?: string;
  releaseDate?: string | null; // ISO YYYY-MM-DD
  maker: string;
  /** 影片牆清單不附（前端沒有用到，省傳輸量）。 */
  themes?: string[];
  actress?: string | null;
  /** 口味契合度 0–100（由收藏 + 手動清單即時計算）。 */
  matchScore?: number;
  /** 契合度分級。 */
  matchTier?: MatchTier;
  /** 命中原因（女優/廠商/標籤）；low 分級不顯示，清單不附。 */
  matchReasons?: string[];
  /** 評分明細；影片牆清單不附。 */
  matchBreakdown?: MatchBreakdown;
}
