import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import manifest from '../app/manifest';
import { config } from '../middleware';
import { APPLE_ICON, TAB_ICON, TAB_ICON_PNG } from './app-icons';

const publicFile = (url: string) => path.join(process.cwd(), 'public', url);
const needsLogin = (url: string) => new RegExp(`^${config.matcher[0]}$`).test(url);

const manifestIcons = manifest().icons ?? [];
const pngs = [
  ...manifestIcons.map((icon) => ({ url: icon.src, sizes: icon.sizes })),
  TAB_ICON_PNG,
  APPLE_ICON,
];

test('每張圖示都存在，且實際尺寸與宣告一致', async () => {
  for (const { url, sizes } of pngs) {
    assert.ok(existsSync(publicFile(url)), `缺少 public${url}`);
    const { width, height, format } = await sharp(publicFile(url)).metadata();
    assert.equal(format, 'png', url);
    assert.equal(`${width}x${height}`, sizes, url);
  }
  assert.ok(existsSync(publicFile(TAB_ICON.url)), `缺少 public${TAB_ICON.url}`);
});

test('manifest 具備可安裝所需的 192、512 與 maskable 圖示', () => {
  const has = (sizes: string, purpose: string) =>
    manifestIcons.some((icon) => icon.sizes === sizes && icon.purpose === purpose);
  assert.ok(has('192x192', 'any'));
  assert.ok(has('512x512', 'any'));
  assert.ok(has('512x512', 'maskable'));
});

test('圖示與 manifest 不需登入就能讀取，一般頁面仍需登入', () => {
  for (const url of [...pngs.map((p) => p.url), TAB_ICON.url, '/manifest.webmanifest']) {
    assert.equal(needsLogin(url), false, url);
  }
  assert.equal(needsLogin('/settings'), true);
});

test('iOS 圖示與 maskable 圖示不透明，避免出現黑邊', async () => {
  for (const url of [APPLE_ICON.url, '/icon-maskable-512.png']) {
    assert.ok(existsSync(publicFile(url)), `缺少 public${url}`);
    assert.equal((await sharp(publicFile(url)).stats()).isOpaque, true, url);
  }
});
