const DEFAULTS = Object.freeze({
  provider: 'gemini',
  model: 'gpt-4o-mini',
  geminiModel: 'gemini-3.5-flash-lite',
  temperature: 0.2,
  maxOutputTokens: 800,
  timeoutMs: 20000,
  maxRetries: 1,
  trustProxyHops: 0,
});

class ConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

function parseBoolean(value, name, fallback) {
  if (value === undefined || value === '') return fallback;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new ConfigurationError(`${name} must be "true" or "false".`);
}

function parseNumber(value, name, fallback, { min, max, integer = false }) {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (
    !Number.isFinite(parsed) ||
    (integer && !Number.isInteger(parsed)) ||
    parsed < min ||
    parsed > max
  ) {
    throw new ConfigurationError(`${name} is outside its allowed range.`);
  }
  return parsed;
}

function loadAiConfig(env = process.env) {
  const enabled = parseBoolean(env.AI_ENABLED, 'AI_ENABLED', false);
  const provider = (env.AI_PROVIDER || DEFAULTS.provider).trim().toLowerCase();
  if (provider !== 'openai' && provider !== 'gemini') {
    throw new ConfigurationError('AI_PROVIDER must be "openai" or "gemini".');
  }

  const apiKey = (
    (provider === 'gemini' ? env.GEMINI_API_KEY : env.OPENAI_API_KEY) || ''
  ).trim();
  if (enabled && !apiKey) {
    const keyName = provider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY';
    throw new ConfigurationError(`${keyName} is required when AI_ENABLED=true.`);
  }

  const defaultModel = provider === 'gemini' ? DEFAULTS.geminiModel : DEFAULTS.model;
  const model = (env.AI_MODEL || defaultModel).trim();
  if (!model || model.length > 100) {
    throw new ConfigurationError('AI_MODEL must be between 1 and 100 characters.');
  }

  return Object.freeze({
    enabled,
    provider,
    apiKey,
    model,
    temperature: parseNumber(env.AI_TEMPERATURE, 'AI_TEMPERATURE', DEFAULTS.temperature, {
      min: 0,
      max: 2,
    }),
    maxOutputTokens: parseNumber(
      env.AI_MAX_OUTPUT_TOKENS,
      'AI_MAX_OUTPUT_TOKENS',
      DEFAULTS.maxOutputTokens,
      { min: 1, max: 8192, integer: true },
    ),
    timeoutMs: parseNumber(env.AI_TIMEOUT_MS, 'AI_TIMEOUT_MS', DEFAULTS.timeoutMs, {
      min: 1000,
      max: 120000,
      integer: true,
    }),
    maxRetries: parseNumber(env.AI_MAX_RETRIES, 'AI_MAX_RETRIES', DEFAULTS.maxRetries, {
      min: 0,
      max: 3,
      integer: true,
    }),
    trustProxyHops: parseNumber(
      env.TRUST_PROXY_HOPS,
      'TRUST_PROXY_HOPS',
      DEFAULTS.trustProxyHops,
      { min: 0, max: 5, integer: true },
    ),
  });
}

module.exports = { ConfigurationError, loadAiConfig };
