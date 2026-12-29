import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const moduleDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cliPackage = path.join(moduleDir, 'node_modules', '@adrkit', 'cli', 'package.json');
const adr = path.resolve(path.dirname(cliPackage), JSON.parse(fs.readFileSync(cliPackage, 'utf8')).bin.adr);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'adrkit-governance-'));

function run(args) {
  console.log('\n$ adr ' + args.join(' '));
  const p = spawnSync(process.execPath, [adr, ...args], {
    cwd: tmp, env: { ...process.env, NO_COLOR: '1' }, stdio: ['inherit', 'inherit', 'inherit']
  });
  if (p.error) throw p.error;
    console.log('(exit code: ' + p.status + ')');
  return p.status;
}

try {
  fs.mkdirSync(path.join(tmp, 'docs'), { recursive: true });
  fs.cpSync(path.join(moduleDir, 'docs', 'adr'), path.join(tmp, 'docs', 'adr'), { recursive: true });
  const name = fs.readdirSync(path.join(tmp, 'docs', 'adr')).find(f => f.startsWith('0005-'));
  if (!name) throw new Error('ADR 0005 was not found.');
  const relative = 'docs/adr/' + name;
  const file = path.join(tmp, relative);
  let text = fs.readFileSync(file, 'utf8');
  const end = text.indexOf('\n---', 4);
  if (!text.startsWith('---\n') || end < 0) throw new Error('ADR 0005 has no YAML frontmatter.');
  let meta = text.slice(0, end);
  // The sample records use block-style YAML. Reset only the agent approval fields.
  meta = meta.replace(/^status:.*$/m, 'status: accepted');
  meta = meta.replace(/^  ratifiedBy:.*(?:\n|$)/m, '');
  meta = meta.replace(/^review:\n(?:[ \t]+[^\n]*\n?)*/m, '');
  if (!/^  authoredBy: agent-drafted$/m.test(meta)) throw new Error('ADR 0005 is not agent-drafted.');
  const body = text.slice(end);
  fs.writeFileSync(file, meta + body);

  console.log('Temporary copy: ADR 0005 is accepted without a named human ratifier.');
  console.log('The files in your repository will not be changed.');
  const failed = run(['lint', relative]);
  if (failed !== 1) throw new Error('Expected the unratified record to fail lint.');

  fs.writeFileSync(file, meta.replace(/^status: accepted$/m, 'status: proposed') + body);
  console.log('\nSet the temporary ADR 0005 to proposed so a human can accept it.');
  if (run(['accept', '0005', '--by', '@alex-architect']) !== 0) throw new Error('Acceptance failed.');
  if (run(['lint']) !== 0) throw new Error('The temporary corpus did not pass lint.');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
