import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJsonl } from '../lib/session.mjs';
import { buildContextBreakdown, classifyStep, estimateTokens } from '../lib/context.mjs';

const fixture = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'transcript.jsonl');

test('estimateTokens counts CJK roughly as one token each', () => {
  assert.equal(estimateTokens('你好世界'), 4);
  assert.ok(estimateTokens('abcd') >= 1);
});

test('classifies chat, tools, logs, rules and skills separately', () => {
  const steps = readJsonl(fixture);
  const keys = steps.map(classifyStep).map(item => item?.key);
  assert.ok(keys.includes('chat'));
  assert.ok(keys.includes('tools'));
  assert.ok(keys.includes('logs'));
  assert.ok(keys.includes('rules'));
  assert.ok(keys.includes('skills'));
  const breakdown = buildContextBreakdown(steps);
  assert.ok(breakdown.total > 0);
  assert.equal(breakdown.categories.length, 5);
  const byKey = Object.fromEntries(breakdown.categories.map(item => [item.key, item.tokens]));
  assert.ok(byKey.logs > 0);
  assert.ok(byKey.rules > 0);
  assert.ok(byKey.skills > 0);
  assert.ok(byKey.chat > 0);
  const percentSum = breakdown.categories.reduce((sum, item) => sum + item.percent, 0);
  assert.ok(percentSum > 99 && percentSum < 101.1);
});
