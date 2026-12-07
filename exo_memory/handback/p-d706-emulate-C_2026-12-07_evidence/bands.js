// bands.js (pane C, D706 emulate): by speed band, on the ground, both cars' (1) acceleration along the path at full gas and no brake
// (median, m/s2; slope of speed over +-0.1 s; grade not removed, so it averages over the lap) and (2) lateral acceleration p50 and p95
// (m/s2; AI: v x its course rate over +-0.05 s; his: the alat column of frames.json). Numbers only, no positions.
// usage: node bands.js <AI rec dir> <CAR> <his frames.json>
const fs = require('fs'), path = require('path');
const [dir, CAR, fj] = process.argv.slice(2); const BANDS = [[20, 80], [80, 150], [150, 250], [250, 320], [320, 400], [400, 500]];
const q = (x, p) => { if (!x.length) return NaN; const s = [...x].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const wrap = (a) => ((a + 540) % 360) - 180, D = Math.PI / 180;
// the AI car
let ix = null; const A = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue; const g = (k) => +c[ix[k]];
  A.push({ t: g('t'), v: g('kmh') / 3.6, gas: g('gas'), br: g('brake'), m: g('p209'), ld: [0, 1, 2, 3].every((k) => g('st' + k) > 0.012), vdir: g('vdir') }); }
const bs = (F, t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (F[m].t <= t) lo = m; else hi = m - 1; } return lo; };
function per(F, h, val) { return F.map((x, i) => { const a = F[bs(F, x.t - h)], b = F[bs(F, x.t + h)]; return b.t - a.t > h ? val(a, b) : NaN; }); }
const aAcc = per(A, 0.1, (a, b) => (b.v - a.v) / (b.t - a.t)), aLat = per(A, 0.05, (a, b) => Math.abs(wrap(b.vdir - a.vdir)) * D / (b.t - a.t) * (a.v + b.v) / 2);
// his laps
const H = JSON.parse(fs.readFileSync(fj, 'utf8')); const hs = [];
for (const lap of H.laps) { const c = (n) => lap.cols.indexOf(n); const fr = lap.fr.map((r) => ({ t: r[c('t')], v: r[c('kmh')] / 3.6, gas: r[c('gas')], air: r[c('air')], alat: r[c('alat')] }));
  const acc = per(fr, 0.1, (a, b) => (b.v - a.v) / (b.t - a.t)); fr.forEach((x, i) => hs.push({ ...x, acc: acc[i] })); }
console.log(`AI car ${CAR}: ${A.length} frames; his: ${H.laps.length} laps, ${hs.length} frames`);
for (const [lo, hi] of BANDS) {
  const inb = (v) => v * 3.6 >= lo && v * 3.6 < hi;
  const ai = A.map((x, i) => ({ ...x, acc: aAcc[i], lat: aLat[i] })).filter((x) => inb(x.v) && x.ld && x.m === 1);
  const aiG = ai.filter((x) => x.gas >= 0.95 && x.br < 0.01 && Number.isFinite(x.acc)).map((x) => x.acc), aiL = ai.map((x) => x.lat).filter(Number.isFinite);
  const he = hs.filter((x) => inb(x.v) && !x.air), heG = he.filter((x) => x.gas >= 0.95 && Number.isFinite(x.acc)).map((x) => x.acc), heL = he.map((x) => Math.abs(x.alat)).filter(Number.isFinite);
  console.log(`${lo}-${hi} km/h | full-gas accel median: AI ${q(aiG, 0.5).toFixed(1)} (${aiG.length}), his ${q(heG, 0.5).toFixed(1)} (${heG.length}) | lateral p50/p95: AI ${q(aiL, 0.5).toFixed(1)}/${q(aiL, 0.95).toFixed(1)} (${aiL.length}), his ${q(heL, 0.5).toFixed(1)}/${q(heL, 0.95).toFixed(1)} (${heL.length})`);
}
