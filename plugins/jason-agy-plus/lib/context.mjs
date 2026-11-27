import { stepText, stepTimeMs } from './session.mjs';

const CATEGORIES = [
  { key: 'chat', label: '对话正文' },
  { key: 'tools', label: '工具结果' },
  { key: 'logs', label: '日志输出' },
  { key: 'rules', label: '规则' },
  { key: 'skills', label: '技能' }
];

export function estimateTokens(text) {
  const raw = String(text || '');
  if (!raw) return 0;
  const cjk = (raw.match(/[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || []).length;
  const rest = Math.max(0, raw.length - cjk);
  return Math.ceil(cjk + rest / 4);
}

function isLogText(text, toolName = '') {
  if (/terminal|shell|bash|cmd|powershell|npm|git|test/i.test(toolName)) return true;
  const sample = String(text || '');
  if (sample.length > 2000 && /error|warn|at\s+\S+\s*\(|EXIT|stderr|stdout/i.test(sample)) return true;
  const lines = sample.split('\n');
  if (lines.length >= 20 && /^(?:#|>|\$|\s*\d+\s+\|)/m.test(sample)) return true;
  return false;
}

function isRulesText(text, toolName = '', pathHint = '') {
  if (/rule|agents\.md|clinerules|cursorrules/i.test(`${toolName} ${pathHint}`)) return true;
  return /(?:^|\n)(?:#+\s*)?(?:user rules|project rules|AGENTS\.md|always follow)/i.test(text.slice(0, 400));
}

function isSkillsText(text, toolName = '', pathHint = '') {
  if (/skill/i.test(`${toolName} ${pathHint}`)) return true;
  return /skills\/.+\/SKILL\.md|you can use the following skill/i.test(text.slice(0, 800));
}

function toolMeta(step) {
  const name = String(step?.tool_name || step?.toolName || step?.name || step?.tool || '');
  const pathHint = String(step?.path || step?.file_path || step?.uri || '');
  return { name, pathHint };
}

export function classifyStep(step) {
  const type = String(step?.type || '');
  const text = stepText(step);
  if (!text) return null;
  const { name, pathHint } = toolMeta(step);
  if (type === 'USER_INPUT' || type === 'PLANNER_RESPONSE') return { key: 'chat', text };
  if (type === 'ERROR_MESSAGE') return { key: 'logs', text };
  if (isSkillsText(text, name, pathHint)) return { key: 'skills', text };
  if (isRulesText(text, name, pathHint)) return { key: 'rules', text };
  if (type === 'GENERIC' || name) {
    return { key: isLogText(text, name) ? 'logs' : 'tools', text };
  }
  return { key: 'chat', text };
}

export function buildContextBreakdown(steps = [], { limit = 0 } = {}) {
  const usedSteps = limit > 0 ? steps.slice(-limit) : steps;
  const totals = Object.fromEntries(CATEGORIES.map(item => [item.key, 0]));
  for (const step of usedSteps) {
    const classified = classifyStep(step);
    if (!classified) continue;
    totals[classified.key] += estimateTokens(classified.text);
  }
  const total = CATEGORIES.reduce((sum, item) => sum + totals[item.key], 0);
  const categories = CATEGORIES.map(item => ({
    key: item.key,
    label: item.label,
    tokens: totals[item.key],
    percent: total ? Math.round(totals[item.key] / total * 1000) / 10 : 0
  }));
  const lastAt = usedSteps.reduce((max, step) => Math.max(max, stepTimeMs(step)), 0);
  return { total, categories, estimated: true, lastAt };
}
