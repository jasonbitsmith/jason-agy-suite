import { startHost } from '../../lib/host.mjs';

const host = startHost();

const shutdown = () => {
  try { host.stop(); } catch {}
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

setInterval(() => {}, 60_000).unref?.();
