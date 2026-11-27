import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJsonl } from '../lib/session.mjs';
import { buildHandoff } from '../lib/handoff.mjs';

const fixture = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'transcript.jsonl');

test('handoff packages goal, todo, files and errors in plain Chinese', () => {
  const built = buildHandoff(readJsonl(fixture));
  assert.match(built.markdown, /【Jason Plus 交接摘要】/);
  assert.match(built.markdown, /待办清单/);
  assert.match(built.markdown, /orders\.js/);
  assert.match(built.markdown, /已经做完/);
  assert.match(built.markdown, /还没做完/);
  assert.match(built.markdown, /测试失败/);
  assert.doesNotMatch(built.markdown, /api[_-]?key\s*[:=]\s*[^ *]/i);
  assert.ok(built.files.some(item => item.includes('orders.js')));
});

test('handoff masks secrets and tokens', () => {
  const built = buildHandoff([
    { type: 'USER_INPUT', content: '用 api_key=sk-secret-12345678 继续刚才的任务', created_at: '2026-11-27T08:00:00Z' },
    { type: 'ERROR_MESSAGE', content: 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaaaa_bbbbbb.cccccc_dddddd', created_at: '2026-11-27T08:00:01Z' }
  ]);
  assert.doesNotMatch(built.markdown, /sk-secret-12345678/);
  assert.doesNotMatch(built.markdown, /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9/);
  assert.match(built.markdown, /\*\*\*/);
});

test('empty transcript still returns a usable template', () => {
  const built = buildHandoff([]);
  assert.match(built.markdown, /还没看清具体目标/);
  assert.equal(readFileSync(fixture, 'utf8').split('\n').filter(Boolean).length, 8);
});
