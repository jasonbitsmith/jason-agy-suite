import { existsSync, readFileSync } from 'node:fs';
import { devToolsPortFile } from './paths.mjs';

export function readDebugPort({ home, env, platform, portFile } = {}) {
  const file = portFile || devToolsPortFile(home, env, platform);
  if (!existsSync(file)) return 0;
  try {
    const first = readFileSync(file, 'utf8').split(/\r?\n/)[0].trim();
    const port = Number(first);
    return Number.isInteger(port) && port > 0 && port < 65536 ? port : 0;
  } catch {
    return 0;
  }
}

export async function listTargets(port, { fetchFn = fetch, timeoutMs = 2000 } = {}) {
  const res = await fetchFn(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`无法读取调试端口 ${port}`);
  return res.json();
}

export function isMainTarget(target = {}) {
  const url = String(target.url || '');
  const type = String(target.type || '');
  if (!['page', 'app', 'other'].includes(type) && type) return false;
  if (/^devtools:/i.test(url) || url === 'about:blank') return false;
  if (/chrome-extension:|devtools:\/\//i.test(url)) return false;
  if (/\/powertools(?:\/|$)/i.test(url)) return false;
  if (/plugin:\/\/(?:agy-powertools|jason-agy-plus)/i.test(url)) return false;
  if (/swarm/i.test(url) && !/hub/i.test(url)) return false;
  return /antigravity|googleusercontent|localhost|127\.0\.0\.1|file:\/\/|app:\/\//i.test(url) || type === 'page';
}

export function createCdpSession(webSocketUrl, { WebSocketImpl = WebSocket } = {}) {
  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();
  const ws = new WebSocketImpl(webSocketUrl);
  let opened = false;

  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('调试连接超时')), 5000);
    ws.addEventListener('open', () => {
      opened = true;
      clearTimeout(timer);
      resolve();
    });
    ws.addEventListener('error', error => {
      clearTimeout(timer);
      if (!opened) reject(error || new Error('调试连接失败'));
    });
  });

  ws.addEventListener('message', event => {
    let message;
    try {
      message = JSON.parse(String(event.data));
    } catch {
      return;
    }
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message || 'CDP error'));
      else resolve(message.result);
      return;
    }
    if (message.method) {
      const handlers = listeners.get(message.method) || [];
      for (const handler of handlers) {
        try { handler(message.params || {}); } catch {}
      }
    }
  });

  ws.addEventListener('close', () => {
    opened = false;
    for (const { reject } of pending.values()) reject(new Error('调试连接已关闭'));
    pending.clear();
  });

  return {
    ready,
    get open() {
      return opened && ws.readyState === WebSocketImpl.OPEN;
    },
    on(method, handler) {
      const list = listeners.get(method) || [];
      list.push(handler);
      listeners.set(method, list);
      return () => {
        listeners.set(method, (listeners.get(method) || []).filter(item => item !== handler));
      };
    },
    async send(method, params = {}) {
      await ready;
      const id = nextId++;
      const result = new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        setTimeout(() => {
          if (pending.has(id)) {
            pending.delete(id);
            reject(new Error(`CDP 超时: ${method}`));
          }
        }, 8000);
      });
      ws.send(JSON.stringify({ id, method, params }));
      return result;
    },
    close() {
      try { ws.close(); } catch {}
    }
  };
}
