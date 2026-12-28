'use strict';
/* lap-forces: WHO TURNS THE CAR, THE ROAD OR THE DRIVER, read out of a recorded lap. For every moment the pull that bends the path is split along the road's own normal (the road does it)
 * and across it (the tyres and the push do it). Beside it: how far the nose points into the turn, what the foot does, what the speed does, and with the track's model how high on the bank he rides. */
const fs = require('fs'), path = require('path');
const G = 9.81, DEG = 180 / Math.PI;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), take = (a, b, f) => a.map((v, k) => v - f * b[k]), unit = (a) => { const l = len(a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], at = (A, i) => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]];
const med = (l) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : NaN), share = (l, f) => (l.length ? (100 * l.filter(f).length) / l.length : NaN);

/** Every moment of a lap. x: { N, dt, pos, nrm, fwd } as the replay reader gives them; foot: { gas, brake } per frame, or null. Speeds under `slow` km/h and jumps of the recording are left out. */
function moments(x, foot, slow = 144) {
  const { N, dt, pos, nrm, fwd } = x, W = 6, D = 4, s = new Float64Array(N * 3), rows = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { let t = 0, c = 0; for (let j = Math.max(0, i - W); j <= Math.min(N - 1, i + W); j++) { t += pos[j * 3 + k]; c++; } s[i * 3 + k] = t / c; }
  for (let i = W + D; i < N - W - D; i++) {
    let whole = true; for (let j = i - W - D; j < i + W + D; j++) if (len(take(at(pos, j + 1), at(pos, j), 1)) > 12) whole = false; if (!whole) continue;
    const p = at(s, i), a0 = at(s, i - D), b0 = at(s, i + D), v = b0.map((q, k) => (q - a0[k]) / (2 * D * dt)), a = p.map((q, k) => (b0[k] - 2 * q + a0[k]) / (D * D * dt * dt)), V = len(v); if (V * 3.6 < slow) continue;
    const T = unit(v), n = at(nrm, i), along = dot(a, T), bend = take(a, T, along), road = dot(bend, n), side = take(bend, n, road), S = len(side), f = unit(take(at(fwd, i), n, dot(at(fwd, i), n)));
    rows.push({ i, t: i * dt, kmh: V * 3.6, road: road / G, side: S / G, load: (road + G * n[1]) / G, lean: Math.acos(Math.max(-1, Math.min(1, n[1]))) * DEG, gain: (along + G * T[1]) * 3.6,
      nose: S > 1e-6 ? Math.atan2(dot(f, side) / S, dot(f, T)) * DEG : 0, gas: foot ? foot.gas[i] : null, brake: foot ? foot.brake[i] : null });
  }
  return rows;
}
const flat = (r) => r.gas > 0.95 && r.brake < 0.02;
/** One line for each band of sideways pull, in g. */
function table(rows, bands) {
  return bands.slice(0, -1).map((lo, k) => { const r = rows.filter((q) => q.side >= lo && q.side < bands[k + 1]), known = r.length && r[0].gas !== null;
    return { from: lo, to: bands[k + 1], n: r.length, kmh: med(r.map((q) => q.kmh)), nose: med(r.map((q) => q.nose)), flat: known ? share(r, flat) : NaN, brake: known ? share(r, (q) => q.brake >= 0.02) : NaN, gain: known ? med(r.filter(flat).map((q) => q.gain)) : NaN }; });
}
/** The road's part of all the bending, by the square of the pull. */
const roadPart = (rows) => rows.reduce((t, q) => t + q.road ** 2, 0) / rows.reduce((t, q) => t + q.road ** 2 + q.side ** 2, 0);

