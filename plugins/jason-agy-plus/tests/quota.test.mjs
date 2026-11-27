import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lowQuotaAlerts, readQuotaSamples } from '../lib/quota.mjs';

const now = Date.parse('2026-11-27T09:00:00.000Z');

test('reads remaining fractions and never exposes emails', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jason-plus-quota-'));
  const file = join(dir, 'quota-samples.json');
  writeFileSync(file, JSON.stringify([
    {
      id: 'someone@example.com::gemini-5h',
      active: true,
      resetTimeMs: now + 3 * 3600 * 1000,
      checkpoints: [{ atMs: now - 1000, fraction: 0.12 }]
    },
    {
      id: 'someone@example.com::claude-weekly',
      active: true,
      resetTimeMs: now + 2 * 86400 * 1000,
      checkpoints: [{ atMs: now - 1000, fraction: 0.81 }]
    }
  ]));
  const snapshot = readQuotaSamples(file, { now });
  assert.equal(snapshot.pools.length, 2);
  assert.equal(snapshot.pools[0].percent, 12);
  assert.doesNotMatch(JSON.stringify(snapshot), /someone@example\.com/);
  const alerts = lowQuotaAlerts(snapshot, { threshold: 0.2 });
  assert.equal(alerts.length, 1);
  assert.match(alerts[0].message, /还剩 12%/);
  assert.match(alerts[0].message, /小时/);
});

test('refuses credential filenames', () => {
  assert.throws(() => readQuotaSamples('/tmp/accounts.json'), /凭据/);
});
