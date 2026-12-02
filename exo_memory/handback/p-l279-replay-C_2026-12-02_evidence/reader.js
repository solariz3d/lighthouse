// reader.js: pane C, L279 replay read. READ ONLY, on copies (run.acreplay, track/). The room's reader, census.js, split by surface:
//   the replay through blackbox's own parser (C:/Users/zackn/blackbox/ui/acreplay.js parseReplay, extractCar), the car's up from its wheel quad as census.js takes it;
//   the kn5 (track/, the installed export copied) as three surfaces through censuslib.js (census.js's loadSurface/probe/section): ROAD (1ROAD_p*, the apron
//   excluded), APRON (1ROAD_APRON_*), SKIN (UNDERSKIN_*).
// Per frame: the body probed onto ROAD along the car's up (census.js's way), then each wheel centre probed along that road normal onto ROAD, APRON and SKIN (±3 m):
//   d = the wheel centre's signed distance to the hit triangle's plane, + on the car's side. A wheel is OVER THE APRON when its ray meets APRON and not ROAD.
// Per frame where any wheel is over the apron, and every STEP frames for the bank curve: the road's section at the body's road point (census.js section: walk the
//   surface sideways to each edge), its chord roll as census.js computes it, and for the wheel's side: rho = atan2(X.y, N.y), X the side's outward chord, N the
//   section's up (the builder's own levelRoll reading); high side when rho > 0. The apron's own angle to level from its triangle's normal.
// Where the body's own probe misses the road (its centre over the apron), the section starts from a road wheel's hit instead.
// Writes frames.json (per frame), moments.json, bank.json; prints a summary.
'use strict';
const fs = require('fs'), R = require('C:/Users/zackn/blackbox/ui/acreplay.js'), L = require('./censuslib.js');
const { probe, section, sub, dot, cross, mul, add, norm } = L;
const FOLDER = 'track', STEP = 5, deg = (r) => (r * 180) / Math.PI;
const ROAD = L.loadSurface(FOLDER, '', /^1ROAD_p/), APRON = L.loadSurface(FOLDER, '', /^1ROAD_APRON_/), SKIN = L.loadSurface(FOLDER, '', /^UNDERSKIN_/);
const b = fs.readFileSync('run.acreplay'), rp = R.parseReplay(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), ex = R.extractCar(rp, 0);
const N = ex.N, dt = ex.dt, P = ex.pos, p3 = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], W = (i, k) => [ex.wheels[i * 12 + k * 3], ex.wheels[i * 12 + k * 3 + 1], ex.wheels[i * 12 + k * 3 + 2]];
// the car's up and forward from its wheel quad (census.js), sign made up on average
const up = [], fw = []; let sg = 0;
for (let i = 0; i < N; i++) { let u = [ex.nrm[i * 3], ex.nrm[i * 3 + 1], ex.nrm[i * 3 + 2]], f = [ex.fwd[i * 3], ex.fwd[i * 3 + 1], ex.fwd[i * 3 + 2]];
  if (ex.wheelsOk[i]) { const F = mul(add(W(i, 0), W(i, 1)), 0.5), Rr = mul(add(W(i, 2), W(i, 3)), 0.5), Lf = mul(add(W(i, 0), W(i, 2)), 0.5), Rt = mul(add(W(i, 1), W(i, 3)), 0.5); f = norm(sub(F, Rr)); u = norm(cross(f, norm(sub(Rt, Lf)))); sg += u[1]; }
  up.push(u); fw.push(f); }
