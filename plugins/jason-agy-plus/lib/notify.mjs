import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { pluginDataDir } from './paths.mjs';

const DEFAULT_COOLDOWN_MS = 30 * 60 * 1000;

export function createNotifier({ home, dataDir, now = () => Date.now(), cooldownMs = DEFAULT_COOLDOWN_MS, spawnFn = spawn, platform = process.platform } = {}) {
  const dir = dataDir || pluginDataDir(home);
  const file = join(dir, 'notify-state.json');
  let state = {};
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    if (parsed && typeof parsed === 'object') state = parsed;
  } catch {}

  const save = () => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, JSON.stringify(state, null, 2) + '\n', 'utf8');
  };

  return {
    shouldNotify(key, at = now()) {
      const last = Number(state[key]);
      return !Number.isFinite(last) || at - last >= cooldownMs;
    },
    mark(key, at = now()) {
      state[key] = at;
      save();
    },
    async notify(title, body) {
      if (platform !== 'darwin') return { ok: false, reason: 'not-macos' };
      const script = `display notification ${osascriptString(body)} with title ${osascriptString(title)}`;
      await new Promise((resolve, reject) => {
        const child = spawnFn('osascript', ['-e', script], { stdio: 'ignore' });
        child.on('error', reject);
        child.on('exit', code => code === 0 ? resolve() : reject(new Error(`osascript ${code}`)));
      });
      return { ok: true };
    }
  };
}

function osascriptString(value) {
  return `"${String(value || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}
