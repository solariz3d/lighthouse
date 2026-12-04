// mutants4.js (L292 run 6, pane C): each mutant of score4.js, in a copy of this folder (../run6m), against score4.test.js.
// Reports applied / caught / NOT APPLIED. Takes the heavy-run lock; checks for acs before every mutant and stops if AC runs.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'pane C L292 run 6 scorer mutants (scratch)' });
const SRC = __dirname, DST = path.join(SRC, '..', 'run6m');
const M = [
  ['near 19', 'near: 20,', 'near: 19,'], ['starts from 0', 't0: 0.02,', 't0: 0.0,'], ['starts to 0.02', 't1: 0.04,', 't1: 0.02,'],
  ['peak window 1.0', 'win: 0.6,', 'win: 1.0,'], ['no collision gap', 'collGap: 0.03,', 'collGap: 0,'], ['min swing window 0.2', 'minWin: 0.4,', 'minWin: 0.2,'],
  ['contact gap 0.2', 'pre: 0.4,', 'pre: 0.2,'], ['min band window 0.05', 'minBand: 0.1,', 'minBand: 0.05,'], ['band floor -2', 'band: [-1.6, 5.6]', 'band: [-2, 5.6]'],
  ['band top 6', 'band: [-1.6, 5.6]', 'band: [-1.6, 6]'], ['rate top -39', 'rate: [-65, -40]', 'rate: [-65, -39]'], ['rate floor -66', 'rate: [-65, -40]', 'rate: [-66, -40]'],
  ['swing top 0.6', 'swing: [-0.5, 0.5]', 'swing: [-0.5, 0.6]'], ['swing floor -0.6', 'swing: [-0.5, 0.5]', 'swing: [-0.6, 0.5]'], ['roll 12', 'roll: 10,', 'roll: 12,'],
  ['nose 2.5', 'nose: 3,', 'nose: 2.5,'], ['underside 0', 'under: 0.3,', 'under: 0,'], ['margin tol 1.1', 'marginTol: 1.0', 'marginTol: 1.1'],
  ['three of five', 'hits * 5 >= 4 * n)', 'hits * 5 >= 3 * n)'], ['collision on the reach frame clears', 'c <= reach + 1e-6', 'c < reach - 1e-6'],
  ['short flight clears', 'reach !== null && !C.some', '!C.some'], ['no log line clears', 'land === null ? null :', 'land === null ? true :'],
  ['R6-1 every pass must clear', "meets(k, v.length) ? 'HOLDS' : `FAILS: ${k}", "k === v.length ? 'HOLDS' : `FAILS: ${k}"], ['R6-1 one clear is enough', "meets(k, v.length) ? 'HOLDS' : `FAILS: ${k}", "k >= 1 ? 'HOLDS' : `FAILS: ${k}"], ['rate: first pass only', 'const m = v.reduce((s, p) => s + p.lipRate, 0) / v.length;', 'const m = v[0].lipRate;'],
  ['band VOIDs counted', 'ps.filter((p) => p.bandOk !== null && p.bandOk !== undefined)', 'ps.filter((p) => true)'],
  ['roll: any one', "over === 0 ? 'HOLDS'", "over <= 1 ? 'HOLDS'"], ['L0 start not required', 'okStart = log.start.length > 0 && log.start.every', 'okStart = true || log.start.every'],
  ['L0 aim not checked', "&& a.aim === '3.5 in -1.6..5.6'", ''], ['L0 empty air passes', 'okAir = log.acs.length > 0 && log.acs.every', 'okAir = log.acs.every'],
  ['start line not read', String.raw`let m = /T-180 local AI: stabilizer \(WING_1\) (\S+) at the start/.exec(l); if (m) { start.push(m[1]); continue; }`, 'let m = null;'],
  ['no landing row reads 0', 'land: L ? +L[1] : null', 'land: L ? +L[1] : 0'], ['log not in order', 'ac = acs[q]; a0 = q + 1;', 'ac = acs[q];'],
  ['offset sign', 'offset = recPeak - sPk', 'offset = sPk - recPeak'], ['sim ignores N', 'road, hold, N, slopeDeg', 'road, hold, N: -2, slopeDeg'],
  ['sim span ignored', 'q.t <= span + 1e-9', 'q.t <= 9'], ['sim margin drops dy', 'return dy + w.y', 'return w.y'],
  ['record margin no underside', 'R6.nose * Math.sin(q.th * D) - R6.under - geo.yTop', 'R6.nose * Math.sin(q.th * D) - geo.yTop'],
  ['window rule reverted', 'const wEnd = tColl !== null && tColl <= air ? tColl - R6.collGap : air - R6.pre;', 'const wEnd = Math.min(tColl === null ? Infinity : tColl - R6.collGap, air - R6.pre);'],
  ['pins always pass', 'return bad;\n}', 'return [];\n}'], ['no lip row allowed', "if (geo.lipRow === null || geo.lipRow === undefined) throw new Error('the geometry has no lip row');", ''],
  ['sim peak: first start only', 'sPk = starts.reduce((s, p) => s + simPeak(lipOf(p), tEnd - p.t, N, geo), 0) / starts.length', 'sPk = simPeak(lipOf(starts[0]), tEnd - starts[0].t, N, geo)'],
  ['lip rate: first start only', 'const lipRate = starts.length ? starts.reduce((s, p) => s + p.thd, 0) / starts.length : null;', 'const lipRate = starts.length ? starts[0].thd : null;'],
  ['hold aim 3.0', '0.75 * (3.5 - st.alpha)', '0.75 * (3.0 - st.alpha)'], ['peak is the first frame', 'q.alpha > recPeak) recPeak', 'recPeak === -Infinity) recPeak'],
  ['reach strictly past', 'A[q].p205 >= land', 'A[q].p205 > land'], ['collisions before the lip count', 'C.some((c) => c > L.t &&', 'C.some((c) => c > L.t - 1 &&'],
  // the car-to-car contact exclusion
  ['contact 1.5 s before', 'contactPre: 2,', 'contactPre: 1.5,'], ['contact 2.5 s before', 'contactPre: 2,', 'contactPre: 2.5,'],
  ['contact only before the lip', 'c.from <= L.t + air + 1e-9', 'c.from <= L.t + 1e-9'], ['contact to the end of the run', 'c.to >= L.t - R6.contactPre - 1e-9', 'true'],
  ['contact end not read', "if (c[0] === 'E' && c[2] === '0' && c[3] === 'contact_end')", "if (false)"],
  ['contact read from car 1', "c[2] === '0' && c[3] === 'contact') K.push", "c[2] === '1' && c[3] === 'collision') K.push"],
  ['void passes judged', 'ps = all.filter((p) => !p.contact)', 'ps = all'],
  ['void passes not listed', 'for (const p of all) lines.push(p.contact ?', 'for (const p of ps) lines.push(p.contact ?'],
  // the jack (J0) and the band against the sim (R6-5s)
  ['kick 2.0', 'kickMin: 3.0,', 'kickMin: 2.0,'], ['release from 0.02', 'jackBefore: [0.03, 0.08]', 'jackBefore: [0.02, 0.08]'], ['release to 0.10', 'jackBefore: [0.03, 0.08]', 'jackBefore: [0.03, 0.10]'],
  ['any jack line', "p.jack && p.jack.kind === 'released' &&", 'p.jack &&'], ['no gravity back', ' + 9.81 * p.t - vyB', ' - vyB'],
  ['no ground reference', ' - vyB * p.v * Math.cos(p.gam * D) / vhB', ''], ['reference at the lip', 'kickRef: [0.13, 0.09]', 'kickRef: [0.06, 0.02]'],
  ['jack lines not in order', 'jack = jacks[q]; j0 = q + 1;', 'jack = jacks[q];'], ['any jack row', 'Math.abs(jacks[q].row - geo.lipRow) <= R6.near', 'true'],
  ['sim band to contact', 'r.contact - R6.pre', 'r.contact'], ['sim band ignores dx', 'xLand: geo.xLand - dx, gap: geo.gap - dx', 'xLand: geo.xLand, gap: geo.gap'],
  ['band-sim agrees only on in', 'p.bandOk === p.simBandOk', 'p.bandOk && p.simBandOk'],
  ['jack lines not read', 'all = passes(A, C, log.acs, N, geo, K, log.jacks)', 'all = passes(A, C, log.acs, N, geo, K)'],
  ['risk at -50', 'riskRate: -55,', 'riskRate: -50,'], ['risk at -60', 'riskRate: -55,', 'riskRate: -60,'], ['risk top 6', 'hits = v.filter((p) => p.bandHi > R6.band[1]).length', 'hits = v.filter((p) => p.bandHi > 6).length'],
  ['risk top at or over', 'p.bandHi > R6.band[1]).length', 'p.bandHi >= R6.band[1]).length'], ['risk counts VOID bands', "p.bandOk !== null && p.bandOk !== undefined && typeof p.bandHi === 'number'), hits", "true), hits"],
  ['no contacts passed in', 'all = passes(A, C, log.acs, N, geo, K, log.jacks)', 'all = passes(A, C, log.acs, N, geo, [], log.jacks)'],
];
// Set aside as equivalent (not run): 'under five not all' ((n < 5 ? hits === n : ...) -> hits * 5 >= 4 * n): with n <= 4, hits * 5 >= 4 * n forces
// hits = n, as in score2.js and score3.js.
const src = fs.readFileSync(path.join(SRC, 'score4.js'), 'utf8');
fs.rmSync(DST, { recursive: true, force: true }); fs.mkdirSync(DST); fs.cpSync(path.join(SRC, 'dep'), path.join(DST, 'dep'), { recursive: true });
for (const f of ['score4.test.js', 'n23geo.json']) fs.copyFileSync(path.join(SRC, f), path.join(DST, f));
let applied = 0, caught = 0, na = 0; const lines = [];
for (const [name, a, b] of M) {
  if (/acs\.exe/i.test(cp.execSync('tasklist', { encoding: 'utf8' }))) { lines.push(`STOPPED before "${name}": acs.exe is running`); break; }
  if (src.split(a).length !== 2) { na++; lines.push(`NOT APPLIED  ${name} (needle found ${src.split(a).length - 1} times)`); continue; }
  fs.writeFileSync(path.join(DST, 'score4.js'), src.replace(a, b)); applied++;
  const r = cp.spawnSync(process.execPath, [path.join(DST, 'score4.test.js')], { encoding: 'utf8' });
  if (r.status !== 0) { caught++; lines.push(`caught       ${name}: ${(r.stdout.match(/^FAIL [^:]*/m) || ['?'])[0]}`); } else lines.push(`SURVIVED     ${name}`);
}
fs.rmSync(DST, { recursive: true, force: true });
lines.push(`applied ${applied} / caught ${caught} / NOT APPLIED ${na}`);
console.log(lines.join('\n'));
