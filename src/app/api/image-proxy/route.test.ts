import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import sharp from 'sharp';
import { GET } from './route';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** 依序回傳假回應，並記下實際連了哪些網址。 */
const stubFetch = (...responses: Response[]): string[] => {
  const visited: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request) => {
    visited.push(String(input));
    const next = responses.shift();
    assert.ok(next, `多餘的連線：${String(input)}`);
    return next;
  }) as typeof fetch;
  return visited;
};

const proxy = (target = 'https://fourhoi.com/a/cover.jpg') =>
  GET(new Request(`http://localhost/api/image-proxy?url=${encodeURIComponent(target)}`));

const jpeg = async () =>
  new Uint8Array(await sharp({ create: { width: 40, height: 30, channels: 3, background: '#345' } }).jpeg().toBuffer());

test('正常封面可長期快取，且禁止瀏覽器自行猜測類型', async () => {
  stubFetch(new Response(await jpeg(), { headers: { 'content-type': 'image/jpeg' } }));
  const res = await proxy();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
  assert.match(res.headers.get('cache-control') ?? '', /s-maxage=\d+/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('圖床沒給或給錯 Content-Type 時，以檔頭判斷實際格式', async () => {
  stubFetch(new Response(await jpeg(), { headers: { 'content-type': 'application/octet-stream' } }));
  const res = await proxy();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
});

for (const [name, body, type] of [
  ['HTML 錯誤頁', '<html><script>1</script></html>', 'text/html'],
  ['偽裝成 JPEG 的錯誤頁', '<html>blocked</html>', 'image/jpeg'],
  ['可夾帶腳本的 SVG', '<svg xmlns="http://www.w3.org/2000/svg"/>', 'image/svg+xml'],
  ['空回應', '', 'image/jpeg'],
] as const) {
  test(`${name}：不轉送、不快取`, async () => {
    stubFetch(new Response(body, { headers: { 'content-type': type } }));
    const res = await proxy();
    assert.equal(res.status, 502);
    assert.equal(res.headers.get('cache-control'), 'no-store');
  });
}

test('SSRF：白名單圖床轉址到內網時不跟過去', async () => {
  const visited = stubFetch(new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/latest' } }));
  const res = await proxy();
  assert.equal(res.status, 502);
  assert.equal(visited.length, 1);
});

test('轉址到白名單內的網域照常取圖', async () => {
  const visited = stubFetch(
    new Response(null, { status: 302, headers: { location: 'https://cdn.jable.tv/x.jpg' } }),
    new Response(await jpeg())
  );
  assert.equal((await proxy()).status, 200);
  assert.equal(visited[1], 'https://cdn.jable.tv/x.jpg');
});
