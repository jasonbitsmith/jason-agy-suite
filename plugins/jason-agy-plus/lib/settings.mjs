import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pluginDataDir } from './paths.mjs';

export const DEFAULT_SETTINGS = {
  theme: true,
  handoff: true,
  contextBreakdown: true,
  statusLight: true,
  quotaAlert: true,
  quotaThreshold: 0.2
};

const KEYS = Object.keys(DEFAULT_SETTINGS);

export function normalizeSettings(raw = {}) {
  const next = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return next;
  for (const key of ['theme', 'handoff', 'contextBreakdown', 'statusLight', 'quotaAlert']) {
    if (typeof raw[key] === 'boolean') next[key] = raw[key];
  }
  const threshold = Number(raw.quotaThreshold);
  if (Number.isFinite(threshold) && threshold >= 0.05 && threshold <= 0.5) {
    next.quotaThreshold = threshold;
  }
  return next;
}

export function createSettingsStore({ home, dataDir } = {}) {
  const dir = dataDir || pluginDataDir(home);
  const file = join(dir, 'settings.json');
  let current = DEFAULT_SETTINGS;
  try {
    current = normalizeSettings(JSON.parse(readFileSync(file, 'utf8')));
  } catch {}

  const save = () => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, JSON.stringify(current, null, 2) + '\n', 'utf8');
  };

  return {
    file,
    get() {
      return { ...current };
    },
    set(patch = {}) {
      current = normalizeSettings({ ...current, ...patch });
      save();
      return { ...current };
    }
  };
}

export { KEYS as SETTING_KEYS };
