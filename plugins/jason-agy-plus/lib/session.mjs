import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { brainDir, transcriptPath } from './paths.mjs';

const ID_RE = /^[a-zA-Z0-9_-]{8,80}$/;

export function isConversationId(value) {
  return typeof value === 'string' && ID_RE.test(value);
}

export function readJsonl(filePath) {
  if (!filePath || !existsSync(filePath)) return [];
  let text = '';
  try {
    text = readFileSync(filePath, 'utf8');
  } catch {
    return [];
  }
  const steps = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const row = JSON.parse(line);
      if (row && typeof row === 'object') steps.push(row);
    } catch {}
  }
  return steps;
}

export function listRecentConversations({ home, env, limit = 20 } = {}) {
  const brain = brainDir(home, env);
  if (!existsSync(brain)) return [];
  const items = [];
  for (const entry of readdirSync(brain, { withFileTypes: true })) {
    if (!entry.isDirectory() || !isConversationId(entry.name)) continue;
    const file = transcriptPath(entry.name, home, env);
    try {
      const st = statSync(file);
      items.push({ conversationId: entry.name, updatedAtMs: st.mtimeMs, size: st.size });
    } catch {}
  }
  items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  return items.slice(0, limit);
}

export function resolveConversationId(requestedId, { home, env } = {}) {
  if (isConversationId(requestedId) && existsSync(transcriptPath(requestedId, home, env))) {
    return requestedId;
  }
  return listRecentConversations({ home, env, limit: 1 })[0]?.conversationId || '';
}

export function loadTranscript(conversationId, { home, env } = {}) {
  if (!isConversationId(conversationId)) return [];
  return readJsonl(transcriptPath(conversationId, home, env));
}

export function stepTimeMs(step) {
  const candidates = [step?.completed_at, step?.created_at, step?.timestamp, step?.ts];
  for (const value of candidates) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value < 1e12 ? value * 1000 : value;
    }
    if (typeof value === 'string' && value.trim()) {
      const parsed = Date.parse(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
}

export function stepText(step) {
  if (!step) return '';
  const parts = [];
  const pick = value => {
    if (!value) return;
    if (typeof value === 'string') parts.push(value);
    else if (Array.isArray(value)) value.forEach(pick);
    else if (typeof value === 'object') {
      if (typeof value.text === 'string') parts.push(value.text);
      if (typeof value.content === 'string') parts.push(value.content);
      if (typeof value.message === 'string') parts.push(value.message);
      if (Array.isArray(value.parts)) value.parts.forEach(pick);
    }
  };
  pick(step.content);
  pick(step.text);
  pick(step.message);
  pick(step.output);
  pick(step.result);
  return parts.join('\n').trim();
}
