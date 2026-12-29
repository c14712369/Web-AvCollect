import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { COVER_MAX_WIDTH, optimizeCover } from './cover-image';

/** 雜訊圖：壓不小，確保超過「小圖原樣放行」的門檻。 */
const noiseJpeg = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: '#000', noise: { type: 'gaussian', mean: 128, sigma: 40 } } })
    .jpeg({ quality: 95 })
    .toBuffer();

test('大封面縮到卡片寬度並轉 WebP，體積變小', async () => {
  const original = await noiseJpeg(1200, 800);
  const result = await optimizeCover(original, 'image/jpeg');
  const meta = await sharp(result.body).metadata();
  assert.equal(result.contentType, 'image/webp');
  assert.equal(meta.width, COVER_MAX_WIDTH);
  assert.ok(result.body.byteLength < original.byteLength);
});

test('小圖原樣放行，不重壓以免畫質再損', async () => {
  const original = await noiseJpeg(60, 40);
  const result = await optimizeCover(original, 'image/jpeg');
  assert.equal(result.contentType, 'image/jpeg');
  assert.equal(result.body, original);
});

test('壞圖或轉檔失敗時回原圖，不讓封面消失', async () => {
  const broken = Buffer.alloc(200 * 1024, 7);
  const result = await optimizeCover(broken, 'image/jpeg');
  assert.equal(result.contentType, 'image/jpeg');
  assert.equal(result.body, broken);
  assert.equal(result.verified, false);
});

test('GIF 等非靜態封面格式不轉檔', async () => {
  const gif = Buffer.alloc(200 * 1024, 7);
  assert.equal((await optimizeCover(gif, 'image/gif')).body, gif);
});

test('動態 WebP 不轉檔，避免只剩第一格', async () => {
  const frame = await noiseJpeg(400, 300);
  const animated = await sharp([frame, await noiseJpeg(400, 300)], { join: { animated: true } }).webp({ quality: 100 }).toBuffer();
  assert.ok(animated.byteLength > 60 * 1024);
  assert.equal((await optimizeCover(animated, 'image/webp')).body, animated);
});
