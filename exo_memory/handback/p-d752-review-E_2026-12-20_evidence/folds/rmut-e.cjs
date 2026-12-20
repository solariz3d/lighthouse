// D752 review (E): folds' two pinned asserts, the chair's two mutants plus one varied mutant for each, run as a control and one swap each.
// NOT APPLIED unless the anchor occurs once; CAUGHT only when a named test fails (a build error is not a catch); each source restored and checked byte-equal.
// usage: node rmut-e.cjs <worktree> <cargo> <outFile>
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [wt, cargo, outFile] = process.argv.slice(2);
if (!wt || !cargo || !outFile) { console.error('usage: rmut-e.cjs <worktree> <cargo> <outFile>'); process.exit(2); }
const src = (f) => path.join(wt, 'consonance/src-tauri/src', f);
const HB = (v, r) => `hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), ${v}, ${r}, now_ms()))]));\n            }`;
const M = [
  ['M1 (chair, D749 E1): the debt gate hands back with None', 'mcp.rs',
    HB('msg', 'retaken') + '\n        }\n        // THE SEAL GATE', HB('msg', 'None') + '\n        }\n        // THE SEAL GATE'],
  ['M2 (E, varied): the SEAL gate hands back with None', 'mcp.rs',
    HB('msg', 'retaken') + '\n            SealVerdict::Allow(Some(line))', HB('msg', 'None') + '\n            SealVerdict::Allow(Some(line))'],
  ['M3 (chair, D751 E1): the form-return count is read under &key', 'graph.rs',
    'form_return(&lap, &p.from, &quick, form_returned(&fkey)) {', 'form_return(&lap, &p.from, &quick, form_returned(&key)) {'],
  ['M4 (E, varied): &key in the code, the &fkey call left in a trailing comment', 'graph.rs',
    'form_return(&lap, &p.from, &quick, form_returned(&fkey)) {', 'form_return(&lap, &p.from, &quick, form_returned(&key)) { // form_returned(&fkey)'],
];
const FILTERS = ['mcp::', 'graph::'];
const run = () => {
  const r = spawnSync(cargo, ['test', '--bin', 'consonance', '--', ...FILTERS], { cwd: path.join(wt, 'consonance/src-tauri'), encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20 });
  const text = (r.stdout || '') + (r.stderr || '');
  const res = (text.match(/test result: .*/) || ['(no test result: build failed?)'])[0].trim();
  const failed = text.split('\n').filter((l) => /^test .* FAILED\r?$/.test(l)).map((l) => l.replace(/^test /, '').replace(/ \.\.\. FAILED\r?$/, ''));
  return { status: r.status, res, failed, text };
};
const out = [], say = (l) => { out.push(l); console.log(l); };
say(`tree ${wt}; CARGO_TARGET_DIR=${process.env.CARGO_TARGET_DIR}; filters ${FILTERS.join(' ')}`);
const c = run();
say(`control: rc=${c.status} ${c.res} failed=[${c.failed.join(', ')}]`);
if (c.status !== 0) { fs.writeFileSync(outFile + '.control.log', c.text); say('CONTROL NOT GREEN - no mutant result means anything'); fs.writeFileSync(outFile, out.join('\n') + '\n'); process.exit(1); }
let allBack = true;
for (const [name, f, from, to] of M) {
  const file = src(f), orig = fs.readFileSync(file, 'utf8');
  const n = orig.split(from).length - 1;
  if (n !== 1) { say(`${name}: NOT APPLIED (anchor found ${n} times)`); continue; }
  fs.writeFileSync(file, orig.replace(from, () => to));
  let r;
  try { r = run(); } finally { fs.writeFileSync(file, orig); }
  const back = fs.readFileSync(file, 'utf8') === orig; allBack = allBack && back;
  const k = r.status !== 0 && r.failed.length > 0;
  say(`${name}: ${k ? 'CAUGHT' : 'SURVIVED'} rc=${r.status} ${r.res} by [${r.failed.join(', ')}]; restored byte-equal: ${back}`);
}
say(`every source restored byte-equal: ${allBack}`);
fs.writeFileSync(outFile, out.join('\n') + '\n');
if (!allBack) process.exit(3);
