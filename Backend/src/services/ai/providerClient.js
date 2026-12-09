const OpenAI = require('openai');
const { GoogleGenAI } = require('@google/genai');
const { AiError, classifyProviderError } = require('../../utils/aiErrors');

class OpenAiProviderClient {
  constructor(config, client = new OpenAI({
    apiKey: config.apiKey,
    timeout: config.timeoutMs,
    maxRetries: config.maxRetries,
  })) {
    this.config = config;
    this.client = client;
  }

  async *stream(messages, { signal } = {}) {
    let responseStream;
    try {
      responseStream = await this.client.chat.completions.create(
        {
          model: this.config.model,
          messages,
          temperature: this.config.temperature,
          max_completion_tokens: this.config.maxOutputTokens,
          stream: true,
        },
        signal ? { signal } : undefined,
      );

      for await (const chunk of responseStream) {
        const content = chunk?.choices?.[0]?.delta?.content;
        if (content === undefined || content === null) continue;
        if (typeof content !== 'string') {
          throw new AiError(
            'AI_INVALID_RESPONSE',
            'The assistant returned an invalid response.',
            502,
          );
        }
        if (content) yield content;
      }
    } catch (error) {
      throw classifyProviderError(error);
    }
  }
}

class GeminiProviderClient {
  constructor(config, client = new GoogleGenAI({ apiKey: config.apiKey })) {
    this.config = config;
    this.client = client;
  }

  async *stream(messages, { signal } = {}) {
    try {
      const systemInstruction = messages.find((message) => message.role === 'system')?.content;
      const input = messages
        .filter((message) => message.role !== 'system')
        .map((message) => `${message.role === 'assistant' ? 'Assistant' : 'User'}:\n${message.content}`)
        .join('\n\n');

      const stream = await this.client.interactions.create({
        model: this.config.model,
        input,
        system_instruction: systemInstruction,
        generation_config: {
          temperature: this.config.temperature,
          max_output_tokens: this.config.maxOutputTokens,
        },
        store: false,
        stream: true,
      }, {
        signal,
        timeout_ms: this.config.timeoutMs,
      });

      for await (const event of stream) {
        if (event.event_type === 'error') {
          throw Object.assign(new Error('Gemini interaction failed.'), {
            status: event.error?.code,
          });
        }
        if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
          if (typeof event.delta.text !== 'string') {
            throw new AiError(
              'AI_INVALID_RESPONSE',
              'The assistant returned an invalid response.',
              502,
            );
          }
          if (event.delta.text) yield event.delta.text;
        }
      }
    } catch (error) {
      if (error?.name?.includes('Timeout')) {
        throw new AiError('AI_TIMEOUT', 'The assistant took too long to respond.', 504);
      }
      if (error instanceof AiError) throw error;
      throw classifyProviderError(error);
    }
  }
}

function createProviderClient(config) {
  if (config.provider === 'openai') return new OpenAiProviderClient(config);
  if (config.provider === 'gemini') return new GeminiProviderClient(config);
  throw new AiError('AI_PROVIDER_UNSUPPORTED', 'The configured AI provider is unsupported.', 503);
}

module.exports = { GeminiProviderClient, OpenAiProviderClient, createProviderClient };
