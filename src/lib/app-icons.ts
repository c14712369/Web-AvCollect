/**
 * App 圖示的唯一來源：manifest（Android／桌面安裝）與 layout（分頁圖示、iOS 主畫面）共用。
 * 檔案放在 public/，檔名必須以 `icon` 開頭——middleware 只對這個前綴免登入，
 * 而瀏覽器與 iOS 抓圖示時不一定帶登入 Cookie。
 */
export const MANIFEST_ICONS = [
  { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
] as const;

export const TAB_ICON = { url: '/icon.svg', type: 'image/svg+xml' } as const;

export const TAB_ICON_PNG = { url: '/icon-48.png', sizes: '48x48', type: 'image/png' } as const;

/** iOS 會自己裁圓角，所以這張是滿版、不透明 */
export const APPLE_ICON = { url: '/icon-apple-180.png', sizes: '180x180', type: 'image/png' } as const;
