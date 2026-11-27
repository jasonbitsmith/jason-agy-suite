import { homedir } from 'node:os';
import { join } from 'node:path';

export const PLUGIN_ID = 'jason-agy-plus';
export const PLUGIN_VERSION = '1.0.0';

export function homeDir(home = homedir()) {
  return home;
}

export function geminiDir(home = homedir()) {
  return join(home, '.gemini');
}

export function appDataDir(home = homedir(), env = process.env) {
  return env.ANTIGRAVITY_APP_DATA_DIR || join(home, '.gemini', 'antigravity');
}

export function userDataDir(home = homedir(), env = process.env, platform = process.platform) {
  if (env.ANTIGRAVITY_USER_DATA_DIR) return env.ANTIGRAVITY_USER_DATA_DIR;
  if (platform === 'win32') return join(env.APPDATA || join(home, 'AppData', 'Roaming'), 'Antigravity');
  if (platform === 'darwin') return join(home, 'Library', 'Application Support', 'Antigravity');
  return join(env.XDG_CONFIG_HOME || join(home, '.config'), 'Antigravity');
}

export function pluginInstallDir(home = homedir()) {
  return join(home, '.gemini', 'config', 'plugins', PLUGIN_ID);
}

export function pluginDataDir(home = homedir()) {
  return join(home, '.gemini', 'antigravity', 'plugin_data', PLUGIN_ID);
}

export function powertoolsQuotaPath(home = homedir()) {
  return join(home, '.gemini', 'antigravity', 'plugin_data', 'agy-powertools', 'quota-samples.json');
}

export function devToolsPortFile(home = homedir(), env = process.env, platform = process.platform) {
  return env.ANTIGRAVITY_CDP_PORT_FILE
    || env.AGY_BROWSER_ACTIVE_PORT_FILE
    || join(userDataDir(home, env, platform), 'DevToolsActivePort');
}

export function transcriptPath(conversationId, home = homedir(), env = process.env) {
  return join(appDataDir(home, env), 'brain', conversationId, '.system_generated', 'logs', 'transcript.jsonl');
}

export function brainDir(home = homedir(), env = process.env) {
  return join(appDataDir(home, env), 'brain');
}

export const TOKEN_FILE_NAMES = new Set([
  'accounts.json',
  'oauth_creds.json',
  'antigravity-oauth-token',
  'google_accounts.json',
  'credentials.json',
  'token.json',
  'tokens.json'
]);
