// exit706.js (pane P, D706): where a car left the road at a given row, read against the road's own physics meshes, and what the
// intercept wrote there beside what car16's line law would have written from the same recorded state. Read only; the track's .kn5
// is read in place. Offsets and rows only, no positions.
//   usage: node exit706.js <rec dir> <profile csv> <track kn5[,kn5...]> <t0:t1> [<t0:t1> ...]   (NEAR=rows,... the rows whose road is loaded, 450 m round; default 3150)
//   env    KN5=<path to kn5.cjs> (A's reader, lines-l302/tools/A/kn5.cjs); B706 as row46.js
// Sides: n is the line's horizontal left, cross(up, t) as the driver's interceptSteer names it ("n-hat its left"); + is left of the
// line in the direction of travel, - right. The road: the track's physics meshes 1ROAD_* (its surfaces.ini has the keys ROAD and
// 1ROAD?); 1ROAD_KERB_L and 1ROAD_KERB_R are the kerbs, the rest (1ROAD_Underside, the deck) the road. A cross-section takes, at
// every 0.05 m along n (kerbs, and OTHER: a 1ROAD surface from a model after the first kn5, listed with the kerbs), the upward-facing 1ROAD triangle nearest the line's height within 4 m; the road there is the unbroken run
// of such samples through the line point.
// car16's law (car19's profileSteer, script_opponent.lua :851-913, the non-intercept path): steer = PID(kP = clamp(|d|/2, 1, 4),
// kD 0.1 on the measurement, output damped 0.05 s, clamped to +-1) of e = angleToTarget - bankW x chord - 0.065 x d, plus the bank
// feed-forward -bankW x 10.8 x chord x 2 mean(d)/mean(d^2). Computed here in plan from the recorded heading, velocity heading, pitch
// and roll (bankW from acos(cos pitch x cos roll)), on car19c's own path: what that law would have asked at each frame, not what
// car16 would have done over the run.
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706 || path.join(__dirname, '..', 'p-d706-readers-B_2026-12-07_evidence', 'rec706.js'));
const { readKn5 } = require(process.env.KN5 || path.join(__dirname, 'kn5.cjs'));
const [dir, prof, kn5, ...rowArgs] = process.argv.slice(2);
if (!dir || !prof || !kn5 || !rowArgs.length) throw new Error('usage: node exit706.js <rec dir> <profile csv> <track kn5> <row> [<row> ...]');
const P = R.readProfile(prof), ROWS = rowArgs.map((w) => w.split(":").map(Number)), ROWS_W = () => ROWS;
const wrap = (a) => ((a + 540) % 360) - 180, fx = (x, d, w) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), D2R = Math.PI / 180;

// the record: car 1, every frame
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
  const g = (k) => (ix[k] === undefined || c[ix[k]] === '' ? NaN : +c[ix[k]]);
  F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), hdg: g('hdg'), vdir: g('vdir'), pitch: g('pitch'), roll: g('roll'),
    ground: g('ground'), w203: g('p203'), w211: g('p211'), w214: g('p214'), mode: g('p209'), row205: g('p205'), gas: g('gas'), brake: g('brake'),
    st: [g('st0'), g('st1'), g('st2'), g('st3')] });
}
F.sort((a, b) => a.t - b.t); R.placeAll(F, P);
const onCount = (q) => q.st.filter((v) => v > 0.012).length;

