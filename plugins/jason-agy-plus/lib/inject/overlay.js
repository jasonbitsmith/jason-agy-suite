(() => {
  if (globalThis.__jasonAgyPlus?.booted) {
    globalThis.__jasonAgyPlus.alive = Date.now();
    return 'already';
  }

  const ID = 'jason-agy-plus-root';
  const STYLE_ID = 'jason-agy-plus-overlay-style';
  const state = {
    settings: { theme: true, handoff: true, contextBreakdown: true, statusLight: true, quotaAlert: true },
    status: { state: 'ready', label: '就绪', detail: '' },
    context: { total: 0, categories: [], estimated: true },
    quota: { alerts: [], pools: [] },
    handoff: '',
    panel: null
  };

  const css = `
#jason-agy-plus-root{all:initial;position:fixed;left:14px;bottom:18px;z-index:2147483000;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;color:#262422;pointer-events:none}
#jason-agy-plus-root *{box-sizing:border-box;font-family:inherit}
#jason-agy-plus-root .jp-dock,#jason-agy-plus-root .jp-panel,#jason-agy-plus-root .jp-banner{pointer-events:auto}
#jason-agy-plus-root .jp-dock{display:flex;gap:6px;align-items:center;padding:5px 7px;border-radius:999px;background:rgba(252,252,251,.94);border:1px solid rgba(166,66,41,.22);box-shadow:0 6px 20px rgba(60,20,15,.10);backdrop-filter:blur(10px)}
#jason-agy-plus-root .jp-btn{appearance:none;border:0;background:transparent;color:#3b342f;font-size:12px;line-height:1;padding:5px 8px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}
#jason-agy-plus-root .jp-btn:hover{background:rgba(217,119,87,.12)}
#jason-agy-plus-root .jp-dot{width:9px;height:9px;border-radius:50%;display:inline-block;box-shadow:0 0 0 3px rgba(43,125,233,.12)}
#jason-agy-plus-root .jp-dot.ready{background:#2B7DE9}
#jason-agy-plus-root .jp-dot.running{background:#2B7DE9;animation:jp-blink 1s infinite}
#jason-agy-plus-root .jp-dot.waiting{background:#D6A11A;animation:jp-pulse 1.2s infinite;box-shadow:0 0 0 3px rgba(214,161,26,.18)}
#jason-agy-plus-root .jp-dot.error{background:#D13B2E;animation:jp-pulse 1s infinite;box-shadow:0 0 0 3px rgba(209,59,46,.18)}
#jason-agy-plus-root .jp-banner{position:fixed;left:50%;top:12px;transform:translateX(-50%);max-width:min(560px,calc(100vw - 80px));background:#FFF6F0;color:#6A2A1C;border:1px solid #E7B39F;border-radius:10px;padding:8px 12px;font-size:12.5px;box-shadow:0 8px 24px rgba(60,20,15,.12);display:none;z-index:2147483001}
#jason-agy-plus-root .jp-banner.show{display:block}
#jason-agy-plus-root .jp-banner button{margin-left:8px;border:0;background:transparent;color:#A64229;cursor:pointer;font-size:12px}
#jason-agy-plus-root .jp-panel{display:none;position:absolute;left:0;bottom:42px;width:min(380px,calc(100vw - 28px));background:#FFFcf8;border:1px solid rgba(166,66,41,.18);border-radius:14px;padding:12px;box-shadow:0 16px 40px rgba(40,20,10,.16);color:#2b2724}
#jason-agy-plus-root .jp-panel.show{display:block}
#jason-agy-plus-root .jp-panel h3{margin:0 0 8px;font-size:13px;font-weight:650}
#jason-agy-plus-root .jp-panel p,#jason-agy-plus-root .jp-row{margin:0 0 8px;font-size:12px;line-height:1.55;color:#4a4540;white-space:pre-wrap}
#jason-agy-plus-root .jp-bar{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:12px}
#jason-agy-plus-root .jp-track{flex:1;height:7px;border-radius:99px;background:#EDE7DC;overflow:hidden}
#jason-agy-plus-root .jp-fill{height:100%;background:#D97757}
#jason-agy-plus-root .jp-settings{display:grid;gap:6px;margin-top:4px}
#jason-agy-plus-root .jp-settings label{display:flex;gap:8px;align-items:center;font-size:12.5px;color:#2b2724}
#jason-agy-plus-root textarea{width:100%;min-height:160px;border:1px solid #E4D6CB;border-radius:8px;padding:8px;font-size:12px;line-height:1.5;resize:vertical;background:#fff;color:#2b2724}
#jason-agy-plus-root .jp-actions{display:flex;gap:8px;margin-top:8px}
#jason-agy-plus-root .jp-primary{background:#D97757;color:#fff;border:0;border-radius:8px;padding:6px 10px;cursor:pointer;font-size:12px}
#jason-agy-plus-root .jp-muted{opacity:.75;font-size:11px}
@keyframes jp-blink{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes jp-pulse{0%{transform:scale(1)}50%{transform:scale(1.15)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){#jason-agy-plus-root .jp-dot{animation:none}}
`;

  function $(sel, root = document) { return root.querySelector(sel); }

  function send(type, payload) {
    try {
      if (typeof globalThis.jasonPlusBridge === 'function') {
        globalThis.jasonPlusBridge(JSON.stringify({ type, payload: payload || {} }));
      }
    } catch {}
  }

  function ensure() {
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = css;
      document.documentElement.appendChild(style);
    }
    let root = document.getElementById(ID);
    if (!root) {
      root = document.createElement('div');
      root.id = ID;
      root.innerHTML = `
        <div class="jp-banner" id="jp-banner" role="status"></div>
        <div class="jp-panel" id="jp-panel"></div>
        <div class="jp-dock" id="jp-dock">
          <button class="jp-btn" data-act="status" title="工作状态"><span class="jp-dot ready" id="jp-dot"></span><span id="jp-status-label">就绪</span></button>
          <button class="jp-btn" data-act="handoff" title="把当前进度整理成可粘贴的交接说明">交接</button>
          <button class="jp-btn" data-act="context" title="上下文占用拆解" id="jp-context-btn">上下文</button>
          <button class="jp-btn" data-act="settings" title="设置">设置</button>
        </div>
      `;
      document.documentElement.appendChild(root);
      root.addEventListener('click', onClick);
    }
    placeDock(root);
    return root;
  }

  function placeDock(root) {
    const composer = document.querySelector('#antigravity\\.agentSidePanelInputBox, .surface-composer, textarea, [contenteditable="true"]');
    const host = composer?.closest('form') || composer?.parentElement;
    if (!host || !root) return;
    try {
      const rect = host.getBoundingClientRect();
      if (rect.width > 80 && rect.bottom > 40) {
        root.style.left = `${Math.max(12, Math.round(rect.left))}px`;
        root.style.bottom = `${Math.max(12, Math.round(window.innerHeight - rect.top + 8))}px`;
      }
    } catch {}
  }

  function applyTheme() {
    const html = document.documentElement;
    const dark = !!(document.body?.classList.contains('dark')
      || html.classList.contains('dark')
      || html.dataset.agyTheme === 'dark'
      || html.dataset.theme === 'dark'
      || document.body?.dataset?.agyTheme === 'dark');
    html.classList.toggle('jason-agy-plus-theme', !!state.settings.theme);
    html.classList.toggle('jason-agy-plus-dark', !!state.settings.theme && dark);
  }

  function setPanel(kind, html) {
    const panel = document.getElementById('jp-panel');
    if (!panel) return;
    if (!kind) {
      state.panel = null;
      panel.classList.remove('show');
      panel.innerHTML = '';
      return;
    }
    state.panel = kind;
    panel.innerHTML = html;
    panel.classList.add('show');
  }

  function statusPanel() {
    const s = state.status;
    return `<h3>工作状态</h3><p>${escapeHtml(s.label)}：${escapeHtml(s.detail || '目前正常。')}</p><p class="jp-muted">蓝灯空闲或正在写；黄灯超过一分钟没进展；红灯是最近出错了。</p>`;
  }

  function contextPanel() {
    const ctx = state.context || { categories: [], total: 0 };
    const rows = (ctx.categories || []).map(item => {
      const width = Math.max(0, Math.min(100, item.percent || 0));
      return `<div class="jp-bar"><span style="width:64px">${escapeHtml(item.label)}</span><div class="jp-track"><div class="jp-fill" style="width:${width}%"></div></div><span>${item.tokens} · ${item.percent}%</span></div>`;
    }).join('');
    const note = ctx.estimated ? '<p class="jp-muted">这是根据本地对话记录估算的，不是官方精确账单。</p>' : '';
    return `<h3>上下文占用</h3><p>大约一共 ${ctx.total || 0} token。</p>${rows || '<p>暂时还没有统计数据。</p>'}${note}`;
  }

  function handoffPanel() {
    return `<h3>交接摘要</h3><p>把下面这段复制到新对话里，就能接着上次的进度继续。</p><textarea id="jp-handoff-text" readonly></textarea><div class="jp-actions"><button class="jp-primary" data-act="copy">复制</button><button class="jp-btn" data-act="refresh-handoff">重新整理</button></div>`;
  }

  function settingsPanel() {
    const s = state.settings;
    const row = (key, label) => `<label><input type="checkbox" data-set="${key}" ${s[key] ? 'checked' : ''}>${label}</label>`;
    return `<h3>Jason Plus 设置</h3><div class="jp-settings">
      ${row('theme', '暖纸主题和更好的中文字体')}
      ${row('handoff', '一键交接摘要')}
      ${row('contextBreakdown', '上下文占用拆解')}
      ${row('statusLight', '工作状态灯')}
      ${row('quotaAlert', '额度不足时提醒')}
    </div><p class="jp-muted">改完会马上保存。这些功能都只在本机工作，不会改官方安装包。</p>`;
  }

  function onClick(event) {
    const action = event.target.closest('[data-act], [data-set]') ;
    if (!action) return;
    const act = action.getAttribute('data-act');
    const key = action.getAttribute('data-set');
    if (key) {
      send('setSetting', { key, value: action.checked });
      return;
    }
    if (act === 'copy') {
      const box = document.getElementById('jp-handoff-text');
      if (box) {
        box.select();
        try { document.execCommand('copy'); } catch {}
        try { navigator.clipboard?.writeText(box.value); } catch {}
      }
      return;
    }
    if (act === 'refresh-handoff') {
      send('handoff');
      return;
    }
    if (act === 'dismiss-quota') {
      send('dismissQuota');
      const banner = document.getElementById('jp-banner');
      banner?.classList.remove('show');
      return;
    }
    if (act === 'status') setPanel(state.panel === 'status' ? null : 'status', statusPanel());
    if (act === 'context') setPanel(state.panel === 'context' ? null : 'context', contextPanel());
    if (act === 'handoff') {
      setPanel('handoff', handoffPanel());
      send('handoff');
    }
    if (act === 'settings') setPanel(state.panel === 'settings' ? null : 'settings', settingsPanel());
  }

  function render() {
    const root = ensure();
    const s = state.settings;
    const dock = $('#jp-dock', root);
    const banner = $('#jp-banner', root);
    dock.style.display = (s.statusLight || s.handoff || s.contextBreakdown || true) ? 'flex' : 'none';
    $('#jp-dot', root)?.classList.remove('ready', 'running', 'waiting', 'error');
    $('#jp-dot', root)?.classList.add(s.statusLight ? (state.status.state || 'ready') : 'ready');
    const statusBtn = root.querySelector('[data-act="status"]');
    const handoffBtn = root.querySelector('[data-act="handoff"]');
    const contextBtn = $('#jp-context-btn', root);
    if (statusBtn) statusBtn.style.display = s.statusLight ? '' : 'none';
    if (handoffBtn) handoffBtn.style.display = s.handoff ? '' : 'none';
    if (contextBtn) {
      contextBtn.style.display = s.contextBreakdown ? '' : 'none';
      const percent = state.context?.categories?.reduce((n, item) => n + (item.percent || 0), 0);
      const used = state.context?.total ? `${state.context.total}` : '';
      contextBtn.textContent = used ? `上下文 ${used}` : '上下文';
    }
    const statusLabel = $('#jp-status-label', root);
    if (statusLabel) statusLabel.textContent = s.statusLight ? (state.status.label || '就绪') : 'Jason Plus';
    applyTheme();

    if (s.quotaAlert && state.quota?.alerts?.length) {
      const text = state.quota.alerts.map(item => item.message).join('；');
      banner.innerHTML = `${escapeHtml(text)}<button data-act="dismiss-quota">知道了</button>`;
      banner.classList.add('show');
    } else {
      banner.classList.remove('show');
    }

    if (state.panel === 'status') setPanel('status', statusPanel());
    if (state.panel === 'context') setPanel('context', contextPanel());
    if (state.panel === 'settings') setPanel('settings', settingsPanel());
    if (state.panel === 'handoff') {
      const box = document.getElementById('jp-handoff-text');
      if (box && state.handoff) box.value = state.handoff;
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  globalThis.__jasonAgyPlus = {
    booted: true,
    alive: Date.now(),
    apply(payload) {
      if (!payload || typeof payload !== 'object') return 'bad';
      if (payload.settings) state.settings = { ...state.settings, ...payload.settings };
      if (payload.status) state.status = payload.status;
      if (payload.context) state.context = payload.context;
      if (payload.quota) state.quota = payload.quota;
      if (typeof payload.handoff === 'string') state.handoff = payload.handoff;
      render();
      return 'ok';
    },
    findConversationId() {
      const fromDom = document.querySelector('[data-conversation-id], [data-session-id]');
      const attr = fromDom?.getAttribute('data-conversation-id') || fromDom?.getAttribute('data-session-id');
      const href = String(location.href || '');
      const match = href.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)
        || href.match(/[a-zA-Z0-9_-]{16,80}/);
      return attr || match?.[0] || '';
    }
  };

  render();
  document.addEventListener('click', event => {
    const root = document.getElementById(ID);
    if (root && !root.contains(event.target)) {
      if (state.panel && state.panel !== 'handoff') setPanel(null);
    }
  });
  window.addEventListener('resize', () => placeDock(document.getElementById(ID)));
  return 'booted';
})();
