import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('official plugin manifest does not take the right aux pane', () => {
  const plugin = JSON.parse(readFileSync(join(root, 'plugin.json'), 'utf8'));
  const sidecar = JSON.parse(readFileSync(join(root, 'sidecars/plus/sidecar.json'), 'utf8'));
  assert.equal(plugin.name, 'jason-agy-plus');
  assert.equal(plugin.displayName, 'Jason Plus');
  assert.equal(sidecar.has_web_ui, false);
  assert.doesNotMatch(JSON.stringify(sidecar), /AUX_PANE/);
});

test('theme and overlay scripts parse, and sources stay local-only', () => {
  for (const file of ['lib/inject/overlay.js', 'sidecars/plus/main.mjs', 'lib/host.mjs', 'lib/cdp.mjs']) {
    const result = spawnSync(process.execPath, ['--check', join(root, file)], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  }
  const sources = ['lib/host.mjs', 'lib/quota.mjs', 'lib/notify.mjs', 'lib/cdp.mjs', 'sidecars/plus/main.mjs']
    .map(file => readFileSync(join(root, file), 'utf8')).join('\n');
  assert.doesNotMatch(sources, /googleapis\.com|oauth_creds|refresh_token|accounts\.json/i);
  assert.match(sources, /127\.0\.0\.1/);
});