// the road: 1ROAD triangles within 450 m (plan) of the line at the asked rows, in a 4 m grid
const KS = kn5.split(",").map((f) => readKn5(f)), CELL = 4, grid = new Map(), tris = [];
const centres = (process.env.NEAR || '3150').split(',').map((r) => R.lineAt(P, +r).pt);
for (const [kf, K] of KS.entries()) for (const m of K.meshes) {
  if (!/^1ROAD/i.test(m.name)) continue;
  const kind = /KERB_L/i.test(m.name) ? 'KL' : /KERB_R/i.test(m.name) ? 'KR' : kf === 0 ? 'D' : 'O';
  for (let q = 0; q < m.idx.length; q += 3) {
    const v = [0, 1, 2].map((j) => { const i = m.idx[q + j] * 3; return [m.pos[i], m.pos[i + 1], m.pos[i + 2]]; });
    if (!centres.some((c) => v.some((p) => Math.hypot(p[0] - c.x, p[2] - c.z) < 450))) continue;
    const e1 = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], e2 = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]];
    const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], L = Math.hypot(...nn);
    if (L < 1e-12 || Math.abs(nn[1] / L) < 0.3) continue;   // walls and edges: not a surface a wheel stands on
    const sg1 = nn[1] < 0 ? -1 : 1, id = tris.push({ v, kind, n: nn.map((c) => (c * sg1) / L) }) - 1, xs = v.map((p) => p[0]), zs = v.map((p) => p[2]);
    for (let cx = Math.floor(Math.min(...xs) / CELL); cx <= Math.floor(Math.max(...xs) / CELL); cx++)
      for (let cz = Math.floor(Math.min(...zs) / CELL); cz <= Math.floor(Math.max(...zs) / CELL); cz++) {
        const key = cx + ',' + cz; (grid.get(key) || grid.set(key, []).get(key)).push(id); }
  }
}
// the 1ROAD surface under (x, z) nearest the height y0, within win m: { y, kind } or null
function surface(x, z, y0, win = 4) {
  let best = null;
  for (const id of grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) || []) {
    const [a, b, c] = tris[id].v, den = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    if (Math.abs(den) < 1e-12) continue;
    const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / den, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / den, l3 = 1 - l1 - l2;
    if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
    const y = l1 * a[1] + l2 * b[1] + l3 * c[1];
    if (Math.abs(y - y0) > win) continue;
    if (!best || Math.abs(y - y0) < Math.abs(best.y - y0)) best = { y, kind: tris[id].kind, n: tris[id].n };
  }
  return best;
}
// the line's frame at a row: point, heading, left normal n
function frame(row) { const L = R.lineAt(P, row), th = L.hdg * D2R; return { L, n: { x: Math.cos(th), z: -Math.sin(th) }, t: { x: Math.sin(th), z: Math.cos(th) } }; }
// a cross-section at a row: the road's extent left (+) and right (-) of the line point, and the kerbs inside it
function section(row) {
  const { L, n } = frame(row), S = 0.05, out = {};
  for (const sgn of [1, -1]) {
    let edge = null, kerb = [], kind0 = null, lastY = L.pt.y;
    for (let u = 0; u <= 40; u += S) {
      const s = surface(L.pt.x + n.x * u * sgn, L.pt.z + n.z * u * sgn, lastY, u === 0 ? 4 : 1.0);
      if (!s) { edge = u - S / 2; break; }
      lastY = s.y; if (u === 0) kind0 = s.kind;
      if (s.kind !== 'D') { const last = kerb[kerb.length - 1]; if (last && last.kind === s.kind && Math.abs(last.to - (u - S)) < 1e-6) last.to = u; else kerb.push({ kind: s.kind, from: u, to: u }); }
    }
    out[sgn > 0 ? 'left' : 'right'] = { edge: edge === null ? '>40' : Math.max(0, edge), kerb, kind0 };
  }
  return out;
}
const kerbText = (k) => (k.length ? k.map((s) => `${s.kind === 'KL' ? 'KERB_L' : s.kind === 'KR' ? 'KERB_R' : 'OTHER'} ${s.from.toFixed(2)}-${(s.to + 0.05).toFixed(2)}`).join(', ') : 'no kerb');
const edgeNum = (e) => (typeof e === 'number' ? e : 40);