if (sg < 0) for (let i = 0; i < N; i++) if (ex.wheelsOk[i]) up[i] = mul(up[i], -1);
// jumps (a reset or a teleport): a step over 12 m in one frame
const brk = new Uint8Array(N), dist = new Float64Array(N); for (let i = 1; i < N; i++) { const d = Math.hypot(...sub(p3(i), p3(i - 1))); if (d > 12) brk[i] = 1; dist[i] = dist[i - 1] + (brk[i] ? 0 : d); }
const spd = (i) => (Number.isFinite(ex.speed[i]) ? ex.speed[i] : NaN);
const frames = []; let prevN = null;
for (let i = 0; i < N; i++) {
  const fr = { i, t: +(i * dt).toFixed(3), dist: +dist[i].toFixed(1), kmh: +(spd(i) || 0).toFixed(1), brk: brk[i] };
  if (!ex.wheelsOk[i]) { fr.noWheels = 1; frames.push(fr); prevN = null; continue; }
  const u = up[i], bc = sub(p3(i), mul(u, 0.05)); let h = null; if (prevN) h = probe(ROAD, bc, prevN, 3); if (!h) h = probe(ROAD, bc, u, 3);
  const n = h ? h.n : u; fr.body = h ? +h.d.toFixed(3) : null; if (h) { fr.q = h.q; fr.n = h.n; prevN = h.n; } else prevN = null;
  fr.w = [0, 1, 2, 3].map((k) => { const w = W(i, k), r = probe(ROAD, w, n, 3), a = probe(APRON, w, n, 3), s = probe(SKIN, w, n, 3);
    return { road: r ? +r.d.toFixed(3) : null, apron: a ? +a.d.toFixed(3) : null, apronLevelDeg: a ? +deg(Math.acos(Math.min(1, Math.abs(a.n[1])))).toFixed(1) : null, apronN: a ? a.n : null, skin: s ? +s.d.toFixed(3) : null, over: !r && a ? 'apron' : r ? 'road' : a ? 'apron' : 'none', rq: r ? r.q : null, rn: r ? r.n : null }; });
  frames.push(fr);
}
// the section at frame i: chord roll (census.js) and, for a wheel k, its side's rho and whether it is the high side
function sectionAt(i) {
  const fr0 = frames[i], rw = fr0.w && fr0.w.find((x) => x.rq), fr = fr0.q ? fr0 : rw ? { q: rw.rq, n: rw.rn } : fr0; if (!fr.q || i < 1 || i > N - 2 || brk[i] || brk[i + 1]) return null;
  let T = sub(p3(i + 1), p3(i - 1)); T = norm(sub(T, mul(fr.n, dot(T, fr.n))));
  const sc = section(ROAD, fr.q, fr.n, T, 45), ch = norm(sub(sc.ePlus, sc.eMinus)); let nc = norm(cross(T, ch)); if (dot(nc, fr.n) < 0) nc = mul(nc, -1);
  let roll = deg(Math.atan2(ch[1], Math.hypot(ch[0], ch[2]))); if (nc[1] < 0) roll = (roll >= 0 ? 180 : -180) - roll;
  return { sc, ch, nc, T, roll, width: sc.dPlus + sc.dMinus, open: sc.openPlus && sc.openMinus };
}
const bank = []; for (let i = 1; i < N - 1; i += STEP) { const s = sectionAt(i); if (s) bank.push({ i, t: frames[i].t, dist: frames[i].dist, roll: +s.roll.toFixed(2), rhoPlus: +deg(Math.atan2(s.ch[1], s.nc[1])).toFixed(2), width: +s.width.toFixed(2) }); }
// the moments: runs of frames (gaps of up to 2 frames bridged) where a wheel is over the apron, per side
const overFrames = frames.filter((f) => f.w && f.w.some((x) => x.over === 'apron'));
const moments = []; let cur = null;
for (const f of overFrames) {
  const s = sectionAt(f.i); const wheels = [];
  f.w.forEach((x, k) => { if (x.over !== 'apron') return; let side = null, rho = null;
    if (s) { const w = W(f.i, k), dP = Math.hypot(...sub(w, s.sc.ePlus)), dM = Math.hypot(...sub(w, s.sc.eMinus)), X = dP < dM ? s.ch : mul(s.ch, -1); rho = deg(Math.atan2(X[1], s.nc[1])); side = rho > 0 ? 'high' : 'low'; }
    wheels.push({ k, side, rho: rho === null ? null : +rho.toFixed(2), apron: x.apron, road: x.road, skin: x.skin, apronLevelDeg: x.apronLevelDeg }); });
  const side = wheels.map((x) => x.side).find(Boolean) || '?';
  if (cur && f.i - cur.i1 <= 3 && cur.side === side) { cur.i1 = f.i; cur.frames.push({ i: f.i, t: f.t, kmh: f.kmh, roll: s ? +s.roll.toFixed(2) : null, wheels }); }
  else { cur = { side, i0: f.i, i1: f.i, frames: [{ i: f.i, t: f.t, kmh: f.kmh, roll: s ? +s.roll.toFixed(2) : null, wheels }] }; moments.push(cur); }
}
fs.writeFileSync('frames.json', JSON.stringify(frames)); fs.writeFileSync('moments.json', JSON.stringify(moments, null, 1)); fs.writeFileSync('bank.json', JSON.stringify(bank));
// the section came from a road wheel's hit where the body's own probe missed (the body over the apron)
// summary
const onRoad = []; for (const f of frames) if (f.w) for (const x of f.w) if (x.over === 'road' && x.road !== null) onRoad.push(x.road);
onRoad.sort((a, b2) => a - b2); const q = (p) => onRoad[Math.floor(p * (onRoad.length - 1))];
console.log(JSON.stringify({ track: rp.track, car: rp.cars[0].carId, N, dt, dur: +(N * dt).toFixed(2), km: +(dist[N - 1] / 1000).toFixed(3), jumps: [...brk].map((x, i) => (x ? i : -1)).filter((i) => i >= 0).map((i) => ({ i, t: +(i * dt).toFixed(2), m: +Math.hypot(...sub(p3(i), p3(i - 1))).toFixed(1) })), tris: { road: ROAD.n, apron: APRON.n, skin: SKIN.n } }));
console.log(`wheel centre over the road, its height above the road (m): n ${onRoad.length}, min ${q(0)}, p01 ${q(0.01)}, p50 ${q(0.5)}, p99 ${q(0.99)}, max ${q(1)}`);
const cnt = { road: 0, apron: 0, none: 0 }; for (const f of frames) if (f.w) for (const x of f.w) cnt[x.over]++; console.log('wheel-frames by surface under it', JSON.stringify(cnt), 'frames with no body hit', frames.filter((f) => f.w && f.body === null).length);
console.log(`moments: ${moments.length}`);
for (const m of moments) { const all = m.frames.flatMap((f) => f.wheels); const minA = Math.min(...all.map((x) => (x.apron === null ? Infinity : x.apron)));
  console.log(`  ${m.side} side, frames ${m.i0}-${m.i1} (t ${frames[m.i0].t}-${frames[m.i1].t} s, ${frames[m.i0].dist}-${frames[m.i1].dist} m driven), ${m.frames[0].kmh} km/h, roll ${m.frames.map((f) => f.roll).filter((x) => x !== null).map((x) => x.toFixed(1)).join('/')}, wheels ${[...new Set(all.map((x) => x.k))].join('')}, rho ${[...new Set(all.map((x) => x.rho))].slice(0, 3).join('/')}, apron to level ${[...new Set(all.map((x) => x.apronLevelDeg))].slice(0, 4).join('/')}, min height over apron ${minA}`); }
