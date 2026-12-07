// sweep23.js (pane P, D706): B section 11.2's rule on one car of E's record (handback/p-d706-car23-B_2026-12-07.md section 11.2).
// A pass starts at a frame on the line (209 = 1) at rows 150-159 with four tyres loaded, and runs forward in time while 209 = 1 and the
// row does not jump back by more than 50 (a put-back; a lap's wrap past the last row is followed). ON THE ROAD: |206| <= 8 m, and not
// inside a run of all four tyres unloaded lasting 0.2 s or more. The pass LEAVES the road at the first frame that is not on the road
// (the first |206| > 8, or the first frame of such a run); its row and 206's sign there are the departure row and side (+ inside).
// m250 / m350: median over passes of 206 at the on-road frame nearest row 250 / 350 (within 2 rows); m350 only over passes that reach
// row 345 on the road, and defined only if at least half the passes do. SPIN: a frame past 90 deg of body slip on the road at rows
// 160-360. Readings beside it: section 9.4's N (rows 250-300), W350, and the furthest row on the road. Numbers and rows only.
// B section 13.2 adds "misses outside", 11.2's "misses inside" mirrored: m250 or m350 past -3 m, or the median pass leaving to the - side before row 360.
// usage: CAR=1 node sweep23.js <rec dir> [label]
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], label = process.argv[3] || dir, CAR = process.env.CAR || '1';
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), slip: Math.abs((((g('hdg') - g('vdir')) + 540) % 360) - 180), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
// mark frames inside an all-four-unloaded run of 0.2 s or more
const unl = new Array(F.length).fill(false);
for (let i = 0; i < F.length;) { if (F[i].ld !== 0) { i++; continue; } let k = i; while (k + 1 < F.length && F[k + 1].ld === 0 && F[k + 1].t - F[k].t < 0.1) k++; if (F[k].t - F[i].t >= 0.2) for (let j = i; j <= k; j++) unl[j] = true; i = k + 1; }
const onRoad = (j) => Math.abs(F[j].o) <= 8 && !unl[j];
const f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
const P = [];
for (let i = 0; i < F.length; i++) {
  const q = F[i]; if (!(q.m === 1 && q.r >= 150 && q.r < 160 && q.ld === 4 && onRoad(i))) continue;
  let j = i, lastR = q.r, laps = 0, furthest = q.r, dep = null; const pass = { t0: q.t, at: {}, spin: null, n: { spin: 0, unl: null, o8: null } };
  for (; j < F.length; j++) {
    const p = F[j]; if (p.m !== 1 || F[j].t - F[j - 1 < 0 ? 0 : j - 1].t > 0.1) break;
    if (p.r < lastR - 50) { if (lastR > 5000 && p.r < 500) laps++; else break; }
    lastR = p.r; const R = p.r + laps * 100000;
    if (!onRoad(j)) { dep = p; break; }
    furthest = Math.max(furthest, R);
    if (laps === 0) {
      for (const want of [250, 350]) if (Math.abs(p.r - want) <= 2 && (!pass.at[want] || Math.abs(p.r - want) < Math.abs(pass.at[want].r - want))) pass.at[want] = p;
      if (p.r >= 160 && p.r <= 360 && p.slip > 90 && !pass.spin) pass.spin = p;
      if (p.r >= 345) pass.r345 = true;
    }
  }
  pass.dep = dep; pass.laps = laps; pass.furthest = furthest; pass.end = dep ? 'leaves at row ' + dep.r.toFixed(0) + ' ' + (dep.o >= 0 ? 'inside (+)' : 'outside (-)') + ' ' + f2(dep.o) + ' m, ' + (Math.abs(dep.o) > 8 ? 'over 8 m' : 'four tyres unloaded 0.2 s') + ', slip ' + dep.slip.toFixed(1) + ' deg, ' + dep.kmh.toFixed(0) + ' km/h' : 'record ends or 209 leaves 1, on the road';
  // section 9.4's N over rows 250-300 of this pass (any frame, on the road or not, within the pass's first traversal)
  P.push(pass); i = j;
  while (i + 1 < F.length && F[i + 1].m === 1 && F[i + 1].r >= 150 && F[i + 1].r < 160) i++;
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
console.log(`${label}: car ${CAR}, ${F.length} A frames; ${P.length} passes from row 150 on the line`);
P.forEach((p, k) => console.log(`  pass ${k + 1} (t ${p.t0.toFixed(1)}): 206 at row 250 ${p.at[250] ? f2(p.at[250].o) : '-'}; at row 350 ${p.at[350] ? f2(p.at[350].o) : '-'}${p.r345 ? '' : ' (not reached on the road)'}; spin on the road ${p.spin ? 'row ' + p.spin.r.toFixed(0) : 'no'}; ${p.end}; furthest row on the road ${p.laps ? p.laps + ' lap(s) + row ' + (p.furthest % 100000).toFixed(0) : p.furthest.toFixed(0)}`));
const v250 = P.filter((p) => p.at[250]).map((p) => p.at[250].o), r345 = P.filter((p) => p.r345), v350 = r345.filter((p) => p.at[350]).map((p) => p.at[350].o);
const m250 = med(v250), def350 = r345.length * 2 >= P.length && v350.length > 0, m350 = def350 ? med(v350) : NaN;
const spins = P.filter((p) => p.spin), deps = P.filter((p) => p.dep), depRow = med(deps.map((p) => p.dep.r + p.laps * 100000)), depIn = deps.filter((p) => p.dep.o >= 0).length;
const w350 = r345.filter((p) => p.at[350] && Math.abs(p.at[350].o) <= 3).length;
console.log(`m250 ${f2(m250)} m (${v250.length} passes); m350 ${def350 ? f2(m350) + ' m (' + v350.length + ' passes)' : 'NOT DEFINED (' + r345.length + ' of ' + P.length + ' passes reach row 345 on the road)'}; spin on the road ${spins.length ? 'YES, ' + spins.length + ' pass(es), first row ' + Math.min(...spins.map((p) => p.spin.r)).toFixed(0) : 'no'}`);
console.log(`leaves the road on ${deps.length} of ${P.length}: median row ${isNaN(depRow) ? '-' : (depRow >= 100000 ? Math.floor(depRow / 100000) + ' lap(s) + ' + (depRow % 100000).toFixed(0) : depRow.toFixed(0))}, rows ${deps.length ? Math.min(...deps.map((p) => p.dep.r)).toFixed(0) + '-' + Math.max(...deps.map((p) => p.dep.r)).toFixed(0) : '-'}; inside (+) on ${depIn}, outside on ${deps.length - depIn}; furthest row on the road ${Math.max(...P.map((p) => p.furthest)) >= 100000 ? 'past a lap' : Math.max(...P.map((p) => p.furthest)).toFixed(0)}`);
const inside = m250 > 3 || (def350 && m350 > 3) || (deps.length * 2 > P.length && depIn * 2 > deps.length && depRow < 360);
const outside = m250 < -3 || (def350 && m350 < -3) || (deps.length * 2 > P.length && (deps.length - depIn) * 2 > deps.length && depRow < 360);
const worse = def350 ? Math.max(Math.abs(m250), Math.abs(m350)) : NaN;
console.log(`RULE: spin ${spins.length ? 'yes (out)' : 'no'}; m350 ${def350 ? 'defined' : 'not defined'}; worse of |m250|, |m350| ${isNaN(worse) ? '-' : worse.toFixed(2) + ' m'}; median departure row ${isNaN(depRow) ? '-' : depRow.toFixed(0)}; misses inside: ${inside ? 'YES' : 'no'}; misses outside (B 13.2, mirrored): ${outside ? 'YES' : 'no'}; W350 (reading) ${w350} of ${r345.length} reaching row 345 within 3 m`);
console.log(`JSON ${JSON.stringify({ label, passes: P.length, m250, m350: def350 ? m350 : null, spin: spins.length, depRow: isNaN(depRow) ? null : depRow, depIn, deps: deps.length, worse: isNaN(worse) ? null : worse, inside, outside, w350, r345: r345.length })}`);
