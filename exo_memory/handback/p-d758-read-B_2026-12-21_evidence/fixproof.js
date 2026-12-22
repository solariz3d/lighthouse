// fixproof.js <tree> <out> — B's D758 read: does the candidate fix row (fixrow.rs.txt, appended to main.rs IN SCRATCH)
// stand green on the clean tree (C0) and go red on B1, B2b and B4, and B2 and B5 (retire_wiring's own row, alone)?
// Restores main.rs and checks its sha1 at the end. Not a test file; requires none.
'use strict';
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const { spawnSync } = require('child_process');
const [tree, out] = process.argv.slice(2);
const CARGO = '%USERPROFILE%/.cargo/bin/cargo.exe';
const file = path.join(tree, 'consonance/src-tauri/src/main.rs');
const sha = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
const t = fs.readFileSync(path.join(__dirname, 'mut758b.js'), 'utf8');
const i = t.indexOf('const M = [');
const M = new Function('const RS = "x";' + t.slice(i, t.indexOf('\n];', i) + 3) + '; return M;')();
const row = fs.readFileSync(path.join(__dirname, 'fixrow.rs.txt'), 'utf8');
const before = sha(file); const orig = fs.readFileSync(file);
const crlf = orig.toString('utf8').includes('\r\n');
const base = orig.toString('utf8').replace(/\r\n/g, '\n');
fs.mkdirSync(out, { recursive: true });
const plan = [['C0', ['b_d758_fix_rows', 'retire_wiring']], ['B1', ['b_d758_fix_rows']], ['B2b', ['b_d758_fix_rows']], ['B4', ['b_d758_fix_rows']],
  ['B2', ['retire_wiring']], ['B5', ['retire_wiring']]];
const rows = [];
try {
  for (const [id, filter] of plan) {
    const m = M.find((x) => x.id === id);
    let src = base;
    const n = src.split(m.from).length - 1;
    if (n !== 1) { rows.push(`${id} does not apply (${n})`); continue; }
    src = src.replace(m.from, m.to) + row;
    fs.writeFileSync(file, crlf ? src.replace(/\n/g, '\r\n') : src);
    const r = spawnSync(CARGO, ['test', '--bin', 'consonance', '--', ...filter], { cwd: path.join(tree, 'consonance/src-tauri'), encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, CARGO_TARGET_DIR: 'C:/consonance-scratch/b-d739-target' } });
    const log = (r.stdout || '') + (r.stderr || '');
    fs.writeFileSync(path.join(out, `fix-${id}.txt`), log);
    const failed = [...log.matchAll(/^test (\S+) \.\.\. FAILED$/gm)].map((x) => x[1]);
    const msgs = [...log.matchAll(/panicked at [^\n]*\n([^\n]*)/g)].map((x) => x[1].slice(0, 140));
    rows.push(`${id} [${filter.join(' ')}] rc ${r.status} | ${(log.match(/test result: [^\n]*/g) || []).pop()} | ${failed.join('; ')} | ${msgs.join(' / ')}`);
    console.log(rows[rows.length - 1]);
  }
} finally { fs.writeFileSync(file, orig); }
if (sha(file) !== before) { console.error('RESTORE FAILED'); process.exit(3); }
console.log('restored: ' + before);
fs.writeFileSync(path.join(out, 'fixproof-table.txt'), rows.join('\n') + '\nrestored: ' + before + '\n');
