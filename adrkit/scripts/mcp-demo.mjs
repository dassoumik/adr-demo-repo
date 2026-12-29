import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import readline from 'node:readline';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const moduleDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkgFile = path.join(moduleDir, 'node_modules', '@adrkit', 'mcp', 'package.json');
const bin = path.join(path.dirname(pkgFile), 'dist', 'bin.js');
const git = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: moduleDir, encoding: 'utf8' });
if (git.status !== 0) {
  console.error('MCP requires a Git repository. Run git init at the demo repository root first.');
  process.exit(1);
}
const gitRoot = fs.realpathSync(git.stdout.trim());
const adrDir = path.relative(gitRoot, fs.realpathSync(path.join(moduleDir, 'docs', 'adr'))).split(path.sep).join('/');
const child = spawn(process.execPath, [bin, '--cwd', gitRoot, '--dir', adrDir], {
  cwd: moduleDir, stdio: ['pipe', 'pipe', 'inherit']
});
const pending = new Map();
let id = 0;
readline.createInterface({ input: child.stdout }).on('line', line => {
  if (!line.trim()) return;
  try {
    const msg = JSON.parse(line);
    if (pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    }
  } catch (e) { console.error(e.message); }
});
function req(method, params) {
  return new Promise((resolve, reject) => {
    const n = ++id;
    const timer = setTimeout(() => reject(new Error('MCP timeout: ' + method)), 10000);
    pending.set(n, { resolve, reject, timer });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: n, method, params }) + '\n');
  });
}
try {
  await req('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'adr-demo', version: '1.0' } });
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const res = await req('tools/call', { name: 'list_superseded', arguments: {} });
  if (res.isError) throw new Error(JSON.stringify(res));
  if (process.argv.includes('--json')) console.log(JSON.stringify(res, null, 2));
  else {
    console.log('MCP tool: list_superseded');
    for (const c of res.content || []) if (c.type === 'text') console.log(c.text);
    for (const item of res.structuredContent.result.items) {
      console.log('\n' + item.id + '  [' + item.status + '] ' + item.title);
      const target = item.supersededBy?.target;
      if (target) console.log('superseded by ' + target.id + '  [' + target.status + '] ' + target.title);
    }
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  for (const p of pending.values()) clearTimeout(p.timer);
  child.stdin.end();
  child.kill();
}
