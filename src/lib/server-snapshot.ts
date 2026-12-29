/** 伺服器首屏已讀好的資料與讀取時間。 */
export interface ServerSnapshot<T> {
  data: T;
  loadedAt: number;
}

/**
 * 轉成 React Query 的初始資料，省掉首屏後的重複抓取。
 * 帶上讀取時間：從瀏覽器歷史返回的舊頁面會被判定過期並立即重抓，不會把舊資料當成剛讀的。
 */
export const seedQuery = <T>(snapshot?: ServerSnapshot<T>) =>
  snapshot ? { initialData: snapshot.data, initialDataUpdatedAt: snapshot.loadedAt } : {};
