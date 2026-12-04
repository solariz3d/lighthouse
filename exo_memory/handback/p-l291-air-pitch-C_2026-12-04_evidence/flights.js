// flights.js (L291 air pitch, pane C): every car-1 flight (209 = 4) in a record, per frame: t from the lip, speed, alpha, body
// pitch and its rate and acceleration (centred over +-W s), c8 (the jet throttle), c12, gas, roll, ground. Read only.
//   module: require('./flights.js')(recDir) -> [{lipT, row, kmh, frames:[...]}]
'use strict';
const fs = require('fs'), path = require('path');
const D = Math.PI / 180;
module.exports = function load(dir, W = 0.03) {
  const A = []; let cols;
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') cols = c[2].split(','); if (c[0] !== 'A' || c[2] !== '1') continue;
    const o = {}; cols.forEach((k, i) => { o[k] = +c[i + 1]; }); A.push(o);
  }
  A.sort((a, b) => a.t - b.t);
  const out = [];
  for (let i = 1; i < A.length; i++) {
    if (!(A[i].p209 === 4 && A[i - 1].p209 !== 4)) continue;
    let k = i; while (k < A.length && A[k].p209 === 4) k++;
    const L = A[i - 1], fl = A.slice(i - 1, k + 1);
    const near = (q, dt) => { let j = q; while (j > 0 && fl[q].t - fl[j].t < dt) j--; let m = q; while (m < fl.length - 1 && fl[m].t - fl[q].t < dt) m++; return [j, m]; };
    const fr = [];
    for (let q = 1; q < fl.length - 1; q++) {
      const [j, m] = near(q, W); const a = fl[j], b = fl[m], d = b.t - a.t; if (d <= 0) continue;
      const vh = Math.hypot(b.x - a.x, b.z - a.z) / d, vy = (b.y - a.y) / d;
      fr.push({ t: fl[q].t - L.t, T: fl[q].t, v: Math.hypot(vh, vy), gam: Math.atan2(vy, vh) / D, th: fl[q].pitch, alpha: Math.atan2(vy, vh) / D - fl[q].pitch,
        c8: fl[q].c8, c9: fl[q].c9, c12: fl[q].c12, gas: fl[q].gas, roll: fl[q].roll, ground: fl[q].ground, row: fl[q].p205, rpm: fl[q].rpm });
    }
    for (let q = 0; q < fr.length; q++) { // rates by centred differences over +-W
      let j = q; while (j > 0 && fr[q].t - fr[j].t < W) j--; let m = q; while (m < fr.length - 1 && fr[m].t - fr[q].t < W) m++;
      const d = fr[m].t - fr[j].t; fr[q].thd = d > 0 ? (fr[m].th - fr[j].th) / d : NaN; fr[q].gamd = d > 0 ? (fr[m].gam - fr[j].gam) / d : NaN;
    }
    for (let q = 0; q < fr.length; q++) {
      let j = q; while (j > 0 && fr[q].t - fr[j].t < W) j--; let m = q; while (m < fr.length - 1 && fr[m].t - fr[q].t < W) m++;
      const d = fr[m].t - fr[j].t; fr[q].thdd = d > 0 ? (fr[m].thd - fr[j].thd) / d : NaN;
    }
    let j = i - 1; while (j > 0 && L.t - A[j].t < 0.1) j--; const P = A[j], dt0 = L.t - P.t;
    out.push({ lipT: L.t, row: L.p205, kmh: Math.hypot(Math.hypot(L.x - P.x, L.z - P.z), L.y - P.y) / dt0 * 3.6, air: A[k].t - L.t, endMode: A[k].p209, frames: fr });
  }
  return out;
};
