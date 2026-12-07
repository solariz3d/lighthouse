// test706.js (pane B, D706): the four readers against the figures p-l296-landing-B already gives for records on disk (L's release
// l310 on D), and one read of E's 81-column record. Read only; it runs each reader as its own process and parses what it prints.
// The tolerances were set after the readers were matched to these figures (the matching is in p-d706-readers-B section 2); they test
// that the rewrite reads what L's originals read, to the stated margin, not that the figures are right.
// usage: node test706.js <l310 dir with ls2-run*/ls2-run*/rec> <TH profile csv> [<81-column rec dir> <its profile csv> <its top row>]
'use strict';
const { execFileSync } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const [L, PR, R81, P81, TOP81] = process.argv.slice(2);
if (!L || !PR) throw new Error('usage: node test706.js <l310 dir> <TH profile> [<81-col rec> <its profile> <its top>]');
const rec = (r) => path.join(L, r, r, 'rec');
const run = (tool, ...a) => execFileSync(process.execPath, [path.join(__dirname, tool), ...a], { encoding: 'utf8', maxBuffer: 1 << 26 });
const rows = (out) => out.split(/\r?\n/).filter((l) => /^\s+\d+\s/.test(l)).map((l) => l.trim().split(/\s+/));
let pass = 0, fail = 0;
const near = (name, got, want, tol) => { const ok = Number.isFinite(+got) && Math.abs(+got - want) <= tol + 1e-9;
  ok ? pass++ : fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got} against ${want} +-${tol}`); };
const inRange = (name, got, lo, hi) => { const ok = +got >= lo && +got <= hi; ok ? pass++ : fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got} in ${lo}-${hi}`); };
const truth = (name, ok, what) => { ok ? pass++ : fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${what}`); };

// flt.js: section 19.1 (run 15: rows 5566.7 / 5553.7, 64.7 / 51.7 m, path - deck -10.65 / -9.15, pitch - deck -16.1 / -15.1, the CG
// over 5 m, section 19.7's 4.9-5.6; run 14fit: 5524.8 / 5525.3, 22.8 / 23.3 m, path - deck -5.51 / -4.88, CG 2.3)
const f15 = rows(run('flt.js', rec('ls2-run15'), PR)), f14 = rows(run('flt.js', rec('ls2-run14fit'), PR));
[[f15, 'run 15', [5566.7, 5553.7], [64.7, 51.7], [-10.65, -9.15]], [f14, 'run 14fit', [5524.8, 5525.3], [22.8, 23.3], [-5.51, -4.88]]]
  .forEach(([F, n, r, m, pd]) => [0, 1].forEach((i) => {
    near(`flt ${n} pass ${i + 1} touchdown row`, F[i][3], r[i], 0.15);
    near(`flt ${n} pass ${i + 1} m past the top`, F[i][4], m[i], 0.15);
    near(`flt ${n} pass ${i + 1} path - deck`, F[i][6], pd[i], 0.15);
  }));
near('flt run 15 pass 1 pitch - deck', f15[0][7], -16.1, 0.15);
near('flt run 15 pass 2 pitch - deck', f15[1][7], -15.1, 0.15);
inRange('flt run 15 pass 1 CG over the top', f15[0][5], 4.9, 5.6);
near('flt run 14fit pass 1 CG over the top', f14[0][5], 2.3, 0.1);

// hdg075.js: section 19.7 rows 8 and :2033 (run 15 32.8, 12.5; run 14fit 22.9, 151.1; run 11's clean passes 47.6-66.4; run 10b
// 95.7-99.1) and section 16.3's run-11 touchdown times
const h = (r) => rows(run('hdg075.js', rec(r), PR)).filter((x) => x.length >= 6);
const h15 = h('ls2-run15'), h14 = h('ls2-run14fit'), h11 = h('ls2-run11'), h10b = h('ls2-run10b');
near('hdg075 run 15 pass 1', h15[0][5], 32.8, 1.0); near('hdg075 run 15 pass 2', h15[1][5], 12.5, 1.0);
near('hdg075 run 14fit pass 1', h14[0][5], 22.9, 1.0); near('hdg075 run 14fit pass 2', h14[1][5], 151.1, 1.0);
const clean11 = h11.filter((_, i) => i !== 1).map((x) => +x[5]);   // the 172.316 pass is the rollover, not a clean pass
near('hdg075 run 11 clean passes, least', Math.min(...clean11).toFixed(1), 47.6, 1.0);
near('hdg075 run 11 clean passes, most', Math.max(...clean11).toFixed(1), 66.4, 1.0);
near('hdg075 run 10b, least', Math.min(...h10b.map((x) => +x[5])).toFixed(1), 95.7, 1.0);
near('hdg075 run 10b, most', Math.max(...h10b.map((x) => +x[5])).toFixed(1), 99.1, 1.0);
const td11 = [73.281, 172.316, 254.215, 353.675, 453.494, 553.087, 652.749, 752.442];
truth('run 11 touchdown times (section 16.3)', h11.length === 8 && h11.every((x, i) => Math.abs(+x[1] - td11[i]) < 0.0015), h11.map((x) => x[1]).join(' '));

// rollbank.js: section 16.3's road (about 0 at 5555-5580, -10 at 5655, -14 at 5680, -22 at 5705, -36 at 5730, -41 at 5755) and run 11's
// and run 10b's run-out columns
const tbl = path.join(os.tmpdir(), `road706_${process.pid}.json`);
run('rollbank.js', 'table', tbl, PR, rec('ls2-run10'), rec('ls2-run10b'), rec('ls2-run11'));
const T = JSON.parse(fs.readFileSync(tbl, 'utf8')).rows;
// (16.3's "about 0 at rows 5555-5580" is a range; the records have no frame for rows 5570-5579, so its two ends are checked)
[[5550, 0], [5580, 0], [5650, -10], [5680, -14], [5700, -22], [5730, -36], [5750, -41]].forEach(([b, w]) =>
  near(`road table bin ${b}-${b + 9}`, T[b] ? T[b].roll.toFixed(1) : 'none', w, 1.5));
const s11 = rows(run('rollbank.js', 'score', tbl, PR, rec('ls2-run11'))), s10b = rows(run('rollbank.js', 'score', tbl, PR, rec('ls2-run10b')));
fs.unlinkSync(tbl);
const fr11 = [415, 421, 390, 424, 418, 337, 344, 425], ma11 = [37.0, 179.4, 37.9, 34.1, 36.8, 36.5, 38.3, 37.0];
const mr11 = [13.6, 197.4, 16.7, 29.4, 17.9, 12.5, 20.4, 27.3], mr10b = [43.9, 11.6, 84.7];
truth('rollbank run 11 frames in +0.2 .. +2.0 s (section 16.3)', s11.length === 8 && s11.every((x, i) => +x[2] === fr11[i]), s11.map((x) => x[2]).join(' '));
s11.forEach((x, i) => { near(`rollbank run 11 pass ${i + 1} max |roll|`, x[6], ma11[i], 0.1); near(`rollbank run 11 pass ${i + 1} max |roll - road|`, x[4], mr11[i], 1.0); });
s10b.forEach((x, i) => near(`rollbank run 10b pass ${i + 1} max |roll - road|`, x[4], mr10b[i], 1.0));

// touches.js: section 16.3 (run 11: one touch of 0.005-0.013 s at +0.42 to +0.44 s, rows 5585-5597, on the passes that have one; the
// 172.316 pass 0.052 s and 0.143 s, both all four unloaded; the 652.749 pass a second touch of 0.026 s, wheels loaded; the 73.281 pass
// none in the window) and the Corrections (run 10b pass 3: 0.128 s, all four unloaded)
const touches = (out) => { const P = []; for (const l of out.split(/\r?\n/)) { if (/^pass \d+:/.test(l)) P.push([]);
  else if (/in window$/.test(l)) { const n = l.match(/-?\d+\.\d+|\d+/g).map(Number); P[P.length - 1].push({ a: n[0], len: n[2], off: n[4], row: n[5] }); } } return P; };
const t11 = touches(run('touches.js', rec('ls2-run11'), PR)), t10b = touches(run('touches.js', rec('ls2-run10b'), PR));
truth('touches run 11 pass 1: none in the window', t11[0].length === 0, `${t11[0].length} touches`);
const has = (P, len, off) => P.some((x) => Math.abs(x.len - len) <= 0.002 && (off ? x.off > 0 : x.off === 0));
truth('touches run 11 pass 2: 0.052 s, all four unloaded', has(t11[1], 0.052, true), JSON.stringify(t11[1]));
truth('touches run 11 pass 2: 0.143 s, all four unloaded', has(t11[1], 0.143, true), '');
truth('touches run 11 pass 7: 0.026 s, wheels loaded', has(t11[6], 0.026, false), JSON.stringify(t11[6]));
const valley = [2, 3, 4, 5, 6, 7].map((i) => t11[i].filter((x) => x.a < 1.0));
truth('touches run 11 passes 3-8: one valley touch each, 0.005-0.013 s at +0.41 to +0.45 s, rows 5585-5597',
  valley.every((v) => v.length === 1 && v[0].len >= 0.005 - 1e-9 && v[0].len <= 0.013 + 1e-9 && v[0].a >= 0.41 && v[0].a <= 0.45 && v[0].row >= 5585 && v[0].row <= 5597),
  valley.map((v) => v.map((x) => `${x.len}@+${x.a} row ${x.row}`).join(';')).join(' | '));
truth('touches run 10b pass 3: 0.128 s, all four unloaded', has(t10b[2], 0.128, true), JSON.stringify(t10b[2]));

// E's 81-column record: every reader reads it by name and finds the flight (A's p-d705-688-A section 2.4: v5x2's first contact after
// row 688's flight at t 28.802, coll 0.047)
if (R81) {
  const o = run('touches.js', R81, P81, TOP81);
  // A's first contact is the collider's (coll over 0); the first wheel loads one frame later, so the check is the first touch's start
  const L1 = o.split(/\r?\n/), i1 = L1.findIndex((l) => /^pass 1:/.test(l)), td = i1 >= 0 ? +L1[i1].match(/touchdown\s+([\d.]+)/)[1] : NaN;
  const a1 = i1 >= 0 && L1[i1 + 1] ? +L1[i1 + 1].match(/-?\d+\.\d+/)[0] : NaN;
  near('81 columns: the first collider touch after the flight, t', (td + a1).toFixed(3), 28.802, 0.0015);
  inRange('81 columns: the first wheel loaded, s after that touch', (-a1).toFixed(3), 0, 0.01);
  for (const t of ['flt.js', 'hdg075.js']) truth(`81 columns: ${t} reads it`, rows(run(t, R81, P81, TOP81)).length >= 1, 'a pass line');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
