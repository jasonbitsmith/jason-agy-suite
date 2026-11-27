import test from 'node:test';
import assert from 'node:assert/strict';
import { detectStatus } from '../lib/status.mjs';

const now = Date.parse('2026-11-27T08:10:00.000Z');

test('ready when the last step is a finished reply', () => {
  const status = detectStatus([
    { type: 'USER_INPUT', created_at: '2026-11-27T08:00:00.000Z', content: '你好' },
    { type: 'PLANNER_RESPONSE', created_at: '2026-11-27T08:00:05.000Z', completed_at: '2026-11-27T08:00:10.000Z', content: '好的' }
  ], { now });
  assert.equal(status.state, 'ready');
});

test('running after a fresh user message, waiting after 60s, error after a failure', () => {
  assert.equal(detectStatus([
    { type: 'USER_INPUT', created_at: '2026-11-27T08:09:50.000Z', content: '继续' }
  ], { now }).state, 'running');

  assert.equal(detectStatus([
    { type: 'USER_INPUT', created_at: '2026-11-27T08:08:00.000Z', content: '继续' }
  ], { now }).state, 'waiting');

  assert.equal(detectStatus([
    { type: 'ERROR_MESSAGE', created_at: '2026-11-27T08:09:00.000Z', content: '请求失败' }
  ], { now }).state, 'error');
});
