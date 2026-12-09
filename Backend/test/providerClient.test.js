const test = require('node:test');
const assert = require('node:assert/strict');
const {
  GeminiProviderClient,
  OpenAiProviderClient,
  createProviderClient,
} = require('../src/services/ai/providerClient');

function providerConfig() {
  return {
    apiKey: 'test-secret',
    model: 'test-model',
    temperature: 0.2,
    maxOutputTokens: 200,
    timeoutMs: 3000,
    maxRetries: 0,
  };
}

function geminiConfig() {
  return {
    provider: 'gemini',
    apiKey: 'test-gemini-secret',
    model: 'gemini-test',
    temperature: 0.4,
    maxOutputTokens: 300,
    timeoutMs: 3000,
  };
}

test('streams Gemini text with system instruction and generation settings', async () => {
  let request;
  let requestOptions;
  const controller = new AbortController();
  const provider = new GeminiProviderClient(geminiConfig(), {
    interactions: {
      create: async (params, options) => {
        request = params;
        requestOptions = options;
        return (async function* () {
          yield { event_type: 'step.delta', delta: { type: 'text', text: 'Hello' } };
          yield { event_type: 'step.delta', delta: { type: 'text', text: ' KIT' } };
          yield { event_type: 'interaction.completed', interaction: { status: 'completed' } };
        })();
      },
    },
  });
  const chunks = [];
  for await (const chunk of provider.stream([
    { role: 'system', content: 'Be helpful.' },
    { role: 'user', content: 'What courses?' },
    { role: 'assistant', content: 'Earlier answer.' },
  ], { signal: controller.signal })) chunks.push(chunk);

  assert.deepEqual(chunks, ['Hello', ' KIT']);
  assert.equal(request.model, 'gemini-test');
  assert.equal(
    request.input,
    'User:\nWhat courses?\n\nAssistant:\nEarlier answer.',
  );
  assert.equal(request.system_instruction, 'Be helpful.');
  assert.equal(request.generation_config.temperature, 0.4);
  assert.equal(request.generation_config.max_output_tokens, 300);
  assert.equal(request.store, false);
  assert.equal(request.stream, true);
  assert.equal(requestOptions.signal, controller.signal);
  assert.equal(requestOptions.timeout_ms, 3000);
});

test('selects Gemini for the Gemini provider configuration', () => {
  assert.ok(createProviderClient(geminiConfig()) instanceof GeminiProviderClient);
});

test('maps Gemini SDK failures and streamed errors to safe provider errors', async () => {
  for (const create of [
    async () => { throw Object.assign(new Error('private provider details'), { status: 429 }); },
    async () => (async function* () {
      yield { event_type: 'error', error: { code: 429, message: 'private provider details' } };
    })(),
  ]) {
    const provider = new GeminiProviderClient(geminiConfig(), {
      interactions: { create },
    });
    await assert.rejects(
      async () => {
        for await (const _chunk of provider.stream([])) { /* expected error */ }
      },
      (error) => error.code === 'AI_RATE_LIMITED' &&
        error.status === 429 &&
        !error.message.includes('private provider details'),
    );
  }
});

test('rejects malformed Gemini stream text', async () => {
  const provider = new GeminiProviderClient(geminiConfig(), {
    interactions: {
      create: async () => (async function* () {
        yield { event_type: 'step.delta', delta: { type: 'text', text: 42 } };
      })(),
    },
  });
  await assert.rejects(
    async () => {
      for await (const _chunk of provider.stream([])) { /* expected error */ }
    },
    (error) => error.code === 'AI_INVALID_RESPONSE',
  );
});

test('uses the official Google GenAI SDK client with the backend key', () => {
  const provider = new GeminiProviderClient(geminiConfig());
  assert.equal(provider.client.apiKey, 'test-gemini-secret');
});

test('streams provider text and sends configured generation parameters', async () => {
  let request;
  const client = {
    chat: {
      completions: {
        create: async (payload) => {
          request = payload;
          return (async function* () {
            yield { choices: [{ delta: { content: 'Hello' } }] };
            yield { choices: [{ delta: { content: ' KIT' } }] };
          })();
        },
      },
    },
  };
  const provider = new OpenAiProviderClient(providerConfig(), client);
  const chunks = [];
  for await (const chunk of provider.stream([{ role: 'user', content: 'Hi' }])) chunks.push(chunk);

  assert.deepEqual(chunks, ['Hello', ' KIT']);
  assert.equal(request.model, 'test-model');
  assert.equal(request.max_completion_tokens, 200);
  assert.equal(request.temperature, 0.2);
  assert.equal(request.stream, true);
});

test('configures the official OpenAI client with the backend key, timeout, and retry limit', () => {
  const provider = new OpenAiProviderClient(providerConfig());
  assert.equal(provider.client.apiKey, 'test-secret');
  assert.equal(provider.client.timeout, 3000);
  assert.equal(provider.client.maxRetries, 0);
});

test('forwards client cancellation to the provider SDK request', async () => {
  let requestOptions;
  const client = {
    chat: {
      completions: {
        create: async (_payload, options) => {
          requestOptions = options;
          return (async function* () {})();
        },
      },
    },
  };
  const provider = new OpenAiProviderClient(providerConfig(), client);
  const controller = new AbortController();
  for await (const _chunk of provider.stream([], { signal: controller.signal })) {
    assert.fail('Expected empty stream');
  }
  assert.equal(requestOptions.signal, controller.signal);
});

test('converts timeouts and rate limits into safe provider errors', async () => {
  for (const [providerError, expectedCode, expectedStatus] of [
    [Object.assign(new Error('private details'), { name: 'APIConnectionTimeoutError' }), 'AI_TIMEOUT', 504],
    [Object.assign(new Error('private details'), { status: 429 }), 'AI_RATE_LIMITED', 429],
    [Object.assign(new Error('private details'), { status: 500 }), 'AI_PROVIDER_ERROR', 502],
  ]) {
    const client = {
      chat: { completions: { create: async () => { throw providerError; } } },
    };
    const provider = new OpenAiProviderClient(providerConfig(), client);
    await assert.rejects(
      async () => {
        for await (const _chunk of provider.stream([])) { /* expected error */ }
      },
      (error) => error.code === expectedCode && error.status === expectedStatus &&
        !error.message.includes('private details'),
    );
  }
});

test('rejects malformed provider text output', async () => {
  const client = {
    chat: {
      completions: {
        create: async () => (async function* () {
          yield { choices: [{ delta: { content: { invalid: true } } }] };
        })(),
      },
    },
  };
  const provider = new OpenAiProviderClient(providerConfig(), client);
  await assert.rejects(
    async () => {
      for await (const _chunk of provider.stream([])) { /* expected error */ }
    },
    (error) => error.code === 'AI_INVALID_RESPONSE',
  );
});