// car16's law from a frame, in the car's plane: up is the road's normal under the car (the 1ROAD triangle within 2 m of the car's
// centre less 0.5 m), else from the recorded pitch and roll in plan; the velocity is the vector in that plane with the recorded
// heading of travel; the line's points are 3D. State for kD and the damping is carried by the caller
const V3 = (x, y, z) => ({ x, y, z }), sub = (a, b) => V3(a.x - b.x, a.y - b.y, a.z - b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => V3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x), unit = (a) => { const l = Math.hypot(a.x, a.y, a.z); return V3(a.x / l, a.y / l, a.z / l); };
const inPlane = (a, up) => unit(sub(a, V3(up.x * dot(a, up), up.y * dot(a, up), up.z * dot(a, up))));
const rowPt = (r) => { const p = R.lineAt(P, r).pt; return V3(p.x, p.y, p.z); };
function law16(q, st, dt) {
  const sf = surface(q.x, q.z, q.y - 0.5, 2), up = sf ? V3(...sf.n) : V3(0, 1, 0), pos = V3(q.x, q.y, q.z), v = q.vdir * D2R;
  const fwd = unit(V3(Math.sin(v), -(Math.sin(v) * up.x + Math.cos(v) * up.z) / up.y, Math.cos(v))), side = unit(cross(up, fwd));
  const scale = clamp(q.kmh / 400, 0.5, 1.5), i = Math.floor(q.row), f = q.row - i, ds = [30 * scale, 45 * scale];
  let sum = V3(0, 0, 0); const dl = [];
  for (const d0 of ds) { let d = d0, p = rowPt(i + Math.floor(f + d + 0.5));
    while (dot(sub(p, pos), fwd) < 0 && d > 6) { d = Math.max(6, d * 0.5); p = rowPt(i + Math.floor(f + d + 0.5)); }
    sum = V3(sum.x + p.x, sum.y + p.y, sum.z + p.z); dl.push(d); }
  const to = sub(V3(sum.x / 2, sum.y / 2, sum.z / 2), pos), ang = Math.atan2(dot(to, side), dot(to, fwd));
  const lp = rowPt(q.row), dir = sub(rowPt(i + 1), rowPt(i)), tl = inPlane(dir, up), ts = unit(cross(up, tl)), disp = dot(sub(pos, lp), ts);
  const bankDeg = Math.acos(clamp(up.y, -1, 1)) / D2R, bankW = clamp((bankDeg - 10) / 10, 0, 1);
  let chord = 0, ff = 0;
  if (bankW > 0) { const ta = sub(rowPt(i + 1), rowPt(i - 1)), tb = sub(rowPt(i + 2), rowPt(i)), tan = inPlane(V3(ta.x * (1 - f) + tb.x * f, ta.y * (1 - f) + tb.y * f, ta.z * (1 - f) + tb.z * f), up), tside = unit(cross(up, tan));
    let m = V3(0, 0, 0); for (const d of dl) { const p = rowPt(q.row + d); m = V3(m.x + p.x, m.y + p.y, m.z + p.z); }
    const toL = sub(V3(m.x / dl.length, m.y / dl.length, m.z / dl.length), lp); chord = Math.atan2(dot(toL, tside), dot(toL, tan));
    const sD = (dl[0] + dl[1]) / 2, sD2 = (dl[0] ** 2 + dl[1] ** 2) / 2; ff = -bankW * 10.8 * chord * 2 * sD / sD2; }
  const e = ang - bankW * chord - 0.065 * disp, kP = clamp(Math.abs(disp) / 2, 1, 4);
  const D = st.e !== undefined && dt > 0 ? 0.1 * (-(e - st.e) / dt) : 0;
  let out = -kP * e + D;
  out = st.out !== undefined && dt > 0 ? st.out + (1 - Math.exp(-dt / 0.05)) * (out - st.out) : out;
  out = clamp(out, -1, 1); st.e = e; st.out = out;
  return { steer: out + ff, disp, bankDeg, ff, plane: !!sf };
}
if (process.env.SECTIONS) { const [s0, s1, ss] = process.env.SECTIONS.split(":").map(Number); console.log("row    left edge  left kerb             right edge  right kerb");
  for (let r = s0; r <= s1; r += ss) { const c = section(r); console.log(`${String(r).padEnd(6)} ${edgeNum(c.left.edge).toFixed(2).padStart(9)}  ${kerbText(c.left.kerb).padEnd(21)} ${edgeNum(c.right.edge).toFixed(2).padStart(10)}  ${kerbText(c.right.kerb)}`); } process.exit(0); }
