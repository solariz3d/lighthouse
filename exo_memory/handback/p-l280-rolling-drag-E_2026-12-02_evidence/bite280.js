// bite280.js <tree> [ids...]: mutants of the CODE (never the test) under the rewritten drag-cost rows. Each: a copy of src/ tools/ app/, each edit an exact
// string that must occur once (else NOT APPLIED), then app/test/core-extra-bank-drag-cost.test.js run on the copy (the correctness rows only, by name);
// prints per row ok / FAIL and the rows' diagnostics. CONTROL first: the unmutated copy.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [T, ...only] = process.argv.slice(2);
const EX = 'src/core/extend.js', AD = 'src/core/adapter.js';
const M = [
  ['CONTROL', []],
  ['M1 the core lays any extra bank the built road carries within 50°', [[EX, 'const BUILT_TOL = (0.5 * Math.PI) / 180;', 'const BUILT_TOL = (50 * Math.PI) / 180;']]],
  ['M2 the core lays an extra bank only within 0.1° of the built road', [[EX, 'const BUILT_TOL = (0.5 * Math.PI) / 180;', 'const BUILT_TOL = (0.1 * Math.PI) / 180;']]],
  ['M3 the core lays every extra bank without reading the built road', [[EX, 'function bankAsBuilt(doc, piece, deferred) {\n  if (!deferred.length) return;', 'function bankAsBuilt(doc, piece, deferred) {\n  return;']]],
  ['M4 the core skips the built road and a window may move a turning road\'s bank by 40°', [[EX, 'function bankAsBuilt(doc, piece, deferred) {\n  if (!deferred.length) return;', 'function bankAsBuilt(doc, piece, deferred) {\n  return;'], [AD, 'const BANK_TURN_KEEP = 4 * Math.PI / 180;', 'const BANK_TURN_KEEP = 40 * Math.PI / 180;']]],
  ['M5 the core skips the built road and a window may overshoot by 10°', [[EX, 'function bankAsBuilt(doc, piece, deferred) {\n  if (!deferred.length) return;', 'function bankAsBuilt(doc, piece, deferred) {\n  return;'], [AD, 'const BANK_WILD = 0.1 * Math.PI / 180;', 'const BANK_WILD = 10 * Math.PI / 180;']]],
  ['M6 the core skips the built road and the adapter\'s bank bar is a quarter', [[EX, 'function bankAsBuilt(doc, piece, deferred) {\n  if (!deferred.length) return;', 'function bankAsBuilt(doc, piece, deferred) {\n  return;'], [AD, 'const BANK_BAR = 29.4 / (10 * 170 * 170);', 'const BANK_BAR = 29.4 / (4 * 10 * 170 * 170);']]],
  ['M7 past the mark the core reads the built bank\'s distance from the document, at 0.1°', [[EX, 'if (s <= c.F) ok = Math.abs(b - v(s)) <= BUILT_TOL; else ok = b >= lo - BUILT_TOL && b <= hi + BUILT_TOL;', 'if (s <= c.F) ok = Math.abs(b - v(s)) <= BUILT_TOL; else ok = Math.abs(b - v(s)) <= BUILT_TOL / 5;']]],
  ['M8 a window is built 20 m along from where it lies', [[AD, 'if (x >= w.a && x <= w.b) return quinticAt(w.c, (x - w.a) / (w.b - w.a));', 'if (x >= w.a && x <= w.b) return quinticAt(w.c, Math.max(0, (x - w.a - 20) / (w.b - w.a)));']]],
  ['M9 a window is built 2 m along from where it lies', [[AD, 'if (x >= w.a && x <= w.b) return quinticAt(w.c, (x - w.a) / (w.b - w.a));', 'if (x >= w.a && x <= w.b) return quinticAt(w.c, Math.max(0, (x - w.a - 2) / (w.b - w.a)));']]],
  ['M10 a window is built 5 m along from where it lies', [[AD, 'if (x >= w.a && x <= w.b) return quinticAt(w.c, (x - w.a) / (w.b - w.a));', 'if (x >= w.a && x <= w.b) return quinticAt(w.c, Math.max(0, (x - w.a - 5) / (w.b - w.a)));']]],
].filter(([id]) => !only.length || id === 'CONTROL' || only.some((o) => id.startsWith(o)));
const PATTERN = 'on the early piece|on the rolling piece';
for (const [id, edits] of M) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'e280-bite-'));
  try {
    for (const d of ['src', 'tools', 'app']) fs.cpSync(path.join(T, d), path.join(dir, d), { recursive: true });
    let applied = true;
    for (const [rel, a, b] of edits) { const f = path.join(dir, rel), s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), n = s.split(a).length - 1; if (n !== 1) { console.log(`${id}: NOT APPLIED (${n} in ${rel}: ${a.slice(0, 60)})`); applied = false; break; } fs.writeFileSync(f, s.replace(a, () => b)); }
    if (!applied) continue;
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', '--test-name-pattern', PATTERN, path.join(dir, 'app/test/core-extra-bank-drag-cost.test.js')], { encoding: 'utf8', env, timeout: 15 * 60 * 1000 });
    const lines = (r.stdout || '').split('\n'), rows = lines.filter((l) => /^(not )?ok \d/.test(l) && !/# SKIP/.test(l)).map((l) => `${l.startsWith('not') ? 'FAIL' : 'ok  '} ${l.replace(/^(not )?ok \d+ - D642: /, '').slice(0, 60)}`);
    const diag = lines.filter((l) => /^# (early piece|rolling piece)/.test(l)).map((l) => '    ' + l.slice(2));
    const why = lines.filter((l) => /^\s+error: /.test(l)).map((l) => '    ' + l.trim().slice(0, 150));
    console.log(`${id}:\n  ${rows.join('\n  ')}\n${diag.join('\n')}${why.length ? '\n' + why.join('\n') : ''}`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
