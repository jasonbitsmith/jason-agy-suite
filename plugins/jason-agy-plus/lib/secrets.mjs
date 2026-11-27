const SECRET_RE = /((?:api[_-]?key|secret|passwd|password|token|bearer|authorization)\s*[:=]\s*)(['"`]?)([^\s'"`]{8,})\2/gi;
const JWT_RE = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g;

export function maskSecrets(text) {
  return String(text || '')
    .replace(SECRET_RE, (_, label, quote) => `${label}${quote || ''}***${quote || ''}`)
    .replace(JWT_RE, '***');
}

export function redactEmail(value) {
  return String(value || '').replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '***');
}
