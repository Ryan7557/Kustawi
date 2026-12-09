const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

test('server refuses to start when the selected provider key is missing', () => {
  const backendDirectory = path.resolve(__dirname, '..');
  const childEnv = {
    PATH: process.env.PATH || '',
    SYSTEMROOT: process.env.SYSTEMROOT || '',
    WINDIR: process.env.WINDIR || '',
    TEMP: process.env.TEMP || '',
    TMP: process.env.TMP || '',
    AI_ENABLED: 'true',
    AI_PROVIDER: 'openai',
    OPENAI_API_KEY: '',
  };
  const result = spawnSync(
    process.execPath,
    ['-e', "process.chdir(process.argv[1]); require('./index.js')", backendDirectory],
    {
      cwd: backendDirectory,
      env: childEnv,
      encoding: 'utf8',
      timeout: 5000,
    },
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /OPENAI_API_KEY is required when AI_ENABLED=true/);
  assert.equal(result.stderr.includes('sk-'), false);
});
