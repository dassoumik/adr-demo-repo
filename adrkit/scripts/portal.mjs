import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The upstream portal resolves paths from the Git root.
// Build a temporary snapshot so this module's paths remain relative to adrkit/.
const here = path.dirname(fileURLToPath(import.meta.url));
const moduleDir = path.resolve(here, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'adrkit-portal-'));
const snapshot = path.join(tmp, 'snapshot');
fs.mkdirSync(snapshot);

function run(command, args, options = {}) {
  const p = spawnSync(command, args, { encoding: 'utf8', ...options });
  if (p.error) throw p.error;
  if (p.status !== 0) {
    throw new Error((p.stderr || p.stdout || command + ' failed').toString().trim());
  }
  return p.stdout;
}
const excluded = new Set(['.git', 'node_modules', '_site', '.adrkit-corpus.json']);

try {
  let files;
  try {
    files = run('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '.'], { cwd: moduleDir })
      .split('\0').filter(Boolean);
  } catch (e) {
    if (e.code === 'ENOENT') throw e;
    files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(path.join(moduleDir, dir), { withFileTypes: true })) {
        if (excluded.has(entry.name)) continue;
        const rel = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(rel);
        else if (entry.isFile()) files.push(rel);
      }
    };
    walk('');
  }
  for (const file of new Set(files)) {
    if (file.split(/[\\/]/).some(p => excluded.has(p))) continue;
    const src = path.join(moduleDir, file);
    if (!fs.existsSync(src) || !fs.lstatSync(src).isFile()) continue;
    const dst = path.join(snapshot, file);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
  run('git', ['init', '-q'], { cwd: snapshot });
  run('git', ['add', '.'], { cwd: snapshot });

  const generated = path.join(tmp, 'site');
  const env = { ...process.env };
  delete env.ADRKIT_SERVER_ROOT;
  const p = spawnSync(process.execPath, [path.join(moduleDir, 'vendor', 'portal-build.mjs'), 'docs/adr', generated], {
    cwd: snapshot, env, encoding: 'utf8'
  });
  if (p.error) throw p.error;
  if (p.stderr) process.stderr.write(p.stderr);
  if (p.status !== 0) throw new Error('Portal build failed. Run npm run adr:lint and fix any errors.');

  const output = path.join(moduleDir, '_site');
  fs.rmSync(output, { recursive: true, force: true });
  fs.cpSync(generated, output, { recursive: true });
  console.log('Generated adrkit portal in _site');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
