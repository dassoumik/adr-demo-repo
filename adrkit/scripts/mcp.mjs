import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Standalone stdio launcher for MCP clients.
const moduleDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const git = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: moduleDir, encoding: 'utf8' });
if (git.status !== 0) {
  console.error('MCP requires a Git repository. Run git init at the demo repository root first.');
  process.exit(1);
}
const gitRoot = fs.realpathSync(git.stdout.trim());
const adrDir = path.relative(gitRoot, fs.realpathSync(path.join(moduleDir, 'docs', 'adr'))).split(path.sep).join('/');
const bin = path.join(moduleDir, 'node_modules', '@adrkit', 'mcp', 'dist', 'bin.js');
const child = spawn(process.execPath, [bin, '--cwd', gitRoot, '--dir', adrDir], { cwd: moduleDir, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('error', e => { console.error(e.message); process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code ?? 1; });
