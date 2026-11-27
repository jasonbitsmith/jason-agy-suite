import { stepTimeMs, stepText } from './session.mjs';

export const WAITING_MS = 60_000;
export const ERROR_TTL_MS = 10 * 60_000;

export const STATUS_LABELS = {
  ready: '就绪',
  running: '执行中',
  waiting: '等待过久',
  error: '出错'
};

export function detectStatus(steps = [], { now = Date.now(), waitingMs = WAITING_MS } = {}) {
  if (!steps.length) {
    return { state: 'ready', label: STATUS_LABELS.ready, ageMs: 0, detail: '还没有对话内容' };
  }
  const last = steps[steps.length - 1];
  const lastAt = stepTimeMs(last) || now;
  const ageMs = Math.max(0, now - lastAt);
  const type = String(last?.type || '');
  const text = stepText(last);

  if (type === 'ERROR_MESSAGE' && ageMs <= ERROR_TTL_MS) {
    return { state: 'error', label: STATUS_LABELS.error, ageMs, detail: clip(text, 120) || '最近一步报错了' };
  }
  if (inFlight(steps, now)) {
    if (ageMs >= waitingMs) {
      return {
        state: 'waiting',
        label: STATUS_LABELS.waiting,
        ageMs,
        detail: `已经 ${Math.round(ageMs / 1000)} 秒没有新的进展`
      };
    }
    return { state: 'running', label: STATUS_LABELS.running, ageMs, detail: '正在工作' };
  }
  return { state: 'ready', label: STATUS_LABELS.ready, ageMs, detail: '空闲' };
}

function inFlight(steps, now) {
  const last = steps[steps.length - 1];
  const type = String(last?.type || '');
  if (type === 'USER_INPUT') return true;
  if (type === 'ERROR_MESSAGE') return false;
  const lastAt = stepTimeMs(last);
  if (type === 'GENERIC' && lastAt && now - lastAt < 15_000) return true;
  if (type === 'PLANNER_RESPONSE') {
    const finished = last?.completed_at || last?.is_final === true || last?.done === true;
    if (!finished && lastAt && now - lastAt < 15_000) return true;
  }
  return false;
}

function clip(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1)}…`;
}
