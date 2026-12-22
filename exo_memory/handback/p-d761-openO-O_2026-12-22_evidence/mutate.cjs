// node mutate.cjs <worktree> : the tests said to be unable to fail. Each row changes the code its test guards, in the worktree, runs that test file, and
// puts the file back byte for byte. A baseline (no change) runs first for each file. Prints pass/fail/skip counts and the names that went red.
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const WT = path.resolve(process.argv[2]), C = path.join(WT, 'consonance'), BUILT = 'C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/target';
const ROWS = {
  'ui/chain-indicator.test.js': [
    { id: 'chip-handler', file: 'HANDLER', from: /(tauri::generate_handler!\[(?:(?!tauri::generate_handler!\[)[\s\S])*?)\bchain_state\b,?/g, last: true, to: '$1' },
    ...['open', 'lap', 'holder', 'age_ms', 'self_reported', 'also_open', 'unreadable'].map((f) => ({ id: 'chip-field-' + f, file: 'src-tauri/src/record.rs', struct: f })),
  ],
  'tools/open-items-build.test.js': [
    { id: 'items-ignores-CARGO_TARGET_DIR', file: 'tools/open-items.js', from: /process\.env\.CARGO_TARGET_DIR/g, to: 'process.env.NO_SUCH_VARIABLE' },
  ],
};
const runTest = (t, env = {}) => new Promise((done) => { const p = spawn(process.execPath, [t], { cwd: C, env: { ...process.env, ...env }, windowsHide: true }); let o = ''; p.stdout.on('data', (d) => { o += d; }); p.stderr.on('data', (d) => { o += d; });
  p.on('close', (code) => done({ code, red: [...o.matchAll(/^\s*(?:not ok(?: \d+)?|✖|FAIL|fail|✗|x)\s*[-–:]?\s*(.{0,130})/gm)].map((m) => m[1].trim()).slice(0, 4), skips: (o.match(/# SKIP|﹣/g) || []).length, tail: o.trim().split('\n').slice(-3).join(' | ').slice(0, 260) })); });
(async () => {
  const lanes = Object.entries(ROWS).map(async ([test, rows]) => {
    const env = test.includes('open-items') ? { CARGO_TARGET_DIR: BUILT } : {};
    const base = await runTest(test, env); console.log(`BASE  ${test}  exit ${base.code}  skips ${base.skips}  ${base.code ? base.red.join(' ; ') || base.tail : base.tail}`);
    for (const r of rows) {
      let file = r.file;
      if (file === 'HANDLER') file = 'src-tauri/src/' + fs.readdirSync(path.join(C, 'src-tauri/src')).filter((f) => f.endsWith('.rs')).find((f) => { const s = fs.readFileSync(path.join(C, 'src-tauri/src', f), 'utf8'); const i = s.lastIndexOf('tauri::generate_handler!['); return i >= 0 && /\bchain_state\b/.test(s.slice(i, s.indexOf('])', i))); });
      const p = path.join(C, file), was = fs.readFileSync(p); let s = was.toString('utf8'), n;
      if (r.struct) { const i = s.indexOf('struct ChainState {'), j = s.indexOf('\n}', i); n = s.slice(0, i) + s.slice(i, j).replace(new RegExp('\\b' + r.struct + ':'), 'renamed_away:') + s.slice(j); }
      else if (r.last) { const i = s.lastIndexOf('tauri::generate_handler!['); n = s.slice(0, i) + s.slice(i).replace(/\bchain_state\b,?/, ''); }
      else n = s.replace(r.from, r.to);
      if (n === s) { console.log(`${r.id}: NOT APPLIED`); continue; }
      try { fs.writeFileSync(p, n); const x = await runTest(test, env); console.log(`${r.id}  (${file})  ${x.code ? 'RED' : 'STAYED GREEN'}  ${x.red.join(' ; ')}`); } finally { fs.writeFileSync(p, was); }
    }
  });
  await Promise.all(lanes);
})();
