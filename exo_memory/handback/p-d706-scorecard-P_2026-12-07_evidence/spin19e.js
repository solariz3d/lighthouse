// spin19e.js (pane P, D706): per landing window in a record, from the window's end (first 214 = 1 + 2.0 s) for 1.5 s: the heading's
// net turn (unwrapped, deg) and its extremes, the peak |slip| and whether the car went through backwards (|slip| over 90), the peak yaw
// rate, the lowest speed, and 203's swing in the rejoin (the window's end to 214 = 0). Read only; no positions.
//   usage: node spin19e.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2]; let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), hdg: g('hdg'), vdir: g('vdir'), kmh: g('kmh'), w203: g('p203'), w214: g('p214'), row: g('p205') });
}
F.sort((a, b) => a.t - b.t);
const wrap = (a) => ((a + 540) % 360) - 180;
for (let j = 1; j < F.length; j++) {
  if (!(F[j].w214 >= 0.5 && F[j - 1].w214 < 0.5)) continue;
  const w0 = F[j].t, wend = w0 + 2.0, e = F.find((q) => q.t > w0 && q.w214 < 0.5);
  const W = F.filter((q) => q.t >= wend && q.t <= wend + 1.5);
  let cum = 0, lo = 0, hi = 0, yaw = 0, ps = 0, back = null, vmin = Infinity, rowMin = null;
  for (let k = 1; k < W.length; k++) { const d = wrap(W[k].hdg - W[k - 1].hdg), dt = W[k].t - W[k - 1].t; cum += d; lo = Math.min(lo, cum); hi = Math.max(hi, cum);
    if (dt > 0.004) yaw = Math.max(yaw, Math.abs(d / dt)); const s = Math.abs(wrap(W[k].hdg - W[k].vdir)); ps = Math.max(ps, s); if (s > 90 && !back) back = W[k];
    if (W[k].kmh < vmin) { vmin = W[k].kmh; rowMin = W[k].row; } }
  const R0 = W[0], RJ = F.filter((q) => q.t >= wend && e && q.t < e.t);
  const sw = RJ.length ? `${R0.w203.toFixed(3)} -> ${RJ.reduce((a, q) => (Math.abs(q.w203 - R0.w203) > Math.abs(a - R0.w203) ? q.w203 : a), R0.w203).toFixed(3)} (furthest), ${RJ[RJ.length - 1].w203.toFixed(3)} at 214's end` : 'no rejoin read';
  console.log(`window t ${w0.toFixed(3)}-${wend.toFixed(3)} (row ${R0.row} at its end, |slip| ${Math.abs(wrap(R0.hdg - R0.vdir)).toFixed(1)}): over the next 1.5 s the heading turned net ${cum.toFixed(0)} deg` +
    ` (from ${lo.toFixed(0)} to ${hi.toFixed(0)}), peak yaw ${yaw.toFixed(0)} deg/s, peak |slip| ${ps.toFixed(0)}` + (back ? `, backwards (|slip| over 90) from t ${back.t.toFixed(3)}, row ${back.row}` : ', never backwards') +
    `; lowest ${vmin.toFixed(0)} km/h at row ${rowMin}; 203 in the rejoin ${sw}`);
}