/** The hardest places, `apart` seconds from each other, each the middle of half a second. */
function hardest(rows, count, apart = 3) {
  const by = new Map(rows.map((q) => [q.i, q])), dt = rows.length > 1 ? (rows[rows.length - 1].t - rows[0].t) / (rows[rows.length - 1].i - rows[0].i) : 1, w = Math.max(1, Math.round(0.25 / dt)), out = [], l = [];
  for (const q of rows) { let load = 0, side = 0, n = 0; for (let j = q.i - w; j <= q.i + w; j++) { const z = by.get(j); if (z) { load += z.load; side += z.side; n++; } } if (n > 1.6 * w) l.push({ ...q, load: load / n, side: side / n }); }
  for (const q of l.sort((a, b) => b.load - a.load)) { if (out.length >= count) break; if (out.every((o) => Math.abs(o.t - q.t) > apart)) out.push(q); } return out;
}

/** The road's triangles in boxes of 20 m, to be cut across under the car. meshes: [{ name, pos, idx }], in world metres. */
function roadOf(meshes, only) {
  const C = 20, tris = [], boxes = new Map();
  for (const m of meshes) { if (!only.test(m.name)) continue; for (let i = 0; i < m.idx.length; i += 3) { const t = [0, 1, 2].map((q) => at(m.pos, m.idx[i + q])), id = tris.push(t) - 1, r = [0, 1, 2].map((k) => [Math.min(t[0][k], t[1][k], t[2][k]), Math.max(t[0][k], t[1][k], t[2][k])].map((v) => Math.floor(v / C)));
    for (let a = r[0][0]; a <= r[0][1]; a++) for (let b = r[1][0]; b <= r[1][1]; b++) for (let c = r[2][0]; c <= r[2][1]; c++) { const g = `${a},${b},${c}`; if (!boxes.has(g)) boxes.set(g, []); boxes.get(g).push(id); } } }
  return { tris, boxes, C };
}
/** The road cut across at frame i, from its high edge to its low one: [{ s, bank, y }], s metres from the car. null where no road is found under it. */
function cut(road, x, i) {
  const P = at(x.pos, i), T = unit(take(at(x.pos, i + 4), at(x.pos, i - 4), 1)), n = unit(take(at(x.nrm, i), T, dot(at(x.nrm, i), T))), L = cross(T, n), seg = [], seen = new Set(), c0 = P.map((q) => Math.floor(q / road.C));
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) for (const id of road.boxes.get(`${c0[0] + a},${c0[1] + b},${c0[2] + c}`) || []) { if (seen.has(id)) continue; seen.add(id);
    const t = road.tris[id], d = t.map((v) => dot(take(v, P, 1), T)), pt = []; for (let q = 0; q < 3; q++) { const r = (q + 1) % 3; if ((d[q] < 0) !== (d[r] < 0)) { const f = d[q] / (d[q] - d[r]), p = t[q].map((w, k) => w + (t[r][k] - w) * f - P[k]); pt.push([dot(p, L), dot(p, n)]); } }
    if (pt.length === 2) seg.push(pt[0][0] < pt[1][0] ? pt : [pt[1], pt[0]]); }
  const near = (s, h0, far) => { let r = null, best = far; for (const [p, q] of seg) if (p[0] <= s && q[0] >= s && q[0] - p[0] > 1e-6) { const sl = (q[1] - p[1]) / (q[0] - p[0]), h = p[1] + sl * (s - p[0]); if (Math.abs(h - h0) < best) { best = Math.abs(h - h0); r = { s, h, sl }; } } return r; };
  const under = near(0, -0.3, 2); if (!under) return null; const walk = (d) => { const o = []; let last = under; for (let s = d; Math.abs(s) < 60; s += d) { const r = near(s, last.h + last.sl * d, 0.8); if (!r) break; o.push(r); last = r; } return o; };
  const all = [...walk(-0.5).reverse(), under, ...walk(0.5)].map((r) => ({ s: r.s, y: P[1] + r.s * L[1] + r.h * n[1], bank: Math.acos(Math.max(-1, Math.min(1, unit(take(n, L, r.sl))[1]))) * DEG })); return all[0].y >= all[all.length - 1].y ? all : all.reverse();
}
/** Along the whole recording, every `step` frames: how the bank grows to the edge, and where on it the car is. */
function acrossRoad(road, x, step = 12) {
  const l = []; for (let i = 6; i < x.N - 6; i += step) { const c = cut(road, x, i); if (!c || c.length < 16) continue; const w = Math.abs(c[0].s - c[c.length - 1].s); l.push({ w, high: c[Math.floor(c.length * 0.06)].bank, mid: c[c.length >> 1].bank, here: c.reduce((a, b) => (Math.abs(b.s) < Math.abs(a.s) ? b : a)).bank, from: Math.abs(c[0].s) }); }
  return { cuts: l.length, width: med(l.map((q) => q.w)), high: med(l.map((q) => q.high)), mid: med(l.map((q) => q.mid)), here: med(l.map((q) => q.here)), steeper: share(l, (q) => q.high > q.mid + 2), highHalf: share(l, (q) => q.from < q.w / 2), from: med(l.map((q) => q.from)) };
}

