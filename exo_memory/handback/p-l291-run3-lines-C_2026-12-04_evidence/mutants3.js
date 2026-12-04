// mutants3.js (L291 run 3, pane C): each mutant of score3.js, in a copy of this folder (C:/consonance-scratch/c-l291/run3m), against
// score3.test.js. Reports applied / caught / NOT APPLIED.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'pane C L291 run 3 scorer mutants (scratch)' });
const SRC = __dirname, DST = path.join(SRC, '..', 'run3m');
const M = [
  ['#1 lip row', 'lipRow: 3634', 'lipRow: 3660'], ['#1 near 19', 'near: 20', 'near: 19'], ['window 1.0 s', 'win: 0.6', 'win: 1.0'],
  ['no collision gap', 'collGap: 0.03', 'collGap: 0'], ['min window 0.2', 'minWin: 0.4', 'minWin: 0.2'], ['peak from 0', 't0: 0.02,', 't0: 0.0,'],
  ['starts to 0.02', 't1: 0.04', 't1: 0.02'], ['+1 floor 0.4', 'plus: [0.5, 1.5]', 'plus: [0.4, 1.5]'], ['+1 top 1.6', 'plus: [0.5, 1.5]', 'plus: [0.5, 1.6]'],
  ['zero top closed', 'p.offset < J1.zero[1]', 'p.offset <= J1.zero[1]'],
  ['three of five', 'hits * 5 >= 4 * n)', 'hits * 5 >= 3 * n)'], ['collision on the reach frame clears', 'c <= reach + 1e-6', 'c < reach - 1e-6'],
  ['collisions before the lip count', 'C.some((c) => c > L.t &&', 'C.some((c) => c > L.t - 1 &&'], ['reach strictly past', 'A[q].p205 >= land', 'A[q].p205 > land'],
  ['short flight clears', 'reach !== null && !C.some', '!C.some'], ['no log line clears', 'land === null ? null :', 'land === null ? true :'],
  ['J1a any clear holds', "clears === v.length ? 'HOLDS'", "clears > 0 ? 'HOLDS'"], ['J1a voids counted', 'ps.filter((p) => p.clear !== null)', 'ps.filter((p) => true)'],
  ['J1b voids counted', 'ps.filter((p) => p.offset !== null && p.offset !== undefined)', 'ps.filter((p) => true)'],
  ['offset sign', 'offset = recPeak - simPk', 'offset = simPk - recPeak'], ['sim ignores N', 'hold, N, slopeDeg', 'hold, N: -2, slopeDeg'],
  ['sim window ignored', 'q.t <= span + 1e-9', 'q.t <= 9'], ['log not in order', 'ac = acs[q]; a0 = q + 1;', 'ac = acs[q];'],
  ['log rows exact', 'Math.abs(acs[q].from - from) <= 3', 'Math.abs(acs[q].from - from) <= 0'], ['landing row one digit', String.raw`/landing row (-?\d+)/`, String.raw`/landing row (\d)/`],
  ['no landing row reads 0', 'land: L ? +L[1] : null', 'land: L ? +L[1] : 0'], ['pins always pass', 'return bad;\n}', 'return [];\n}'],
  ['score2 not printed', "process.stdout.write(cp.execFileSync", "void (cp.execFileSync"], ['peak is the first frame', 'q.alpha > recPeak) recPeak', 'recPeak === -Infinity) recPeak'],
  ['one start only', 'simPk = starts.reduce((a, p) => a + simPeak(lipOf(p), tEnd - p.t, N), 0) / starts.length', 'simPk = simPeak(lipOf(starts[0]), tEnd - starts[0].t, N)'],
  ['no zero verdict', "meets(hitsZero, v.length) ? 'FAILS", "false ? 'FAILS"],
  ['hold aim 3.0', '0.75 * (3.5 - st.alpha)', '0.75 * (3.0 - st.alpha)'],
];
// Set aside as equivalent, with the reason (the first run of this harness showed each surviving; mutants3_first.txt):
// - 'under five not all' ((n < 5 ? hits === n : hits * 5 >= 4 * n) -> hits * 5 >= 4 * n): with n <= 4, hits * 5 >= 4 * n already forces
//   hits = n, as in score2.js's own set-aside mutant.
// - 'sim road at 3634' (simLipRow 3646 -> 3634) and 'merge 1' (merge 2 -> 1): the road and the merge act only through rule (b), which
//   starts at T-hat <= 0.4 s. On #1 T-hat is about 1.0 s at the lip (the car log's "1.0xx s to it"), so rule (b) starts about 0.6 s on,
//   after J1b's window (to 0.58 s of sim time). Both left the run-1 and run-2 sim peaks equal to 0.002 (tests 10d and 11e passed).
//   A pass whose lip is under 0.98 s from the landing would let them act; none on runs 1-2 is.
const src = fs.readFileSync(path.join(SRC, 'score3.js'), 'utf8');
fs.rmSync(DST, { recursive: true, force: true }); fs.mkdirSync(DST); fs.cpSync(path.join(SRC, 'dep'), path.join(DST, 'dep'), { recursive: true });
fs.copyFileSync(path.join(SRC, 'score3.test.js'), path.join(DST, 'score3.test.js'));
let applied = 0, caught = 0, na = 0; const lines = [];
for (const [name, a, b] of M) {
  // no test while AC runs (a check launch or run 3 may start while this harness works): stop, and say so
  if (/acs\.exe/i.test(cp.execSync('tasklist', { encoding: 'utf8' }))) { lines.push(`STOPPED before "${name}": acs.exe is running`); break; }
  if (src.split(a).length !== 2) { na++; lines.push(`NOT APPLIED  ${name} (needle found ${src.split(a).length - 1} times)`); continue; }
  fs.writeFileSync(path.join(DST, 'score3.js'), src.replace(a, b)); applied++;
  const r = cp.spawnSync(process.execPath, [path.join(DST, 'score3.test.js')], { encoding: 'utf8' });
  if (r.status !== 0) { caught++; lines.push(`caught       ${name}: ${(r.stdout.match(/^FAIL [^:]*/m) || ['?'])[0]}`); } else lines.push(`SURVIVED     ${name}`);
}
fs.rmSync(DST, { recursive: true, force: true });
lines.push(`applied ${applied} / caught ${caught} / NOT APPLIED ${na}`);
console.log(lines.join('\n'));
