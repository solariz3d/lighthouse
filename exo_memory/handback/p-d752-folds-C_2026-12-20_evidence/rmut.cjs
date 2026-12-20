// D752 folds, C: the two review mutants (D749 E1 in mcp.rs, D751 E1 in graph.rs), run as a control and one swap each.
// NOT APPLIED unless the anchor occurs once; CAUGHT only when a named test fails (a build error is not a catch); each source restored and checked byte-equal.
// usage: node rmut.cjs <worktree> <cargo> <outFile>
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [wt, cargo, outFile] = process.argv.slice(2);
if (!wt || !cargo || !outFile) { console.error('usage: rmut.cjs <worktree> <cargo> <outFile>'); process.exit(2); }
const src = (f) => path.join(wt, 'consonance/src-tauri/src', f);
const HB = (v, r) => `Content::text(hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), ${v}, ${r}, now_ms()))`;
const M = [
  ['D749 E1: the debt-gate refusal hands back with None (the call kept, the lap dropped)', 'mcp.rs',
    HB('msg', 'retaken') + ']));\n            }\n        }\n        // THE SEAL GATE',
    HB('msg', 'None') + ']));\n            }\n        }\n        // THE SEAL GATE'],
  ['D751 E1: the form-return count is read under &key, not &fkey (the bound never bites)', 'graph.rs',
    'form_return(&lap, &p.from, &quick, form_returned(&fkey))',
    'form_return(&lap, &p.from, &quick, form_returned(&key))'],
];
const FILTERS = ['mcp::', 'graph::', 'lap_holders::'];
const run = () => {
  const r = spawnSync(cargo, ['test', '--bin', 'consonance', '--', ...FILTERS], { cwd: path.join(wt, 'consonance/src-tauri'), encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20 });
  const text = (r.stdout || '') + (r.stderr || '');
  const res = (text.match(/test result: .*/) || ['(no test result: build failed?)'])[0].trim();
  const failed = text.split('\n').filter((l) => /^test .* FAILED\r?$/.test(l)).map((l) => l.replace(/^test /, '').replace(/ \.\.\. FAILED\r?$/, ''));
  return { status: r.status, res, failed, text };
};
const out = [], say = (l) => { out.push(l); console.log(l); };
const c = run();
say(`control: rc=${c.status} ${c.res} failed=[${c.failed.join(', ')}]`);
if (c.status !== 0) { fs.writeFileSync(outFile + '.control.log', c.text); say('CONTROL NOT GREEN - no mutant result means anything'); fs.writeFileSync(outFile, out.join('\n') + '\n'); process.exit(1); }
let applied = 0, caught = 0, na = 0, allBack = true;
for (const [name, f, from, to] of M) {
  const file = src(f), orig = fs.readFileSync(file, 'utf8');
  const n = orig.split(from).length - 1;
  if (n !== 1) { na++; say(`${name}: NOT APPLIED (anchor found ${n} times)`); continue; }
  fs.writeFileSync(file, orig.replace(from, () => to)); applied++;
  let r;
  try { r = run(); } finally { fs.writeFileSync(file, orig); }
  const back = fs.readFileSync(file, 'utf8') === orig; allBack = allBack && back;
  const k = r.status !== 0 && r.failed.length > 0; if (k) caught++;
  say(`${name}: ${k ? 'CAUGHT' : 'SURVIVED'} rc=${r.status} ${r.res} by [${r.failed.join(', ')}]; restored byte-equal: ${back}`);
}
say(`applied ${applied} / caught ${caught} / NOT APPLIED ${na}; every source restored byte-equal: ${allBack}`);
fs.writeFileSync(outFile, out.join('\n') + '\n');
if (!allBack) process.exit(3);
