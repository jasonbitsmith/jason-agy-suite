import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCdpSession, isMainTarget, listTargets, readDebugPort } from './cdp.mjs';
import { buildContextBreakdown } from './context.mjs';
import { buildHandoff } from './handoff.mjs';
import { createNotifier } from './notify.mjs';
import { lowQuotaAlerts, readQuotaSamples } from './quota.mjs';
import { createSettingsStore } from './settings.mjs';
import { listRecentConversations, loadTranscript, resolveConversationId } from './session.mjs';
import { detectStatus } from './status.mjs';
import { PLUGIN_VERSION, powertoolsQuotaPath } from './paths.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const THEME_CSS = readFileSync(join(here, 'inject', 'theme.css'), 'utf8');
const OVERLAY_JS = readFileSync(join(here, 'inject', 'overlay.js'), 'utf8');

export function startHost({ home, env, platform, intervalMs = 1500 } = {}) {
  const settings = createSettingsStore({ home });
  const notifier = createNotifier({ home, platform: platform || process.platform });
  const sessions = new Map();
  let currentConversationId = '';
  let latestHandoff = '';
  let hiddenAlerts = false;
  let stopped = false;

  async function attach() {
    const port = readDebugPort({ home, env, platform });
    if (!port) return 0;
    let targets = [];
    try {
      targets = await listTargets(port);
    } catch {
      return 0;
    }
    const pages = (Array.isArray(targets) ? targets : []).filter(isMainTarget);
    let attached = 0;
    for (const target of pages) {
      const key = target.webSocketDebuggerUrl || target.id;
      if (!key) continue;
      const existing = sessions.get(key);
      if (existing?.session?.open) {
        attached += 1;
        continue;
      }
      existing?.session?.close?.();
      try {
        const session = createCdpSession(target.webSocketDebuggerUrl);
        await session.ready;
        await session.send('Runtime.enable').catch(() => {});
        await session.send('Page.enable').catch(() => {});
        await session.send('Runtime.addBinding', { name: 'jasonPlusBridge' }).catch(() => {});
        session.on('Runtime.bindingCalled', params => {
          if (params?.name !== 'jasonPlusBridge') return;
          void handleBridge(params.payload);
        });
        session.on('Page.frameNavigated', () => {
          void inject(session);
        });
        await inject(session);
        sessions.set(key, { session, target });
        attached += 1;
      } catch {
        sessions.delete(key);
      }
    }
    for (const [key, item] of sessions) {
      if (!item.session.open) sessions.delete(key);
    }
    return attached;
  }

  async function inject(session) {
    const themeExpr = `(function(css){let el=document.getElementById('jason-agy-plus-theme');if(!el){el=document.createElement('style');el.id='jason-agy-plus-theme';document.documentElement.appendChild(el);}el.textContent=css;return 'ok';})(${JSON.stringify(THEME_CSS)})`;
    await session.send('Runtime.evaluate', { expression: themeExpr, returnByValue: true });
    await session.send('Runtime.evaluate', { expression: OVERLAY_JS, returnByValue: true });
    await session.send('Page.addScriptToEvaluateOnNewDocument', { source: OVERLAY_JS }).catch(() => {});
  }

  async function conversationIdFromPages() {
    for (const { session } of sessions.values()) {
      if (!session.open) continue;
      try {
        const result = await session.send('Runtime.evaluate', {
          expression: 'globalThis.__jasonAgyPlus?.findConversationId?.() || ""',
          returnByValue: true
        });
        const value = result?.result?.value;
        if (typeof value === 'string' && value.length >= 8) return value;
      } catch {}
    }
    return '';
  }

  function snapshot(conversationId, now = Date.now()) {
    const cfg = settings.get();
    const steps = conversationId ? loadTranscript(conversationId, { home, env }) : [];
    const status = detectStatus(steps, { now });
    const context = buildContextBreakdown(steps);
    const quotaSnap = readQuotaSamples(powertoolsQuotaPath(home), { now });
    const alerts = hiddenAlerts || !cfg.quotaAlert ? [] : lowQuotaAlerts(quotaSnap, { threshold: cfg.quotaThreshold });
    return { settings: cfg, status, context, quota: { ...quotaSnap, alerts } };
  }

  async function push(extra = {}) {
    const requested = extra.conversationId || currentConversationId || await conversationIdFromPages();
    currentConversationId = resolveConversationId(requested, { home, env }) || requested;
    const payload = { ...snapshot(currentConversationId), ...extra, conversationId: currentConversationId, version: PLUGIN_VERSION };
    if (latestHandoff) payload.handoff = latestHandoff;
    const expr = `globalThis.__jasonAgyPlus?.apply(${JSON.stringify(payload)})`;
    for (const { session } of sessions.values()) {
      if (!session.open) continue;
      try {
        await session.send('Runtime.evaluate', { expression: expr, returnByValue: true });
      } catch {}
    }
    if (payload.settings.quotaAlert) {
      for (const alert of payload.quota.alerts) {
        if (!notifier.shouldNotify(alert.key)) continue;
        try {
          await notifier.notify('Jason Plus 额度提醒', alert.message);
          notifier.mark(alert.key);
        } catch {}
      }
    }
    return payload;
  }

  async function handleBridge(raw) {
    let message;
    try {
      message = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
      return;
    }
    const type = message?.type;
    if (type === 'setSetting' && message.payload?.key) {
      settings.set({ [message.payload.key]: !!message.payload.value });
      await push();
      return;
    }
    if (type === 'handoff') {
      const id = resolveConversationId(currentConversationId, { home, env });
      const built = buildHandoff(loadTranscript(id, { home, env }));
      latestHandoff = built.markdown;
      await push({ handoff: latestHandoff });
      return;
    }
    if (type === 'dismissQuota') {
      hiddenAlerts = true;
      await push();
    }
  }

  async function tick() {
    if (stopped) return;
    try {
      await attach();
      if (sessions.size) await push();
    } catch {}
  }

  const timer = setInterval(() => { void tick(); }, intervalMs);
  timer.unref?.();
  void tick();

  return {
    settings,
    snapshot,
    push,
    listRecentConversations: () => listRecentConversations({ home, env }),
    stop() {
      stopped = true;
      clearInterval(timer);
      for (const { session } of sessions.values()) session.close();
      sessions.clear();
    }
  };
}
