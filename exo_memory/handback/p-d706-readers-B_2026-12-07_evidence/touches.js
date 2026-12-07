// touches.js (pane B, D706; rewritten on D from p-l296-landing-B sections 16.3-16.4 and 19.7 row 7, L's touches.js e395e4265067c575
// not being on D). Per jump pass (rec706.js passes(); touchdown as flt.js), each collider touch from touchdown - 0.5 s to + 3.5 s:
// a touch is a run of consecutive frames with coll over 0; its length is the first to the last such frame (the hand-back's Corrections:
// "measuring first to last frame with coll over 0", so a 2-frame touch at 200 Hz reads 0.005 s); "all four unloaded" means at least
// one of its frames has every lk at 0 (the count is printed beside it). Row 7 registers, over + 0.2 .. + 2.0 s (section 16.4's window,
// "unless stated"), none over 0.05 s and none with all four unloaded; a touch counts in the window if any of its frames is in it.
// No positions are printed. usage: node touches.js <rec dir> <profile csv> [top row 5502] [car 1]
'use strict';
const R = require('./rec706.js');
const [dir, prof, topA = '5502', car = '1'] = process.argv.slice(2);
if (!dir || !prof) throw new Error('usage: node touches.js <rec dir> <profile csv> [top row] [car]');
const top = +topA, P = R.readProfile(prof), F = R.placeAll(R.readRecord(dir, car), P);
const W0 = 0.2, W1 = 2.0, LONG = 0.05, B0 = -0.5, B1 = 3.5;
const f = (x, d = 3, w = 8) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log(`${F.length} frames of car ${car}; top row ${top}; touches from ${B0} to +${B1} s; row 7 window +${W0} .. +${W1} s`);
R.passes(F, P, top).forEach((p, n) => {
  if (p.td < 0) { console.log(`pass ${n + 1}: no touchdown found`); return; }
  const t0 = F[p.td].t, T = [];
  let k = R.at(F, t0 + B0);
  while (k < F.length && F[k].t <= t0 + B1) {
    if (!(F[k].coll > 0)) { k++; continue; }
    const s = k; let off = 0; while (k < F.length && F[k].coll > 0) { if (R.allOff(F[k])) off++; k++; }
    const e = k - 1; T.push({ a: F[s].t - t0, b: F[e].t - t0, len: F[e].t - F[s].t, frames: e - s + 1, off, row: F[s].row, peak: Math.max(...F.slice(s, e + 1).map((q) => q.coll)) });
  }
  const inW = T.filter((x) => x.b >= W0 && x.a <= W1), red = inW.filter((x) => x.len > LONG || x.off > 0);
  console.log(`pass ${n + 1}: touchdown ${f(t0)} s; ${T.length} touches; in the window ${inW.length}; row 7 ${red.length ? 'RED (' + red.length + ')' : 'green'}`);
  for (const x of T) console.log(`   +${f(x.a)} .. +${f(x.b)} s  ${f(x.len)} s  ${String(x.frames).padStart(3)} frames  all four off on ${String(x.off).padStart(3)}  row ${f(x.row, 1, 7)}  coll peak ${f(x.peak)}${x.b >= W0 && x.a <= W1 ? '  in window' : ''}`);
});
