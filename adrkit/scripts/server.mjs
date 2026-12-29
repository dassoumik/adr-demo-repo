import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const moduleDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(moduleDir);
const head = spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd: moduleDir, encoding: 'utf8' });
const commit = head.status === 0 ? head.stdout.trim() : '';
if (!/^[0-9a-f]{40}$/.test(commit)) {
  console.error('The REST server needs a Git commit. Initialize Git at the repository root and commit the demo files first.');
  process.exit(1);
}
fs.writeFileSync(path.join(moduleDir, '.adrkit-corpus.json'), JSON.stringify({ commit }) + '\n');
process.env.ADRKIT_SERVER_ROOT = moduleDir;
process.env.ADRKIT_SERVER_CORPORA = 'demo=.';
process.env.ADRKIT_SERVER_PORT ||= '4021';
process.env.ADRKIT_SERVER_HOST = '127.0.0.1';
await import('../vendor/server.mjs');
