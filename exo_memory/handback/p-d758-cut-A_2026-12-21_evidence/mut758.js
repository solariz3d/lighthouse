// mut758.js <tree> <out-dir> [ids...] — A's D758 cut: string mutants on the tree's main.rs, ONE AT A TIME, in B's
// D757 mut4.js pattern (exo_memory/handback/p-d757-read4-B_2026-12-21_evidence/mut4.js). R2 and R6 are B's strings,
// copied verbatim. Each site must match exactly once or the mutant is "does not apply"; the file's sha1 is taken
// before and must match after the restore, or the script stops. rc 0 = SURVIVED, else KILLED (or does not compile).
// TOGETHER=1: the named mutants applied together, then the WHOLE bin once. Run it under heavy-run.js.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const [tree, out, ...only] = process.argv.slice(2);
const CARGO = path.join(process.env.USERPROFILE, '.cargo', 'bin', 'cargo.exe');
const TARGET = 'C:/consonance-scratch/a-d739-target';
const RS = 'consonance/src-tauri/src/main.rs';
const rust = (filter) => ({ cwd: 'consonance/src-tauri', cmd: CARGO, args: ['test', '--bin', 'consonance', '--', ...filter] });
const RF = ['usb_mode_removed', 'leave_wiring', 'leave_tests', 'sync_launch', 'launch_stamp', 'shutdown', 'publish_at_close', 'migrate_tail', 'spawn', 'close'];
const M = require('./mutants758.js').map((m) => ({ run: m.js ? { cwd: '.', cmd: process.execPath, args: [m.js] } : rust(RF), ...m }));
const sha = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
fs.mkdirSync(out, { recursive: true });
const env = { ...process.env, CARGO_TARGET_DIR: TARGET };
if (process.env.TOGETHER) {
  const file = path.join(tree, RS);
  const before = sha(file);
  const orig = fs.readFileSync(file);
  const crlf = orig.toString('utf8').includes('\r\n');
  let src = orig.toString('utf8').replace(/\r\n/g, '\n');
  for (const m of M.filter((x) => only.includes(x.id))) {
    const n = src.split(m.from).length - 1;
    if (n !== 1) { console.error(`${m.id}: site matched ${n}, nothing written`); process.exit(1); }
    src = src.replace(m.from, () => m.to);
  }
  fs.writeFileSync(file, crlf ? src.replace(/\n/g, '\r\n') : src);
  let r;
  try {
    r = spawnSync(CARGO, ['test', '--bin', 'consonance', '--no-fail-fast'], { cwd: path.join(tree, 'consonance/src-tauri'), encoding: 'utf8', maxBuffer: 1 << 28, env });
  } finally { fs.writeFileSync(file, orig); }
  if (sha(file) !== before) { console.error('RESTORE FAILED'); process.exit(3); }
  const log = (r.stdout || '') + (r.stderr || '');
  fs.writeFileSync(path.join(out, `together-${only.join('-')}.txt`), log);
  console.log(`together ${only.join('+')}: rc ${r.status} | ${(log.match(/test result: [^\n]*/g) || []).pop()} | failed: ${[...log.matchAll(/^test (\S+) \.\.\. FAILED$/gm)].map((x) => x[1]).join('; ')}`);
  console.log('restored: ' + before);
  process.exit(0);
}
const rows = [];
for (const m of M) {
  if (only.length && !only.includes(m.id)) continue;
  const file = path.join(tree, m.file || RS);
  const before = sha(file);
  const raw = fs.readFileSync(file, 'utf8');
  const src = raw.replace(/\r\n/g, '\n');
  const crlf = raw.includes('\r\n');
  const n = src.split(m.from).length - 1;
  if (n !== 1) { rows.push(`${m.id} | ${m.name} | does not apply (matched ${n})`); console.log(rows[rows.length - 1]); continue; }
  const next = src.replace(m.from, () => m.to);
  if (process.env.DRY) { rows.push(`${m.id} | applies`); console.log(rows[rows.length - 1]); continue; }
  const orig = fs.readFileSync(file);
  fs.writeFileSync(file, crlf ? next.replace(/\n/g, '\r\n') : next);
  let r;
  try {
    r = spawnSync(m.run.cmd, m.run.args, { cwd: path.join(tree, m.run.cwd), encoding: 'utf8', maxBuffer: 1 << 28, env });
  } finally {
    fs.writeFileSync(file, orig);
  }
  if (sha(file) !== before) { console.error(`RESTORE FAILED for ${file}`); process.exit(3); }
  const log = (r.stdout || '') + (r.stderr || '') + (r.error ? '\nSPAWN ERROR ' + r.error.message : '');
  fs.writeFileSync(path.join(out, `mutant-${m.id}.txt`), log);
  const failed = [...log.matchAll(/^test (\S+) \.\.\. FAILED$/gm)].map((x) => x[1]);
  const summary = (log.match(/test result: [^\n]*|\d+ passed, \d+ failed/g) || []).pop() || '';
  const verdict = r.error ? 'NOT RUN' : r.status === 0 ? 'SURVIVED' : /error\[E\d+\]/.test(log) ? 'does not compile' : 'KILLED';
  rows.push(`${m.id} | ${m.name} | ${verdict} (rc ${r.status}) | ${summary} | ${failed.slice(0, 3).join('; ')}`);
  console.log(rows[rows.length - 1]);
}
fs.writeFileSync(path.join(out, 'mut758-table.txt'), rows.join('\n') + '\n');
console.log('\n' + rows.join('\n'));
