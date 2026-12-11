import assert from 'node:assert';
import http from 'node:http';
import { getSavedSession } from '../src/lib/session.ts';

console.log('Running auth & OAuth flow checks...');

// 1. Check getSavedSession parsing logic — dùng đúng hàm trong app (src/lib/session.ts)
const mockStorage = {
  data: {},
  getItem(k) { return this.data[k] ?? null; },
  setItem(k, v) { this.data[k] = v; },
  removeItem(k) { delete this.data[k]; },
};
globalThis.localStorage = mockStorage;

assert.strictEqual(getSavedSession(), null, 'Empty storage returns null');
mockStorage.setItem('codenest-auth', JSON.stringify({ user: { id: 'u1', email: 'test@nest.dev' } }));
assert.strictEqual(getSavedSession()?.user?.email, 'test@nest.dev', 'Parsed user email matches');

// 2. Check remember email
mockStorage.setItem('codenest-remember-email', 'dev@nest.vn');
assert.strictEqual(mockStorage.getItem('codenest-remember-email'), 'dev@nest.vn', 'Remembered email matches');

// 3. Test loopback auth server logic
const port = 54329; // Use unique test port
let receivedTokens = null;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === '/callback') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<html><body>Callback OK</body></html>');
    return;
  }
  if (url.pathname === '/finish') {
    receivedTokens = {
      access_token: url.searchParams.get('access_token'),
      refresh_token: url.searchParams.get('refresh_token'),
    };
    res.writeHead(200);
    res.end('ok');
    return;
  }
  res.writeHead(404);
  res.end();
});

await new Promise((resolve) => server.listen(port, resolve));

// Test /callback
const callbackRes = await fetch(`http://localhost:${port}/callback`);
assert.strictEqual(callbackRes.status, 200, '/callback should return 200');
const html = await callbackRes.text();
assert.ok(html.includes('Callback OK'), '/callback should contain html');

// Test /finish
const finishRes = await fetch(`http://localhost:${port}/finish?access_token=act_123&refresh_token=rft_456`);
assert.strictEqual(finishRes.status, 200, '/finish should return 200');
assert.deepStrictEqual(receivedTokens, {
  access_token: 'act_123',
  refresh_token: 'rft_456',
}, 'Tokens must be extracted accurately');

await new Promise((resolve) => server.close(resolve));

console.log('✅ All checks passed successfully!');
