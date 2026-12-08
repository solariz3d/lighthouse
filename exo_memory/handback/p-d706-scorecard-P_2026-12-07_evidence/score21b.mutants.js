'use strict';
// score21b.mutants.js: each mutant breaks one helper rule; the tests must go red on each, and the clean suite must be green first.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const SRC = fs.readFileSync(path.join(__dirname, 'score21b.js'), 'utf8'), TEST = fs.readFileSync(path.join(__dirname, 'score21b.test.js'), 'utf8');
const ENVJS = fs.readFileSync(path.join(__dirname, '..', 'envelope', 'envelope.js'), 'utf8');
const M = [
  ['lap overlap tolerance off', '- Math.max(p.t0, lap.t0) > tol', '- Math.max(p.t0, lap.t0) > -1'], ['lap with two passes keeps one', 'ov.length === 1 ? {', 'ov.length >= 1 ? {'],
  ['falsifier allows two lines', 'e.length === 1 && e[0].arm === arm', 'e.length >= 1 && e[0].arm === arm'], ['falsifier ignores the arm', 'e.length === 1 && e[0].arm === arm', 'e.length === 1'],
  ['end lines any time', 'Math.abs(l.t - lap.t1) <= tol', 'true'],
  ['bound takes thin cells', '+bb !== b || c.thin) continue', '+bb !== b) continue'], ['bound other gearing', 'if (g !== gearing ||', 'if ('],
  ['bound brake loosest wrong', 'brake = Math.min(brake, c.brake)', 'brake = Math.max(brake === Infinity ? -Infinity : brake, c.brake)'],
  ['bound course tightest', 'course = Math.max(course, c.course)', 'course = Math.min(course === -Infinity ? Infinity : course, c.course)'],
  ['any-gear accel off', 'else if (f.acc > B.accel)', 'else if (false)'], ['any-gear brake off', 'else if (f.acc < B.brake)', 'else if (false)'],
  ['any-gear latg off', 'Math.abs(f.latg) > B.latg', 'false'], ['any-gear slide off', 'else if (f.acc > s.keep)', 'else if (false)'],
  ['any-gear unseen slide passes', "if (!s || s.thin) out.push('unseen'); else if (f.acc > s.keep)", "if (false) out.push('unseen'); else if (s && f.acc > s.keep)"],
  ['resample every frame', 'if (q.tt >= next)', 'if (true)'],
];
function run(src) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's21m-')); fs.mkdirSync(path.join(dir, 's')); fs.mkdirSync(path.join(dir, 'envelope'));
  fs.writeFileSync(path.join(dir, 's', 'score21b.js'), src); fs.writeFileSync(path.join(dir, 's', 'score21b.test.js'), TEST); fs.writeFileSync(path.join(dir, 'envelope', 'envelope.js'), ENVJS);
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'score21b.test.js'], { cwd: path.join(dir, 's'), encoding: 'utf8', windowsHide: true, timeout: 60000 });
  fs.rmSync(dir, { recursive: true, force: true }); const n = (k) => { const m = new RegExp(`# ${k} (\\d+)`).exec(r.stdout || ''); return m ? +m[1] : NaN; };
  return { status: r.status, tests: n('tests'), fail: n('fail') }; }
const base = run(SRC); if (base.status !== 0 || !(base.tests > 1) || base.fail !== 0) { console.log('BASELINE NOT GREEN', JSON.stringify(base)); process.exit(2); }
console.log(`baseline: ${base.tests} tests, all green`); let k = 0; const sv = [];
for (const [name, a, b] of M) { if (!SRC.includes(a)) { console.log('MISSING anchor: ' + name); sv.push(name); continue; }
  const r = run(SRC.replace(a, b)); const red = r.tests === base.tests && r.fail > 0; if (red) k++; else sv.push(name); console.log(`${red ? 'killed  ' : 'SURVIVED'} ${name} (${r.fail} red of ${r.tests})`); }
console.log(`\n${k} of ${M.length} mutants killed${sv.length ? '; survived: ' + sv.join(', ') : ''}`); process.exitCode = sv.length ? 1 : 0;
