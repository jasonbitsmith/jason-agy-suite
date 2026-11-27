import { maskSecrets, redactEmail } from './secrets.mjs';
import { stepText, stepTimeMs } from './session.mjs';

const FILE_RE = /(?:^|[\s'"=`(])((?:\/(?:Users|home|Volumes|workspace|tmp|opt|var|etc)[^\s'"`]*\.[A-Za-z0-9]{1,8})|(?:\/[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)+\.[A-Za-z0-9]{1,8})|(?:[A-Za-z]:\\[^\s'"`]+)|(?:(?:\.{1,2}\/|[A-Za-z0-9_.-]+\/)[A-Za-z0-9_.\/-]+\.[A-Za-z0-9]{1,8}))/g;
const CHECK_DONE_RE = /^\s*(?:[-*]\s*)?(?:\[[xX]\]|✅|已完成|完成[了：:]?)\s*(.+)$/;
const CHECK_TODO_RE = /^\s*(?:[-*]\s*)?(?:\[[ ]\]|☐|待办|还没做|TODO[:：]?)\s*(.+)$/i;
const PATH_TOOL_RE = /(?:write|edit|create|read|apply_patch|save).{0,40}?((?:\/|\.{0,2}\/)[^\s'"`]+\.[A-Za-z0-9]{1,8})/i;

function unique(items, limit = 12) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const text = String(item || '').trim();
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= limit) break;
  }
  return out;
}

function collectFiles(text) {
  const files = [];
  const raw = String(text || '');
  raw.replace(FILE_RE, (_, p) => {
    if (p && !p.includes('node_modules') && p.length < 240) files.push(p.replace(/[,.)]+$/, ''));
    return _;
  });
  const tool = raw.match(PATH_TOOL_RE);
  if (tool?.[1]) files.push(tool[1]);
  return files;
}

function looksLikeLog(text) {
  const sample = String(text || '');
  if (sample.length > 2500) return true;
  return /(?:npm err!|error TS\d+|Traceback \(most recent call last\)|EXIT CODE|^\s*\$ |yarn error|pnpm ERR)/im.test(sample);
}

export function buildHandoff(steps = [], { now = Date.now() } = {}) {
  const userTurns = [];
  const done = [];
  const todo = [];
  const files = [];
  const errors = [];
  let lastAssistant = '';

  for (const step of steps) {
    const type = String(step?.type || '');
    const text = stepText(step);
    const time = stepTimeMs(step);
    if (type === 'USER_INPUT' && text) userTurns.push({ text, time });
    if (type === 'ERROR_MESSAGE' && text) errors.push(clip(text, 280));
    if (type === 'GENERIC' && text && looksLikeLog(text) && /error|failed|exception/i.test(text.slice(0, 2000))) {
      errors.push(clip(firstErrorLine(text), 280));
    }
    if (text) {
      for (const line of text.split(/\r?\n/)) {
        const doneMatch = line.match(CHECK_DONE_RE);
        if (doneMatch) done.push(clip(doneMatch[1], 160));
        const todoMatch = line.match(CHECK_TODO_RE);
        if (todoMatch) todo.push(clip(todoMatch[1], 160));
      }
      files.push(...collectFiles(text));
    }
    if (type === 'PLANNER_RESPONSE' && text) lastAssistant = text;
  }

  const goal = pickGoal(userTurns, lastAssistant);
  if (!todo.length && lastAssistant) {
    const leftover = lastAssistant.match(/(?:下一步|接着|还需要|待完成)[:：]?\s*(.+)/);
    if (leftover) todo.push(clip(leftover[1], 160));
  }

  const markdown = [
    '【Jason Plus 交接摘要】',
    '',
    '目标：',
    goal || '（这段对话里还没看清具体目标，请自己补一句。）',
    '',
    '已经做完：',
    formatList(unique(done, 10), '从对话里还没整理出明确的已完成项。'),
    '',
    '还没做完：',
    formatList(unique(todo, 10), '从对话里还没整理出明确的待办。'),
    '',
    '关键文件：',
    formatList(unique(files, 12), '没有发现明确的文件路径。'),
    '',
    '最近的报错：',
    formatList(unique(errors.slice(-6), 6), '没有看到明显报错。'),
    '',
    '把上面这段话粘到新对话里，让 AI 接着干就行。'
  ].join('\n');

  return {
    markdown: maskSecrets(redactEmail(markdown)),
    goal: goal || '',
    done: unique(done, 10),
    todo: unique(todo, 10),
    files: unique(files, 12),
    errors: unique(errors.slice(-6), 6),
    updatedAtMs: steps.reduce((max, step) => Math.max(max, stepTimeMs(step)), 0) || now
  };
}

function pickGoal(userTurns, lastAssistant) {
  if (userTurns.length) {
    const first = clip(userTurns[0].text, 280);
    const last = clip(userTurns[userTurns.length - 1].text, 280);
    return userTurns.length > 1 && last !== first ? `${first}\n（最近一次补充：${last}）` : first;
  }
  return lastAssistant ? clip(lastAssistant, 200) : '';
}

function formatList(items, empty) {
  return items.length ? items.map(item => `- ${item}`).join('\n') : `- ${empty}`;
}

function firstErrorLine(text) {
  const line = String(text).split(/\r?\n/).find(row => /error|failed|exception|traceback/i.test(row));
  return line || text;
}

function clip(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1)}…`;
}
