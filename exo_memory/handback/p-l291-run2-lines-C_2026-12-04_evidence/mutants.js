// mutants.js (L291 run 2, pane C): each mutant changes one thing in score2.js (its needle must appear exactly once), runs
// score2.test.js against the copy, and counts it caught when the test exits non-zero.  node mutants.js
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const SRC = path.join(__dirname, 'score2.js'), src = fs.readFileSync(SRC, 'utf8');
const M = [
  ['band low edge exclusive', 'a >= BAND[0] && a <= BAND[1]', 'a > BAND[0] && a <= BAND[1]'],
  ['band high widened', 'BAND = [-1.6, 5.6]', 'BAND = [-1.6, 7.6]'],
  ['no 0.4 s cut', 'q.t <= p.air - PRE', 'q.t <= p.air'],
  ['air time tolerance 0.3', 'Math.abs(p.air - his) <= 0.25', 'Math.abs(p.air - his) <= 0.3'],
  ['roll not checked', "if (!(p.maxRoll <= 30)) why.push", "if (false) why.push"],
  ['any end is contact', "const contact = p.end && p.end.end === 'contact';", 'const contact = !!p.end;'],
  ['lip window not checked', 'const lipOk = p.kmh >= win[0] && p.kmh <= win[1];', 'const lipOk = true;'],
  ['L0 ignores N', 'Number(p.ac.stab) === N', 'true'],
  ['L0 ignores the aim', "p.ac.aim && p.ac.aim[0] === 3.5 && p.ac.aim[1] === BAND[0] && p.ac.aim[2] === BAND[1]", 'true'],
  // not run: 'H1 under 5 not all' (the fewer-than-five rule removed) is an equivalent mutant. hits * 5 >= 4 * n with n <= 4 forces
  // hits = n, so "at least 4 of every 5" already means "all of them" under five passes; no test can tell the two apart.
  ['bar rounds the other way', 'hits * den >= num * n', 'hits * den > num * n'],
  ['log lines not matched in order', 'e0 = q + 1; break;', 'break;'],
  ['slide slip threshold 12', 'slipDeg: 6,', 'slipDeg: 12,'],
  ['slide needs no slowing', '&& g[q] <= SLIDE.slowG', ''],
  ['slide any length', 'Wn[s].t >= SLIDE.minS', 'Wn[s].t >= 0'],
  ['slide one side only', 'const absSlip = Wn.map((r) => Math.abs(wrap(r.hdg - r.vdir)));', 'const absSlip = Wn.map((r) => wrap(r.hdg - r.vdir));'],
  ['slip not averaged', 'slipM[q] >= SLIDE.slipDeg', 'absSlip[q] >= SLIDE.slipDeg'],
  ['cap not checked', 'r.carAtHis && r.capInForce', 'r.carAtHis'],
  ['car speed not checked', 'const atHis = res.filter((r) => r.carAtHis && r.capInForce)', 'const atHis = res.filter((r) => r.capInForce)'],
  ['#6 gets a C1 line', "R.filter((r) => r.p.J[0] !== '#6')", 'R'],
  ['H1s counts any void', 'slowOnly: why.length === 1 && !lipOk', 'slowOnly: !lipOk'],
];
let applied = 0, caught = 0, notApplied = 0; const out = [];
for (const [name, a, b] of M) {
  const n = src.split(a).length - 1;
  if (n !== 1) { notApplied++; out.push(`NOT APPLIED (${n} matches): ${name}`); continue; }
  applied++;
  const f = path.join(__dirname, `_mut_${applied}.js`); fs.writeFileSync(f, src.replace(a, b));
  const r = spawnSync(process.execPath, [path.join(__dirname, 'score2.test.js')], { env: { ...process.env, SCORER: f }, encoding: 'utf8' });
  fs.unlinkSync(f);
  if (r.status !== 0) { caught++; out.push(`caught: ${name} (${(r.stdout.match(/^FAIL .*$/m) || [''])[0].slice(0, 110)})`); } else out.push(`SURVIVED: ${name}`);
}
out.push(`applied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}`);
console.log(out.join('\n'));
