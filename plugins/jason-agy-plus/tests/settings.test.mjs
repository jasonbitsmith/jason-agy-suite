import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSettingsStore, DEFAULT_SETTINGS, normalizeSettings } from '../lib/settings.mjs';

test('all features default on and unknown fields are ignored', () => {
  const normalized = normalizeSettings({ theme: false, bonus: 1, quotaThreshold: 9 });
  assert.equal(normalized.theme, false);
  assert.equal(normalized.handoff, true);
  assert.equal(normalized.quotaThreshold, DEFAULT_SETTINGS.quotaThreshold);
  assert.equal('bonus' in normalized, false);
});

test('persists only into the plugin data directory', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jason-plus-settings-'));
  const store = createSettingsStore({ dataDir: dir });
  assert.equal(store.get().statusLight, true);
  store.set({ statusLight: false });
  const saved = JSON.parse(readFileSync(join(dir, 'settings.json'), 'utf8'));
  assert.equal(saved.statusLight, false);
  assert.equal(saved.theme, true);
});
