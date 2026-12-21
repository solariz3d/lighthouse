// D752 gates2, third fix (O): mutants of the touched source files. Each swaps one exact string (it must occur once), runs that file's WHOLE test file, records the
// failed rows, and restores the file byte-equal (checked). A baseline run first. usage: node mutate.js <worktree root> [id,...]
const fs = require('fs'), cp = require('child_process'), path = require('path');
const root = process.argv[2], ev = __dirname;
const DG = 'consonance/hooks/delete-gate.js', TT = 'consonance/tools/touched-tests.js';
const T = { [DG]: ['--test', '--test-concurrency=1', 'consonance/hooks/delete-gate.test.js'], [TT]: ['consonance/tools/touched-tests.test.js'] };
const BT = '`';
const M = [
  ["F1 a cut cd computes its own folder", DG, "if (second && at + seg.length < text.length && /[`(){}'\"]/.test(text[at + seg.length])) {", "if (false) {"],
  ["F2 a cut at a quote is not seen as a cut", DG, "/[`(){}'\"]/.test(text[at + seg.length])", "/[`(){}]/.test(text[at + seg.length])"],
  ["F3 a cut cd keeps the folder it had", DG, "if (f) dir = f.dir;", ""],
  ["F4 the first reading records the session folder", DG, "if (!second) firstDirs.push({ at, end: at + seg.length, dir });", "if (!second) firstDirs.push({ at, end: at + seg.length, dir: path.resolve(cwd || process.cwd()) });"],
  ["F5 the second reading skips - as a flag", DG, "(second && w[i] === '-')", "(false)"],
  ["F6 both readings take - as cd -", DG, "(second && w[i] === '-')", "(w[i] === '-')"],
  ["F7 the offset match excludes the piece end", DG, "p.at <= at && at <= p.end", "p.at <= at && at < p.end"],
];
const only = process.argv[3] ? process.argv[3].split(',') : null;
const files = [...new Set(M.filter(([n]) => !only || only.some((o) => n.startsWith(o + ' '))).map((m) => m[1]))];
const rows = [];
const runT = (rel) => cp.spawnSync(process.execPath, T[rel], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 900000 });
for (const rel of files) {
  const r = runT(rel), s = String(r.stdout || '').replace(/\x1b\[[0-9;]*m/g, '');
  rows.push(`BASE ${T[rel].slice(-1)[0]}\texit ${r.status}; ${(s.match(/^ℹ tests \d+|^touched-tests-self: .*/m) || ['?'])[0]} ${(s.match(/^ℹ fail \d+/m) || [''])[0]}`);
  if (r.status !== 0) { console.log(rows.join('\n')); throw new Error('baseline red: ' + rel); }
}
for (const [name, rel, from, to] of M) {
  if (only && !only.some((o) => name.startsWith(o + ' '))) continue;
  const file = path.join(root, rel), orig = fs.readFileSync(file, 'utf8');
  const k = orig.split(from).length - 1;
  if (k !== 1) { rows.push(`${name}\tNOT APPLIED (${k} matches)`); continue; }
  fs.writeFileSync(file, orig.replace(from, () => to));
  let r; try { r = runT(rel); } finally { fs.writeFileSync(file, orig); }
  if (fs.readFileSync(file, 'utf8') !== orig) throw new Error('restore failed: ' + file);
  const out = String(r.stdout || '').replace(/\x1b\[[0-9;]*m/g, '');
  const failed = [...out.matchAll(/^(?:✖|  FAIL) (.+?)(?: \(\d|$)/gm)].map((m) => m[1].trim()).filter((x, i, a) => a.indexOf(x) === i && x !== 'failing tests:');
  rows.push(`${name}\t${r.status === 0 ? 'SURVIVED' : failed.length ? `KILLED by ${failed.length}: ${failed.join(' | ')}` : `KILLED (exit ${r.status}, no row named${r.error ? ': ' + r.error.message : ''})`}`);
  fs.writeFileSync(path.join(ev, 'mutants3.tsv'), rows.join('\n') + '\n');
}
fs.writeFileSync(path.join(ev, 'mutants3.tsv'), rows.join('\n') + '\n');
console.log(rows.join('\n'));