const f0 = (v) => (Number.isFinite(v) ? v.toFixed(0) : '-');
async function run({ inputs, out, log }) {
  const lines = [], say = (s) => { lines.push(s); log(s); }, R = require(path.resolve(inputs.reader)), bands = inputs.bands.split(',').map(Number);
  let road = null; if (inputs.track) { const p = path.resolve(inputs.track), { readKn5 } = require(path.resolve(inputs['track-reader'])), files = fs.statSync(p).isFile() ? [p] : fs.readdirSync(p).filter((f) => /\.kn5$/i.test(f)).map((f) => path.join(p, f)); road = roadOf(files.flatMap((f) => readKn5(f).meshes), new RegExp(inputs.road, 'i')); if (!road.tris.length) throw new Error(`no mesh of the track fits --road ${inputs.road}`); }
  for (const file of String(inputs.replay).split(',').map((s) => path.resolve(s.trim()))) {
    const b = fs.readFileSync(file), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), x = R.extractCar(R.parseReplay(ab), Number(inputs.car)); let foot = null; if (Number(inputs.car) === 0) { const t = R.parseTelemetry(ab); if (t) foot = R.alignTelemetry(t, x.N, x.dt); if (foot && !foot.gas.some((v) => v > 0)) foot = null; }
    const rows = moments(x, foot, Number(inputs.slow)); say(`== ${path.basename(file)}, car ${inputs.car}: ${(x.N * x.dt).toFixed(0)} s, laps ${x.laps.map((l) => (l.timeMs / 1000).toFixed(3)).join(' ') || 'none whole'}${foot ? '' : ', no pedals recorded'}`); if (!rows.length) { say('nothing fast enough to read'); continue; }
    say(`the road's part of the turning: ${(100 * roadPart(rows)).toFixed(0)} %`); for (const r of table(rows, bands)) say(`sideways ${r.from} to ${r.to} g: ${String(r.n).padStart(5)} moments, ${f0(r.kmh)} km/h, nose ${f0(r.nose)} deg into the turn${foot ? `, foot flat ${f0(r.flat)} %, on the brake ${f0(r.brake)} %, foot flat the speed changes ${f0(r.gain)} km/h a second` : ''}`);
    for (const q of hardest(rows, Number(inputs.places))) say(`at ${q.t.toFixed(1)} s: ${q.load.toFixed(1)} g into the road, ${q.side.toFixed(1)} g sideways, ${f0(q.kmh)} km/h, lean ${f0(q.lean)} deg`);
    if (road) { const a = acrossRoad(road, x); say(a.cuts ? `the road cut across ${a.cuts} times: ${f0(a.width)} m wide, bank ${f0(a.high)} deg at the high edge, ${f0(a.mid)} in the middle, ${f0(a.here)} under the car; high edge steeper in ${f0(a.steeper)} %; car on the high half in ${f0(a.highHalf)} %, ${a.from.toFixed(1)} m from the high edge` : 'no road of this track lies under the car: is it the right track?'); }
  }
  fs.writeFileSync(path.join(out, 'forces.txt'), lines.join('\n') + '\n'); return 0;
}
module.exports = { run, leftIn: () => [], moments, table, roadPart, hardest, roadOf, cut, acrossRoad };
