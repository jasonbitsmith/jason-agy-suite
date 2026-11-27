import { existsSync, readFileSync } from 'node:fs';
import { powertoolsQuotaPath, TOKEN_FILE_NAMES } from './paths.mjs';
import { redactEmail } from './secrets.mjs';

const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function bucketLabel(rawId = '') {
  const id = String(rawId || '');
  const name = id.includes('::') ? id.slice(id.indexOf('::') + 2) : id;
  const pool = /claude|gpt|\b3p\b/i.test(name) ? 'Claude / GPT'
    : /argon/i.test(name) ? 'Gemini Argon'
    : /carbon/i.test(name) ? 'Gemini Carbon'
    : 'Gemini';
  const window = /week|7d|7-day/i.test(name) ? '周限额' : '5 小时限额';
  return `${pool} · ${window}`;
}

export function remainingOf(sample, now = Date.now()) {
  const points = Array.isArray(sample?.checkpoints) ? sample.checkpoints : [];
  const last = points[points.length - 1];
  const fraction = Number(last?.fraction);
  if (!Number.isFinite(fraction) || fraction < 0) return null;
  return Math.max(0, Math.min(1, fraction));
}

export function readQuotaSamples(filePath, { now = Date.now() } = {}) {
  const base = filePath || powertoolsQuotaPath();
  if (TOKEN_FILE_NAMES.has(base.split(/[\\/]/).pop())) {
    throw new Error('拒绝读取凭据文件');
  }
  if (!existsSync(base)) return { pools: [], source: 'missing' };
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(base, 'utf8'));
  } catch {
    return { pools: [], source: 'invalid' };
  }
  if (!Array.isArray(parsed)) return { pools: [], source: 'invalid' };

  const pools = [];
  for (const sample of parsed) {
    if (!sample || sample.active === false) continue;
    const remaining = remainingOf(sample, now);
    if (remaining == null) continue;
    const resetTimeMs = Number(sample.resetTimeMs);
    const id = String(sample.id || '');
    const windowMs = /week|7d|7-day/i.test(id) ? WEEK_MS : FIVE_HOURS_MS;
    pools.push({
      key: redactEmail(id.includes('::') ? id.slice(id.indexOf('::') + 2) : id) || 'unknown',
      label: bucketLabel(id),
      remaining,
      percent: Math.round(remaining * 1000) / 10,
      resetTimeMs: Number.isFinite(resetTimeMs) ? resetTimeMs : null,
      resetInMs: Number.isFinite(resetTimeMs) ? Math.max(0, resetTimeMs - now) : null,
      windowMs
    });
  }
  pools.sort((a, b) => a.remaining - b.remaining);
  return { pools, source: 'powertools-quota-samples' };
}

export function lowQuotaAlerts(snapshot, { threshold = 0.2 } = {}) {
  const cut = Number.isFinite(threshold) ? threshold : 0.2;
  return (snapshot?.pools || []).filter(pool => pool.remaining <= cut).map(pool => ({
    ...pool,
    message: `${pool.label}还剩 ${formatPercent(pool.remaining)}%${resetText(pool.resetInMs)}`
  }));
}

function formatPercent(remaining) {
  return (Math.round(remaining * 1000) / 10).toString().replace(/\.0$/, '');
}

function resetText(resetInMs) {
  if (!Number.isFinite(resetInMs) || resetInMs <= 0) return '';
  const hours = Math.floor(resetInMs / 3600000);
  const minutes = Math.round((resetInMs % 3600000) / 60000);
  if (hours >= 24) return `，大约 ${Math.round(hours / 24)} 天后恢复`;
  if (hours > 0) return `，大约 ${hours} 小时 ${minutes} 分后恢复`;
  return `，大约 ${Math.max(1, minutes)} 分钟后恢复`;
}
