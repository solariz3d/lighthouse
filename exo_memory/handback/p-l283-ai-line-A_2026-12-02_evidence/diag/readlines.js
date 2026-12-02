// read.js (pane A, L283): one fast_lane.ai (a COPY), read with the builder's own readAiLine (1293bee), every point checked:
// non-finite values; repeated positions; the step to the next point and its |t x up| (horizontal run / length, the 11-21 measure, on float32 positions);
// the stored forward (fx,fy,fz) and normal (nx,ny,nz): their lengths, forward against the actual step, normal against forward, the normal's up (ny);
// and the side the normal and forward imply: |forward x normal| and |normal x world up|, the cross a spline's side vector would be built from.
// usage: node read.js <ailine.js> <fast_lane.ai> [out.json]
'use strict';
const fs = require('fs'), b = fs.readFileSync(process.argv[3]);
// the builder's field order (ailine.js EXTRA), read up to the extra block; a grid after it, if any, is not read
const { EXTRA } = require(require('path').resolve(process.argv[2]));
function readAiLine(b) { let o = 0; const i32 = () => { const v = b.readInt32LE(o); o += 4; return v; }, f32 = () => { const v = o + 4 <= b.length ? b.readFloatLE(o) : NaN; o += 4; return v; }; const version = i32(), n = i32(), lapTime = i32(), sampleCount = i32(); const points = []; for (let k = 0; k < n; k++) points.push({ pos: [f32(), f32(), f32()], length: f32(), id: i32() }); const n2 = i32(); const extra = []; for (let k = 0; k < n2; k++) { const e = {}; for (const f of EXTRA) e[f] = f32(); extra.push(e); } const hasGrid = o + 4 <= b.length ? i32() : null; return { version, lapTime, sampleCount, hasGrid, points, extra, n2, rest: b.length - o }; }
const L = readAiLine(b), P = L.points, E = L.extra, n = P.length, open = true;
const sub = (a, c) => [a[0] - c[0], a[1] - c[1], a[2] - c[2]], len = (a) => Math.hypot(a[0], a[1], a[2]), dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
const cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
const out = { bytes: b.length, n, lapTime: L.lapTime, sampleCount: L.sampleCount, hasGrid: L.hasGrid, closeM: len(sub(P[n - 1].pos, P[0].pos)) };
const nonFinite = [], repeats = [], rows = [];
for (let k = 0; k < n; k++) {
  const p = P[k], e = E[k], vals = [...p.pos, p.length, ...Object.values(e)];
  if (!vals.every(Number.isFinite)) nonFinite.push(k);
  const nx = k + 1 < n ? P[k + 1] : null, step = nx ? sub(nx.pos, p.pos) : null, sl = step ? len(step) : null;
  if (step && sl === 0) repeats.push(k);
  const F = [e.fx, e.fy, e.fz], N = [e.nx, e.ny, e.nz], fl = len(F), nl = len(N);
  rows.push({ k, pos: p.pos, length: p.length, step: sl, hUp: step && sl > 0 ? Math.hypot(step[0], step[2]) / sl : null,
    fLen: fl, nLen: nl, fDotStep: step && sl > 0 && fl > 0 ? dot(F, step) / (fl * sl) : null, nDotF: fl > 0 && nl > 0 ? dot(N, F) / (fl * nl) : null, ny: e.ny,
    sideFN: len(cross(F, N)), sideNU: len(cross(N, [0, 1, 0])), camberDeg: (e.camber * 180) / Math.PI, radius: e.radius, sideLeft: e.sideLeft, sideRight: e.sideRight, segLength: e.length, speed: e.speed, direction: e.direction });
}
const stat = (key, filt = (r) => r[key] !== null) => { const v = rows.filter(filt).map((r) => r[key]); let lo = Infinity, hi = -Infinity, klo = -1, khi = -1; rows.filter(filt).forEach((r) => { if (r[key] < lo) { lo = r[key]; klo = r.k; } if (r[key] > hi) { hi = r[key]; khi = r.k; } }); return { count: v.length, min: lo, atMin: klo, max: hi, atMax: khi }; };
Object.assign(out, { nonFinite, repeats, zeroFwd: rows.filter((r) => r.fLen < 1e-6).map((r) => r.k), zeroNormal: rows.filter((r) => r.nLen < 1e-6).map((r) => r.k),
  step: stat('step'), hUp: stat('hUp'), fLen: stat('fLen'), nLen: stat('nLen'), fDotStep: stat('fDotStep'), nDotF: stat('nDotF'), ny: stat('ny'), sideFN: stat('sideFN'), sideNU: stat('sideNU'),
  camberDeg: stat('camberDeg'), radius: stat('radius'), sideLeft: stat('sideLeft'), sideRight: stat('sideRight'), segLength: stat('segLength'),
  nyNegative: rows.filter((r) => r.ny < 0).length, nyNearZero: rows.filter((r) => Math.abs(r.ny) < 0.05).length, firstNyNeg: (rows.find((r) => r.ny < 0) || {}).k });
console.log(JSON.stringify(out, null, 1));
if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify(rows));