// LAG=t0:t1[,t0:t1...]: on each window, the recorded 203 against car16's law from the same states: 214's share, |law - 203| (p50, max),
// the time 203 trails the law (the shift d in 0..1.5 s that best fits 203(t) to law(t - d), by mean |difference|, and that mean), and
// 203's fastest change over 0.1 s. Read only
if (process.env.LAG) { for (const w of process.env.LAG.split(",")) { const [l0, l1] = w.split(":").map(Number); const st = {}; let pt = null; const S = [];
  for (const q of F) { if (q.t < l0 - 2 || q.t > l1) continue; const dt = pt === null ? 0 : q.t - pt; pt = q.t; const lw = law16(q, st, dt); S.push({ t: q.t, w: q.w203, l: lw.steer, on: q.w214 >= 0.5, m: q.mode }); }
  const W = S.filter((x) => x.t >= l0); if (!W.length) { console.log(`LAG ${w}: no frames`); continue; }
  const d = W.map((x) => Math.abs(x.l - x.w)).sort((x, y) => x - y), on = W.filter((x) => x.on).length;
  const lawAt = (t) => { let lo = 0, hi = S.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (S[m].t < t) lo = m + 1; else hi = m; } return S[lo].l; };
  let best = null; for (let k = 0; k <= 150; k++) { const sh = k / 100; let sum = 0; for (const x of W) sum += Math.abs(x.w - lawAt(x.t - sh)); const mean = sum / W.length; if (!best || mean < best.mean) best = { sh, mean }; }
  const m0 = W.reduce((a2, x) => a2 + Math.abs(x.w - x.l), 0) / W.length;
  let rate = 0; for (let j = 0, k = 0; j < W.length; j++) { while (k < j && W[k + 1].t <= W[j].t - 0.1) k++; if (W[j].t - W[k].t >= 0.095) rate = Math.max(rate, Math.abs(W[j].w - W[k].w)); }
  const modes = [...new Set(W.map((x) => x.m))].join("/");
  console.log(`LAG ${l0}-${l1}: ${W.length} frames, 214 on ${(100 * on / W.length).toFixed(0)}%, mode ${modes}; |law16 - 203| p50 ${d[d.length >> 1].toFixed(3)} max ${d[d.length - 1].toFixed(3)}, mean ${m0.toFixed(3)}; 203 fits the law best ${best.sh.toFixed(2)} s late (mean |diff| ${best.mean.toFixed(3)}); 203 fastest change ${rate.toFixed(3)} per 0.1 s`); }
  process.exit(0); }
if (process.env.VALIDATE) { const [v0, v1] = process.env.VALIDATE.split(":").map(Number); const st = {}; let pt = null, n = 0, sa = 0, sd = [];
  for (const q of F) { if (q.t < v0 - 1 || q.t > v1) continue; const dt = pt === null ? 0 : q.t - pt; pt = q.t; const lw = law16(q, st, dt); if (q.t < v0 || q.mode !== 1) continue;
    n++; sd.push(Math.abs(lw.steer - q.w203)); sa += lw.steer * q.w203; if (process.env.VSHOW && n % 120 === 1) console.log(q.t.toFixed(2), q.row.toFixed(0), "203", q.w203.toFixed(3), "law", lw.steer.toFixed(3), "ff", lw.ff.toFixed(3), "bank", lw.bankDeg.toFixed(1), "d", lw.disp.toFixed(2)); }
  sd.sort((x, y) => x - y); console.log(`VALIDATE ${v0}-${v1}: ${n} frames, |law16 - 203| p50 ${sd[n >> 1].toFixed(4)} p90 ${sd[Math.floor(n * 0.9)].toFixed(4)} max ${sd[n - 1].toFixed(4)}`); process.exit(0); }
