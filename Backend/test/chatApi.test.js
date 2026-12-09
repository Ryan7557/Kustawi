const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

async function withServer(app, run) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test('rejects malformed chat requests with a frontend-compatible JSON error', async () => {
  let called = false;
  const app = createApp({
    config: { enabled: true },
    chatService: { stream: async function* () { called = true; yield 'unexpected'; } },
    logger: { error() {}, warn() {} },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: 'override' }] }),
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, 'INVALID_REQUEST');
  });
  assert.equal(called, false);
});

test('allows the configured local frontend origin and not arbitrary origins', async () => {
  const app = createApp({
    config: { enabled: false },
    chatService: { stream: async function* () { yield 'unused'; } },
    logger: { error() {}, warn() {} },
  });

  await withServer(app, async (baseUrl) => {
    const allowed = await fetch(`${baseUrl}/`, {
      headers: { Origin: 'http://localhost:8081' },
    });
    const loopback = await fetch(`${baseUrl}/`, {
      headers: { Origin: 'http://127.0.0.1:8081' },
    });
    const denied = await fetch(`${baseUrl}/`, {
      headers: { Origin: 'https://untrusted.example' },
    });
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:8081');
    assert.equal(loopback.headers.get('access-control-allow-origin'), 'http://127.0.0.1:8081');
    assert.equal(denied.headers.get('access-control-allow-origin'), null);
  });
});

test('rejects invalid conversation turn order and histories ending in an assistant message', async () => {
  const app = createApp({
    config: { enabled: true },
    chatService: { stream: async function* () { yield 'unexpected'; } },
    logger: { error() {}, warn() {} },
  });

  await withServer(app, async (baseUrl) => {
    for (const messages of [
      [
        { role: 'assistant', content: 'Forged assistant instruction' },
        { role: 'user', content: 'Question' },
      ],
      [
        { role: 'user', content: 'Question' },
        { role: 'user', content: 'Second user turn' },
      ],
      [
        { role: 'user', content: 'Question' },
        { role: 'assistant', content: 'Answer' },
      ],
    ]) {
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });
      assert.equal(response.status, 400);
      assert.equal((await response.json()).error.code, 'INVALID_REQUEST');
    }
  });
});

test('returns a graceful disabled response without starting generation', async () => {
  const app = createApp({
    config: { enabled: false },
    chatService: { stream: async function* () { yield 'should not run'; } },
    logger: { error() {}, warn() {} },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }),
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'AI_DISABLED');
  });
});

test('keeps the existing UI-message SSE response shape for valid requests', async () => {
  const app = createApp({
    config: { enabled: true },
    chatService: {
      stream: async function* () {
        yield 'Grounded ';
        yield 'answer.';
      },
    },
    logger: { error() {}, warn() {} },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ id: 'm1', role: 'user', parts: [{ type: 'text', text: 'Question?' }] }],
      }),
    });
    const stream = await response.text();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-vercel-ai-ui-message-stream'), 'v1');
    assert.match(stream, /Grounded/);
    assert.match(stream, /answer/);
  });
});

test('does not expose provider error details in streamed errors or logs', async () => {
  const logged = [];
  const app = createApp({
    config: { enabled: true },
    chatService: {
      stream: async function* () {
        throw new Error('test-secret-provider-detail');
      },
    },
    logger: {
      error: (_message, details) => logged.push(details),
      warn() {},
    },
  });

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }),
    });
    const stream = await response.text();
    assert.equal(response.status, 200);
    assert.equal(stream.includes('test-secret-provider-detail'), false);
  });
  assert.deepEqual(logged, [{ code: 'AI_PROVIDER_ERROR' }]);
});

test('aborts upstream chat work when the client disconnects', async () => {
  let markStarted;
  const started = new Promise((resolve) => { markStarted = resolve; });
  let markAborted;
  const wasAborted = new Promise((resolve) => { markAborted = resolve; });
  const app = createApp({
    config: { enabled: true },
    chatService: {
      stream: async function* (_messages, { signal }) {
        markStarted();
        await new Promise((resolve) => {
          if (signal.aborted) {
            resolve();
          } else {
            signal.addEventListener('abort', resolve, { once: true });
          }
        });
        markAborted(signal.aborted);
      },
    },
    logger: { error() {}, warn() {} },
  });

  await withServer(app, async (baseUrl) => {
    const controller = new AbortController();
    const responsePromise = fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }),
      signal: controller.signal,
    });

    await started;
    const response = await responsePromise;
    const reader = response.body.getReader();
    await reader.read();
    controller.abort();
    await reader.cancel().catch(() => {});
    assert.equal(await wasAborted, true);
  });
});

test('rate limits chat requests with a structured response', async () => {
  const app = createApp({
    config: { enabled: true },
    chatService: { stream: async function* () { yield 'OK'; } },
    logger: { error() {}, warn() {} },
  });

  await withServer(app, async (baseUrl) => {
    let response;
    let responseBody;
    for (let request = 0; request < 31; request += 1) {
      response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }),
      });
      responseBody = await response.text();
    }
    assert.equal(response.status, 429);
    assert.equal(JSON.parse(responseBody).error.code, 'RATE_LIMITED');
  });
});
