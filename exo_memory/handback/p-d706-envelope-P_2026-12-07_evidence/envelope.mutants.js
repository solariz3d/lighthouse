'use strict';
// envelope.mutants.js (pane P, D706): each mutant breaks one rule of envelope.js; the suite must go red on every one.
// run: node envelope.mutants.js   (copies the module and the test into a scratch folder per mutant)
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const SRC = fs.readFileSync(path.join(__dirname, 'envelope.js'), 'utf8'), TEST = fs.readFileSync(path.join(__dirname, 'envelope.test.js'), 'utf8');
const M = [
  ['pct scale', '(p / 100)', '(p / 50)'], ['pct keeps NaN', '.filter(Number.isFinite).sort', '.sort'],
  ['band rounds', 'Math.floor(v / w) * w', 'Math.round(v / w) * w'], ['band takes negatives', 'v >= 0 ?', 'v >= -1e9 ?'],
  ['jump threshold wide', '3 * (Math.max', '300 * (Math.max'], ['air hold ignored', 'air[ab + 1] - air[aa] > 0', 'air[ab + 1] - air[aa] < 0'],
  ['jump window ignored', 'brk[b + 1] - brk[a + 1] > 0', 'brk[b + 1] - brk[a + 1] < 0'], ['latg unscaled', '* w / 9.81', '* w / 1'],
  ['acc sign', 'q.acc = slope(ts, vs)', 'q.acc = -slope(ts, vs)'],
  ['slip filter off', '!(Math.abs(q.srMax) <= srTol)', 'false'], ['minN in signature off', 'if (by[g].length >= minN)', 'if (by[g].length >= 0)'],
  ['one shared gear enough', 'if (g.length < 2) return false', 'if (g.length < 1) return false'], ['tolerance x10', '<= tol);', '<= 10 * tol);'],
  ['classify one gear', 'Object.keys(s).length < 2) return null', 'Object.keys(s).length < 1) return null'],
  ['slide at any gas', 'q.gas >= o.fullGas', 'true'], ['never thin', 'thin: a.length < o.minN, nAcc', 'thin: false, nAcc'],
  ['slide never thin', 'thin: a.length < o.minN, keep', 'thin: false, keep'],
  ['accel limit loose', 'else if (f.acc > c.accel)', 'else if (f.acc > c.accel + 100)'], ['brake limit loose', 'else if (f.acc < c.brake)', 'else if (f.acc < c.brake - 100)'],
  ['accel limit from any gas', 'q.gas >= o.fullGas && !(q.brake >= o.brakeOn)).map', 'true).map'], ['brake limit from any frame', 'a.filter((q) => q.brake >= o.brakeOn).map((q) => q.acc);', 'a.map((q) => q.acc);'],
  ['accel limit with too few frames', 'accel: ga.length >= o.minN ?', 'accel: ga.length >= 0 ?'], ['brake limit with too few frames', 'brake: br.length >= o.minN ?', 'brake: br.length >= 0 ?'],
  ['unknown brake passes', "if (f.acc < 0 && !Number.isFinite(c.brake)) out.push('unseen'); else ", ''],
  ['body course rate ignored', 'if (q.cr !== undefined) {', 'if (false) {'], ['body course rate unscaled', 'w = (sum / (2 * k + 1)) * Math.PI / 180', 'w = (sum / (2 * k + 1))'],
  ['course limit off', 'Math.abs(f.course) > c.course', 'false'], ['latg limit off', 'Math.abs(f.latg) > c.latg', 'false'],
  ['slide limit off', 'else if (f.acc > s.keep)', 'else if (false)'], ['unseen slide passes', "if (!s || s.thin) out.push('unseen')", "if (false) out.push('unseen')"],
  ['thin cell passes', 'if (!c || c.thin) return', 'if (!c) return'],
  // not a mutant: removing check()'s "if (!f.gearing)" guard is equivalent, since a frame with no gearing finds no cell and is unseen anyway (and buildEnvelope keeps no frame without one).
  ['backward crossings', 'if (!(up < 0 && uq >= 0)', 'if (!(up * uq <= 0)'], ['crossing wide', ') > W ||', ') > 1e9 ||'],
  ['crossing height', 'Math.abs(y - g.y) > H', 'false'], ['crossing across jump', '|| isJump(p, q)) continue', ') continue'],
  ['crossing not interpolated', 'p.tt + (q.tt - p.tt) * f', 'q.tt'],
  ['lap does not close', 'b.k !== (a.k + 1) % G', 'b.k !== a.k + 1'], ['off-layout ignored', 'd.every((x) => x <= maxD)', 'true'],
  ['p95 ignored', 'pct(d, 95) <= p95', 'true'], ['jump inside sector ignored', 'const valid = !jump &&', 'const valid = true &&'],
  ['ideal takes invalid', 'x.k === k && x.valid && x.carried', 'x.k === k && x.carried'], ['ideal takes uncarried', 'x.k === k && x.valid && x.carried', 'x.k === k && x.valid'],
  ['carried by any next sector', 'y.t0 === x.t1 && y.valid', 'y.valid'], ['carried when the next is invalid', 'y.t0 === x.t1 && y.valid);', 'y.t0 === x.t1);'], ['carried lap does not close', 'y.k === (x.k + 1) % G', 'y.k === x.k + 1'], ['ideal skips missing', 'if (!v.length) throw new Error(`sector ${k + 1}: no valid time`);', 'if (!v.length) continue;'],
  ['ideal takes worst', 'x.time < m.time ? x : m', 'x.time > m.time ? x : m'],
];
let killed = 0; const survived = [];
// the baseline: the clean module must be all green, and every mutant run must load the same tests (a suite that fails to load is not a kill)
function runSuite(src) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'envmut-'));
  fs.writeFileSync(path.join(dir, 'envelope.js'), src); fs.writeFileSync(path.join(dir, 'envelope.test.js'), TEST);
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'envelope.test.js'], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 120000 });
  fs.rmSync(dir, { recursive: true, force: true });
  const n = (k) => { const m = new RegExp(`# ${k} (\\d+)`).exec(r.stdout || ''); return m ? +m[1] : NaN; };
  return { status: r.status, tests: n('tests'), fail: n('fail') };
}
const base = runSuite(SRC);
if (base.status !== 0 || !(base.tests > 1) || base.fail !== 0) { console.log(`BASELINE NOT GREEN: ${JSON.stringify(base)}`); process.exit(2); }
console.log(`baseline: ${base.tests} tests, all green`);
for (const [name, a, b] of M) {
  if (SRC.includes(a)) { const r = runSuite(SRC.replace(a, b)); const red = r.tests === base.tests && r.fail > 0;
    if (red) killed++; else survived.push(name); console.log(`${red ? 'killed  ' : 'SURVIVED'} ${name} (${r.fail} red of ${r.tests})`); continue; }
  console.log(`MISSING anchor: ${name}`); survived.push(name + ' (anchor)');
}
console.log(`\n${killed} of ${M.length} mutants killed${survived.length ? '; survived: ' + survived.join(', ') : ''}`);
process.exitCode = survived.length ? 1 : 0;