for (const W of ROWS_W()) {
  const off = F.find((q) => q.t >= W[0] && q.t <= W[1] && onCount(q) === 0 && !surface(q.x, q.z, q.y - 1.5, 1.5));
  console.log(`
== window t ${W[0]}-${W[1]}`);
  if (!off) { console.log('  no frame over air in the window'); continue; }
  const k = F.indexOf(off); let kl = k; while (kl > 0 && onCount(F[kl]) === 0) kl--; const last = F[kl], R0 = Math.round(off.row);
  const lat = (q) => { const fr = frame(q.row); return (q.x - fr.L.pt.x) * fr.n.x + (q.z - fr.L.pt.z) * fr.n.z; };
  const secOff = section(off.row), sideOff = lat(off) >= 0 ? 'left' : 'right', sg = sideOff === 'left' ? 1 : -1;
  console.log(`  last frame with a wheel loaded: t ${last.t.toFixed(3)}, row ${last.row.toFixed(1)}, ${last.kmh.toFixed(0)} km/h`);
  console.log(`  first frame over air (no 1ROAD within 3 m below, no wheel loaded): t ${off.t.toFixed(3)}, row ${off.row.toFixed(1)}, ${off.kmh.toFixed(0)} km/h, mode ${off.mode}`);
  console.log(`  there: offset to the line ${lat(off).toFixed(2)} m (${sideOff}); the road's ${sideOff} edge ${edgeNum(secOff[sideOff].edge).toFixed(2)} m from the line, so the car's centre is ` +
    `${(Math.abs(lat(off)) - edgeNum(secOff[sideOff].edge)).toFixed(2)} m past it; ${sideOff} side: ${kerbText(secOff[sideOff].kerb)}; the other edge ${edgeNum(secOff[sideOff === 'left' ? 'right' : 'left'].edge).toFixed(2)} m`);
  // the kerb along the exit side, every row from R0 - 260 to R0 + 40
  console.log(`  the road's ${sideOff} side, rows ${R0 - 200} to ${R0 + 150} (runs of rows with the same kerb; edge = the road's ${sideOff} edge from the line, m; the other side's edge beside it):`);
  let run = null; const runs = [];
  for (let r = R0 - 200; r <= R0 + 150; r++) {
    const sc = section(r), sd = sc[sideOff], kinds = sd.kerb.map((s) => s.kind).join('+') || 'none';
    const w = sd.kerb.reduce((a, s) => a + (s.to - s.from + 0.05), 0), e = edgeNum(sd.edge), eo = edgeNum(sc[sideOff === 'left' ? 'right' : 'left'].edge);
    if (run && run.kinds === kinds) { run.to = r; run.e.push(e); run.w.push(w); run.eo.push(eo); }
    else { run = { from: r, to: r, kinds, e: [e], w: [w], eo: [eo] }; runs.push(run); }
  }
  const rng = (a) => { const lo = Math.min(...a), hi = Math.max(...a); return Math.abs(hi - lo) < 0.05 ? lo.toFixed(2) : `${lo.toFixed(2)}-${hi.toFixed(2)}`; };
  for (const u of runs) console.log(`    rows ${String(u.from).padStart(5)}-${String(u.to).padEnd(5)} ${String(u.to - u.from + 1).padStart(4)} rows  kerb ${u.kinds.padEnd(6)} width ${rng(u.w).padEnd(10)} edge ${rng(u.e).padEnd(11)} other edge ${rng(u.eo)}`);
  // the run-in: every 0.1 s from -3.0 s to +0.5 s of the all-four-off frame
  console.log(`  the run-in (+ left of the line; margin = the road's ${sideOff} edge less the car's offset on that side, + still on the road; law16 = car16's law from this frame's state):`);
  console.log('      +s     row   line m  edge m  margin  kerb here         w203   law16   ff16  bank   slip   nose  km/h  on  ground mode 214');
  const st = {}; let prevT = null;
  const i0 = R.at(F, off.t - 3.6), i1 = R.at(F, off.t + 0.5);
  let nextPrint = -3.0;
  for (let j = i0; j <= i1; j++) {
    const q = F[j], dt = prevT === null ? 0 : q.t - prevT; prevT = q.t;
    const lw = law16(q, st, dt), ts = q.t - off.t;
    if (ts + 1e-6 < nextPrint) continue; nextPrint += 0.1;
    const sc = section(q.row), sd = sc[sideOff], e = edgeNum(sd.edge), lm = lat(q);
    const fr = frame(q.row);
    console.log(`${fx(ts, 2, 8)} ${fx(q.row, 1, 7)} ${fx(lm, 2, 8)} ${fx(e * sg, 2, 7)} ${fx(e - lm * sg, 2, 7)}  ${kerbText(sd.kerb).padEnd(17).slice(0, 17)} ${fx(q.w203, 3, 6)} ${fx(lw.steer, 3, 7)} ${fx(lw.ff, 3, 6)} ${fx(lw.bankDeg, 0, 5)} ` +
      `${fx(wrap(q.hdg - q.vdir), 1, 6)} ${fx(wrap(q.hdg - fr.L.hdg), 1, 6)} ${fx(q.kmh, 0, 5)} ${String(onCount(q)).padStart(3)} ${fx(q.ground, 2, 7)} ${fx(q.mode, 0, 4)} ${fx(q.w214, 0, 3)}`);
  }
}
