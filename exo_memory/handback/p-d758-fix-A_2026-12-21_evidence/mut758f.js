// mut758f.js <tree> <out-dir> — A's D758 fix: B's mutants (mut758b.js's table, read from B's file, not copied) on the tree
// WITH the new rows, one at a time, each under the filter whose module holds the row meant to kill it.
// Each site must match exactly once or the mutant is "does not apply"; main.rs's sha1 is taken before and must match
// after every restore, or the script stops. C0 is the control (no change) under the union of the filters: it must be
// green, or no kill below means anything. Not a test file; requires none. Run under heavy-run.js.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const [tree, out, mutFile] = process.argv.slice(2);
const CARGO = path.join(process.env.USERPROFILE, '.cargo', 'bin', 'cargo.exe');
const TARGET = 'C:/consonance-scratch/a-d739-target';
const RS = 'consonance/src-tauri/src/main.rs';
const t = fs.readFileSync(mutFile, 'utf8');
const i = t.indexOf('const M = [');
const M = new Function('const RS = "x";' + t.slice(i, t.indexOf('\n];', i) + 3) + '; return M;')();
const plan = [
  ['C0', ['l370_fixed_seat_retire', 'retire_wiring', 'leave_wiring']],
  ['B2b', ['l370_fixed_seat_retire']],
  ['B1', ['l370_fixed_seat_retire']],
  ['B4', ['l370_fixed_seat_retire']],
  ['B2', ['retire_wiring']],
  ['B5', ['retire_wiring']],
  ['B7', ['leave_wiring']],
  ['B8', ['leave_wiring']],
];
const sha = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
const file = path.join(tree, RS);
const env = { ...process.env, CARGO_TARGET_DIR: TARGET };
fs.mkdirSync(out, { recursive: true });
const summary = (log) => (log.match(/test result: [^\n]*/g) || []).pop() || '';
const failedOf = (log) => [...log.matchAll(/^test (\S+) \.\.\. FAILED$/gm)].map((x) => x[1]);
const msgsOf = (log) => [...log.matchAll(/panicked at [^\n]*\n([^\n]*)/g)].map((x) => x[1].slice(0, 120));
const before = sha(file);
const rows = [];
for (const [id, filter] of plan) {
  const m = M.find((x) => x.id === id);
  if (!m) { rows.push(`${id} | not in the mutant file`); console.log(rows[rows.length - 1]); continue; }
  const orig = fs.readFileSync(file);
  const raw = orig.toString('utf8');
  const crlf = raw.includes('\r\n');
  const src = raw.replace(/\r\n/g, '\n');
  const n = src.split(m.from).length - 1;
  if (n !== 1) { rows.push(`${id} | ${m.name} | does not apply (matched ${n})`); console.log(rows[rows.length - 1]); continue; }
  const next = src.replace(m.from, m.to);
  fs.writeFileSync(file, crlf ? next.replace(/\n/g, '\r\n') : next);
  let r;
  try {
    r = spawnSync(CARGO, ['test', '--bin', 'consonance', '--', ...filter], { cwd: path.join(tree, 'consonance/src-tauri'), encoding: 'utf8', maxBuffer: 1 << 28, env });
  } finally { fs.writeFileSync(file, orig); }
  if (sha(file) !== before) { console.error(`RESTORE FAILED for ${RS}`); process.exit(3); }
  const log = (r.stdout || '') + (r.stderr || '') + (r.error ? '\nSPAWN ERROR ' + r.error.message : '');
  fs.writeFileSync(path.join(out, `mutant-${id}.txt`), log);
  const compiled = /Compiling consonance/.test(log) ? 'compiled' : 'NOT RECOMPILED';
  const verdict = r.error ? 'NOT RUN' : r.status === 0 ? (id === 'C0' ? 'GREEN' : 'SURVIVED') : /error\[E\d+\]/.test(log) ? 'does not compile' : (id === 'C0' ? 'RED (control!)' : 'KILLED');
  rows.push(`${id} [${filter.join(' ')}] | ${m.name} | ${verdict} (rc ${r.status}, ${compiled}) | ${summary(log)} | ${failedOf(log).join('; ')} | ${msgsOf(log).join(' / ')}`);
  console.log(rows[rows.length - 1]);
}
console.log('restored: ' + sha(file));
fs.writeFileSync(path.join(out, 'mut758f-table.txt'), rows.join('\n') + '\nrestored: ' + sha(file) + '\n');
