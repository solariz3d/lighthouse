// D749 baton (C): one mutation run over lap_holders.rs's changed lines. Each mutant is one exact string swap; a swap whose
// anchor is not found once is NOT APPLIED and never counts. Run: node mutants.js <worktree> <cargo.exe>
// The source is restored after every mutant and checked byte-equal at the end.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const [wt, cargo] = process.argv.slice(2);
if (!wt || !cargo) { console.error('usage: node mutants.js <worktree> <cargo.exe>'); process.exit(2); }
const file = path.join(wt, 'consonance/src-tauri/src/lap_holders.rs');
const orig = fs.readFileSync(file, 'utf8');
const M = [
  ['M1 never retake (the base rule)', 'Some((l, LapState::Open(h), _)) => ChairDispatch::Retake { lap: l.to_string(), from: h.clone() },', 'Some((_l, LapState::Open(_h), _)) => ChairDispatch::Refuse,'],
  ['M2 retake on every refusal, open lap or not', '        _ => ChairDispatch::Refuse,\n    }\n}', '        _ => ChairDispatch::Retake { lap: String::new(), from: None },\n    }\n}'],
  ['M3 retake even when the rule allows', '        return ChairDispatch::Deliver;\n', '        let _ = ();\n'],
  ['M4 the retake forgets whose turn it took', 'ChairDispatch::Retake { lap: l.to_string(), from: h.clone() }', 'ChairDispatch::Retake { lap: l.to_string(), from: None }'],
  ['M5 retake only a NAMED lap', 'Some((l, LapState::Open(h), _)) => ChairDispatch::Retake', 'Some((l, LapState::Open(h), LapSource::Named)) => ChairDispatch::Retake'],
  ['M6 the row hands the lap to the panes', '"chain": "working", "holder": "chair", "at": at', '"chain": "working", "holder": "panes", "at": at'],
  ['M7 the row is not a retake row', '"by": "chair", "gate": "retake" })', '"by": "app", "gate": "retake" })'],
  ['M8 the row carries no gate', '"by": "chair", "gate": "retake" })', '"by": "chair" })'],
  ['M9 the return row keeps the lap with the chair', '"chain": "working", "holder": to, "at": at', '"chain": "working", "holder": "chair", "at": at'],
  ['M10 the return row is not a rung row', '"by": "chair", "gate": "rung" })', '"by": "chair", "gate": "retake" })'],
];
let applied = 0, caught = 0, notApplied = 0;
const out = [];
for (const [name, from, to] of M) {
  const n = orig.split(from).length - 1;
  if (n !== 1) { notApplied++; out.push(`${name}: NOT APPLIED (anchor found ${n} times)`); continue; }
  fs.writeFileSync(file, orig.replace(from, to));
  applied++;
  const r = spawnSync(cargo, ['test', '--bin', 'consonance', '--', 'lap_holders::'], { cwd: path.join(wt, 'consonance/src-tauri'), encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20 });
  fs.writeFileSync(file, orig);
  const text = (r.stdout || '') + (r.stderr || '');
  const res = (text.match(/test result: .*/) || ['(no test result: build failed?)'])[0];
  const failed = text.split('\n').filter((l) => /^test .* FAILED$/.test(l)).map((l) => l.replace(/^test lap_holders::tests::/, '').replace(/ \.\.\. FAILED$/, ''));
  const isCaught = r.status !== 0 && failed.length > 0;
  if (isCaught) caught++;
  out.push(`${name}: ${isCaught ? 'CAUGHT' : 'SURVIVED'} rc=${r.status} ${res} by [${failed.join(', ')}]`);
  console.log(out[out.length - 1]);
}
const back = fs.readFileSync(file, 'utf8') === orig;
out.push(`applied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}; source restored byte-equal: ${back}`);
console.log(out[out.length - 1]);
fs.writeFileSync(path.join(__dirname, 'mutants.txt'), out.join('\n') + '\n');
if (!back) process.exit(3);
