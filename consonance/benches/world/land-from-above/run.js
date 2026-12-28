'use strict';
/* run.js: the land of a checkout, read without opening the hub: heights in a table, a line's profile, how far a car gets from the hub, a picture with
 * lines laid on it, a drawing's lines turned from pixels into metres, and a road laid by its corners. North is +z, west is +x. The checkout is only read. */
const fs = require('fs');
const path = require('path');
const { refuse } = require('../../lib/tree.js');
const heavy = require('../../../tools/heavy-run.js');
const { dataDir } = require('../../../tools/state-manifest.js');
const { openLand, readLines, readJson, lineOf, pointAt, walk, nearLine, dist } = require('./open.js');
const { grid, light, shoot, save, read } = require('./picture.js');
const { route } = require('./route.js');

const OWN = {   // the settings each job reads; any other is refused, so a wrong hope is seen at once
  heights: ['box', 'step'], profile: ['lines', 'line', 'smooth', 'every', 'side', 'above'], flood: ['lines', 'walls', 'smooth', 'climb', 'cell', 'from', 'least'],
  picture: ['box', 'step', 'lines', 'line', 'over', 'drawn', 'smooth', 'eye', 'lens', 'size', 'marks', 'points'], fit: ['drawn'],
  sight: ['lines', 'line', 'smooth', 'every', 'sees', 'up', 'aside', 'within'], settle: ['lines', 'line', 'smooth', 'every', 'side', 'part'],
  lay: ['plans', 'every', 'bank', 'grade'],
  route: ['lines', 'line', 'every', 'side', 'through', 'wide', 'grade', 'bend', 'loose', 'keep', 'clear'],
};
const MOST = 4e6;   // points of a grid: more takes too long
const pad = (v, n) => String(v).padStart(n), one = (v) => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1), xz = (q) => Math.round(q[0]) + ',' + Math.round(q[1]);
const split = (s) => String(s || '').split(';').map((x) => x.trim()).filter(Boolean);

function numbers(text, n, what) {
  const v = String(text).split(',').map((x) => (x.trim() === '' ? NaN : Number(x)));
  if (v.length !== n || !v.every(Number.isFinite)) throw refuse(what + ', got ' + JSON.stringify(text)); return v;
}
function amount(text, otherwise, what, min = 0, max = Infinity) {
  if (text === '' || text === undefined) return otherwise; const v = Number(text);
  if (!(Number.isFinite(v) && v >= min && v <= max)) throw refuse(what + ' is a number from ' + min + (max < Infinity ? ' to ' + max : ' up') + ', got ' + JSON.stringify(text)); return v;
}
function boxOf(text, half) {
  const b = numbers(text, 4, 'box is x from,x to,z from,z to in metres');
  if (b[0] >= b[1] || b[2] >= b[3]) throw refuse('the box is the wrong way round: give the smaller x, the larger x, the smaller z, the larger z; got ' + text);
  if (b[0] < -half || b[1] > half || b[2] < -half || b[3] > half) throw refuse('the box ' + text + ' goes past the land, which ends ' + half + ' m from the hub each way');
  return b;
}
const steps = (from, to, step) => Math.floor((to - from) / step + 1e-9) + 1;

// ---- heights ----
function heights({ inputs, world, out, log }) {
  if (!inputs.box) throw refuse('heights needs a box: x from,x to,z from,z to in metres');
  const [x0, x1, z0, z1] = boxOf(inputs.box, world.half), step = amount(inputs.step, 100, 'step', 0.1), nx = steps(x0, x1, step), nz = steps(z0, z1, step);
  if (nx * nz > 1e6) throw refuse('that is ' + nx * nz + ' heights; a million is the most: a larger step, or a smaller box');
  const xs = Array.from({ length: nx }, (_, i) => +(x1 - i * step).toFixed(3)), csv = ['z,' + xs.join(',')], rows = [pad('z \\ x', 8) + xs.map((x) => pad(x, 8)).join('')]; let lo = [Infinity], hi = [-Infinity];
  for (let j = 0; j < nz; j++) {
    const z = +(z1 - j * step).toFixed(3), h = xs.map((x) => world.at(x, z)); h.forEach((y, i) => { if (y < lo[0]) lo = [y, xs[i], z]; if (y > hi[0]) hi = [y, xs[i], z]; });
    csv.push(z + ',' + h.map((y) => y.toFixed(2)).join(',')); rows.push(pad(z, 8) + h.map((y) => pad(one(y), 8)).join(''));
  }
  fs.writeFileSync(path.join(out, 'heights.csv'), csv.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'heights.txt'), rows.join('\n') + '\n');
  if (nx <= 24 && nz <= 60) log(rows.join('\n')); else log(nx + ' by ' + nz + ' heights: too wide to print, they are in heights.txt and heights.csv');
  log('lowest ' + one(lo[0]) + ' m at ' + xz(lo.slice(1)) + ', highest ' + one(hi[0]) + ' m at ' + xz(hi.slice(1)));
}

// ---- profile ----
/** The lines a setting asks for: names with ; between them, or points x,z; x,z. Nothing: all of the file. */
function chosen(world, text) {
  const parts = split(text); if (!parts.length) return [...world.lines.values()];
  const nums = parts.map((p) => p.split(',').map((v) => (v.trim() === '' ? NaN : Number(v))));
  if (nums.every((v) => v.length >= 2 && v.every(Number.isFinite))) return [world.smoothed(lineOf('points', nums))];
  return parts.map(world.find);
}
/** The tightest bend: the circle through a point of the line and the nearest ones at least reach metres to either side. -> { r, s, at } or null when straight */
function tightest({ p, s, closed }, reach = 10) {
  let P = p, S = s, L = s[s.length - 1], best = null;
  if (closed) { const k = s.findIndex((v) => v >= 2 * reach); if (k > 0) { P = [...p, ...p.slice(1, k + 1)]; S = [...s, ...s.slice(1, k + 1).map((v) => v + L)]; } }
  for (let i = 1, a = 0, b = 1; i < P.length - 1; i++) {
    while (a + 1 < i && S[i] - S[a + 1] >= reach) a++; while (b < P.length - 1 && (b <= i || S[b] - S[i] < reach)) b++;
    if (Math.min(S[i] - S[a], S[b] - S[i]) < reach / 2) continue;   // at an end, too short a piece to tell
    const A = P[a], B = P[i], C = P[b], area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2; if (area < 1e-6) continue;
    const r = dist(A, B) * dist(B, C) * dist(C, A) / (4 * area); if (r < 20000 && (!best || r < best.r)) best = { r, s: S[i] % L, at: B };
  }
  return best;
}
function profileOf(world, line, { every, side, above }) {
  const L = line.s[line.s.length - 1], n = Math.max(1, Math.ceil(L / 5)), d = L / n, look = (at) => {
    const [x, z, road] = pointAt(line, at), a = pointAt(line, Math.max(0, at - 2)), b = pointAt(line, Math.min(L, at + 2)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
    return { s: at, x, z, road, ground: world.at(x, z), left: world.at(x + tz * side, z - tx * side), right: world.at(x - tz * side, z + tx * side) };
  };
  const all = Array.from({ length: n + 1 }, (_, i) => look(L * i / n)), y = (q) => (q.road === null ? q.ground : q.road), span = Math.min(n, Math.max(1, Math.round(20 / d)));
  let steep = { g: 0, s: 0 }; for (let i = span; i <= n; i++) { const g = (y(all[i]) - y(all[i - span])) / (span * d) * 100; if (Math.abs(g) > Math.abs(steep.g)) steep = { g, s: all[i].s - span * d / 2 }; }
  const rows = []; for (let s = 0; s < L + 1e-6; s += every) rows.push(look(Math.min(s, L))); if (L - rows[rows.length - 1].s > 1) rows.push(look(L));
  const gradeAt = (s) => { const a = Math.max(0, s - 10), b = Math.min(L, s + 10), h = (v) => { const [x, z, r] = pointAt(line, v); return r === null ? world.at(x, z) : r; }; return (h(b) - h(a)) / (b - a) * 100; };
  for (const r of rows) r.grade = gradeAt(r.s);
  const cut = line.y ? all.reduce((m, q) => (q.ground - q.road > m.ground - m.road ? q : m)) : null, fill = line.y ? all.reduce((m, q) => (q.road - q.ground > m.road - m.ground ? q : m)) : null, high = [];
  if (above !== null) { let open = null; for (const q of all) { if (q.ground > above) (open ??= { from: q.s }).to = q.s; else if (open) { high.push(open); open = null; } } if (open) high.push(open); }
  return { L, rows, steep, cut, fill, high, bend: tightest(line), top: all.reduce((m, q) => (q.ground > m.ground ? q : m)), low: all.reduce((m, q) => (q.ground < m.ground ? q : m)) };
}
function profile({ inputs, world, out, log }) {
  const lines = chosen(world, inputs.line); if (!lines.length) throw refuse('profile needs a line: name a built road, or give points as x,z; x,z, or a file of lines');
  const set = { every: amount(inputs.every, 100, 'every', 1), side: amount(inputs.side, 60, 'side', 1), above: inputs.above === '' ? null : amount(inputs.above, 0, 'above', -1000) }, csv = ['line,along,x,z,ground,road,cut,grade,left,right'];
  for (const line of lines) {
    const r = profileOf(world, line, set), m = Math.round, has = !!line.y, f = (q) => ' at ' + m(q.s) + ' m (' + xz([q.x, q.z]) + ')';
    log('\n' + line.name + ': ' + m(r.L) + ' m long, ground ' + one(r.low.ground) + ' to ' + one(r.top.ground) + ' m' + (has ? '' : '; it has no heights of its own, so grade is the ground\'s'));
    log([['along', 7], ['x', 7], ['z', 7], ['ground', 8], ...(has ? [['road', 8], ['cut', 7]] : []), ['grade %', 9], ['left', 8], ['right', 8]].map(([t, n]) => pad(t, n)).join(''));
    for (const q of r.rows) {
      log([[m(q.s), 7], [m(q.x), 7], [m(q.z), 7], [one(q.ground), 8], ...(has ? [[one(q.road), 8], [one(q.ground - q.road), 7]] : []), [one(q.grade), 9], [one(q.left), 8], [one(q.right), 8]].map(([t, n]) => pad(t, n)).join(''));
      csv.push([JSON.stringify(line.name).replace(/\\"/g, '""'), q.s.toFixed(1), q.x.toFixed(1), q.z.toFixed(1), q.ground.toFixed(2), has ? q.road.toFixed(2) : '', has ? (q.ground - q.road).toFixed(2) : '', q.grade.toFixed(2), q.left.toFixed(2), q.right.toFixed(2)].join(','));
    }
    log('steepest ' + one(r.steep.g) + ' % at ' + m(r.steep.s) + ' m, over 20 m' + (has ? '' : ' of ground') + '; tightest bend ' + (r.bend ? one(r.bend.r) + ' m radius at ' + m(r.bend.s) + ' m (' + xz(r.bend.at) + ')' : 'none, it is straight'));
    if (has) log('deepest cut ' + one(Math.max(0, r.cut.ground - r.cut.road)) + ' m' + f(r.cut) + '; highest fill ' + one(Math.max(0, r.fill.road - r.fill.ground)) + ' m' + f(r.fill));
    if (set.above !== null) log('ground above ' + set.above + ' m: ' + m(r.high.reduce((t, h) => t + h.to - h.from, 0)) + ' m of it' + (r.high.length ? ', from ' + r.high.map((h) => m(h.from) + ' to ' + m(h.to)).join(', ') : ''));
  }
  fs.writeFileSync(path.join(out, 'profile.csv'), csv.join('\n') + '\n');
}

// ---- flood ----
/** Where a flood that gets out is shut with the least rock: the smallest cut between the ground round the roads and the land's edge. A step costs what the rock on its far side
 * would have to rise, so it goes along brinks that nearly hold and over narrow necks, and never within least metres of a road. (Dinic's flow, over the cells a car gets to.)
 * -> { cells, near(i, j, r), lots: [{ a, b, cells: [[x, z, ground, metres to rise]], up, most, lo, hi }] } */
function leastRock({ h, n, m, rise, came, first, X, free, least }) {
  const N = n * n, D = [1, -1, n, -n], cap = new Int32Array(4 * N), from = [], held = new Uint8Array(N), wall = (k) => { const i = k % n, j = (k - i) / n; return i === 0 || j === 0 || i === n - 1 || j === n - 1; };
  for (let k = 0; k < N; k++) if (came[k] >= 0 && (k === first || free.some((f) => { const q = f(X(k % n), X(Math.floor(k / n))); return q && q.d <= least; }))) { if (wall(k)) throw refuse('a road runs to the edge of the land, so nothing can shut it'); held[k] = 1; from.push(k); }
  for (let k = 0; k < N; k++) if (came[k] >= 0 && !wall(k)) for (let d = 0; d < 4; d++) { const K = k + D[d], up = h[K] - h[k]; if (up <= rise) cap[4 * k + d] = held[k] && held[K] ? 0 : held[K] ? 0 : Math.max(1, Math.ceil((rise + 1 - up) / 4)); }
  const was = Int32Array.from(cap), level = new Int32Array(N), todo = new Int32Array(N), turn = new Uint8Array(N), way = new Int32Array(N);
  const spread = () => { level.fill(-1); let b = 0, met = false; for (const k of from) { level[k] = 0; todo[b++] = k; } for (let a = 0; a < b; a++) { const k = todo[a]; if (wall(k)) { met = true; continue; } for (let d = 0; d < 4; d++) if (cap[4 * k + d] > 0 && level[k + D[d]] < 0) { level[k + D[d]] = level[k] + 1; todo[b++] = k + D[d]; } } return met; };
  while (spread()) { turn.fill(0); for (const s of from) { let k = s, deep = 0; for (;;) {
    if (wall(k)) { let f = 1e9; for (let i = 0; i < deep; i++) f = Math.min(f, cap[way[i]]); let back = 0; for (let i = deep - 1; i >= 0; i--) { const e = way[i], d = e & 3, a = e >> 2; cap[e] -= f; cap[4 * (a + D[d]) + (d ^ 1)] += f; if (!cap[e]) back = i; } deep = back; k = way[back] >> 2; continue; }
    while (turn[k] < 4 && !(cap[4 * k + turn[k]] > 0 && level[k + D[turn[k]]] === level[k] + 1)) turn[k]++;
    if (turn[k] < 4) { way[deep++] = 4 * k + turn[k]; k += D[turn[k]]; } else if (deep) { k = way[--deep] >> 2; turn[k]++; } else break; } } }
  const need = new Map(); for (let k = 0; k < N; k++) if (level[k] >= 0) for (let d = 0; d < 4; d++) if (was[4 * k + d] > 0 && level[k + D[d]] < 0) { const K = k + D[d]; need.set(K, Math.max(need.get(K) || 0, h[k] + rise + 1 - h[K])); }
  const cells = [...need.keys()], left = new Set(cells), lots = []; for (const c of cells) { if (!left.delete(c)) continue; const lot = [c]; for (let q = 0; q < lot.length; q++) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (left.delete(lot[q] + b * n + a)) lot.push(lot[q] + b * n + a);
    const at = lot.map((k) => [X(k % n), X(Math.floor(k / n)), h[k], need.get(k)]), end = (o) => at.reduce((p, q) => (dist(q, o) > dist(p, o) ? q : p)), a = end(at[0]), b = end(a), s = [b[0] - a[0], b[1] - a[1]];
    lots.push({ a: a.slice(0, 2), b: b.slice(0, 2), cells: at.sort((p, q) => (p[0] - q[0]) * s[0] + (p[1] - q[1]) * s[1]), up: at.reduce((t, q) => t + q[3], 0), most: Math.max(...at.map((q) => q[3])), lo: Math.min(...at.map((q) => q[2])), hi: Math.max(...at.map((q) => q[2])) }); }
  const near = (i, j, r) => { for (let b = 0; b < r; b++) for (let a = 0; a < r; a++) if (need.has((j + b) * n + i + a)) return true; return false; };
  return { cells, near, lots: lots.sort((p, q) => q.cells.length - p.cells.length) };
}
function flood({ inputs, world, out, log }) {
  const climb = amount(inputs.climb, 45, 'climb', 1, 89), m = amount(inputs.cell, 8, 'cell', 1), H = world.half - 40, n = Math.floor(2 * H / m); if (n * n > MOST) throw refuse('cell ' + m + ' m makes ' + n * n + ' cells; ' + MOST + ' is the most, so give a larger one');
  if (n < 2) throw refuse('cell ' + m + ' m is larger than the land');
  const x0 = H - (n - 1) * m, X = (i) => x0 + i * m, end = X(n - 1), g = grid(world.at, [x0, end, x0, end], m), h = g.h, start = inputs.from ? numbers(inputs.from, 2, 'from is x,z in metres') : [0, 0];
  if (start.some((v) => v < x0 || v > end)) throw refuse('from ' + inputs.from + ' is not on the land');
  const names = split(inputs.walls); if (inputs.lines && !names.length) throw refuse('flood takes lines only as walls: name them with walls');
  const walls = names.map((w) => nearLine(world.find(w), 45)), shut = walls.length ? Uint8Array.from(h, (_, k) => (walls.some((w) => w(X(k % n), X(Math.floor(k / n)))) ? 1 : 0)) : null;
  const rise = Math.tan(climb * Math.PI / 180) * m, came = new Int32Array(n * n).fill(-1), far = new Int32Array(n * n), first = Math.round((start[1] - x0) / m) * n + Math.round((start[0] - x0) / m), todo = new Int32Array(n * n); let count = 1;
  if (shut && shut[first]) throw refuse('the start stands inside a wall');
  todo[0] = first; came[first] = first;
  // up no steeper than climb; down one may always go, over any brink: a car that falls off a cliff is outside all the same
  const go = (k, K) => { if (came[K] < 0 && !(shut && shut[K]) && h[K] - h[k] <= rise) { came[K] = k; far[K] = far[k] + 1; todo[count++] = K; } };
  for (let q = 0; q < count; q++) { const k = todo[q], i = k % n; if (i + 1 < n) go(k, k + 1); if (i) go(k, k - 1); if (k + n < n * n) go(k, k + n); if (k >= n) go(k, k - n); }
  const at = (k) => [X(k % n), X(Math.floor(k / n))]; let most = first, reach = 0; for (let q = 0; q < count; q++) { const d = dist(at(todo[q]), start); if (d > reach) { reach = d; most = todo[q]; } }
  const edge = new Set(); for (let e = 0; e < n; e++) for (const k of [e, (n - 1) * n + e, e * n, e * n + n - 1]) if (came[k] >= 0) edge.add(k);
  const doors = new Map(); for (const k of edge) { const p = at(k), key = p.map((v) => Math.round(v / 300)).join(), d = doors.get(key) || { cells: 0, k }; d.cells++; if (far[k] < far[d.k]) d.k = k; doors.set(key, d); }
  log('ground a car gets to (up to ' + climb + ' degrees upward, down any drop, cells of ' + m + ' m) from ' + xz(start) + ': ' + (count * m * m / 1e6).toFixed(2) + ' km2, share of the square ' + (count / n / n).toFixed(3) + '; furthest ' + Math.round(reach) + ' m, at ' + xz(at(most)));
  log('edge cells ' + edge.size + ' of ' + (4 * n - 4) + ': ' + (edge.size ? 'a car COULD leave the map' : 'a car could not leave the map'));
  if (edge.size) {
    log('where, by stretches of 300 m: ' + [...doors.values()].sort((a, b) => b.cells - a.cells).slice(0, 12).map((d) => xz(at(d.k)) + ' (' + d.cells + ')').join('  '));
    let k = [...edge].reduce((a, b) => (far[b] < far[a] ? b : a)); const way = [], each = Math.max(1, Math.round(200 / m)); for (let c = 0; ; c++) { if (c % each === 0 || came[k] === k) way.push(xz(at(k)) + ',' + Math.round(h[k])); if (came[k] === k) break; k = came[k]; }
    log('shortest way out, x,z,height: ' + way.reverse().join('  '));
  }
  const least = amount(inputs.least, null, 'least', 0), rock = least !== null && edge.size ? leastRock({ h, n, m, rise, came, first, X, free: [...world.roads.values()].map((l) => nearLine(l, least + m)), least }) : null;
  if (rock) {
    log('the least rock that shuts it, ' + least + ' m or more from every road: ' + rock.cells.length + ' places of ' + m + ' m in ' + rock.lots.length + ' stretches');
    for (const l of rock.lots) log('  ' + xz(l.a) + ' to ' + xz(l.b) + ': ' + l.cells.length + ' places, ' + Math.round(l.up / l.cells.length) + ' m to rise in the middle, ' + Math.round(l.most) + ' at most; ground ' + Math.round(l.lo) + ' to ' + Math.round(l.hi) + ' m');
    fs.writeFileSync(path.join(out, 'least.json'), JSON.stringify(rock.lots) + '\n');
  }
  // the picture: at most 1000 points a side, blue where a car gets, red where the least rock would stand
  const by = Math.max(1, Math.ceil(n / 1000)), s = grid((x, z) => h[Math.round((z - x0) / m) * n + Math.round((x - x0) / m)], [x0, x0 + Math.floor((n - 1) / by) * by * m, x0, x0 + Math.floor((n - 1) / by) * by * m], m * by); light(s);
  for (let j = 0; j < s.nz; j++) for (let i = 0; i < s.nx; i++) { const k = j * by * n + i * by, o = 3 * (j * s.nx + i); if (rock && rock.near(i * by, j * by, by + 1)) s.col.set([255, 30, 30], o); else if (shut && shut[k]) s.col.set([255, 225, 0], o); else if (came[k] >= 0) { s.col[o] *= 0.45; s.col[o + 1] *= 0.85; s.col[o + 2] = Math.min(255, s.col[o + 2] * 1.7); } }
  const mid = (x0 + end) / 2; save(path.join(out, 'flood.png'), shoot({ grids: [s], ribbons: laid(world, [...world.roads.values()], () => [30, 30, 34], { bias: 10000, min: 1 }), top: [mid, mid, (end - x0) / 2], W: 1100, H: 1100 }));
}

// ---- picture ----
const FIRST = [['red', [250, 40, 40]], ['orange', [255, 150, 0]], ['violet', [160, 50, 230]], ['blue', [30, 90, 255]], ['green', [0, 150, 60]], ['pink', [255, 90, 190]]];
const OVER = [['cyan', [0, 235, 255]], ['yellow', [255, 240, 0]], ['lime', [130, 255, 0]], ['white', [255, 255, 255]], ['rose', [255, 170, 210]]];
/** lines as ribbons on the land; one with no heights lies on the ground, and none is hidden in it when onTop */
function laid(world, lines, colour, { bias, min, wide = 0, onTop = false, lift = 0.6 }) {
  return lines.map((l, i) => ({ p: walk(l, 8).map(([x, z, y]) => { if (y !== null && !onTop) return [x, y, z]; const g = world.at(x, z); return [x, y === null ? g : Math.max(y, g), z]; }), w: l.w || wide || 8, c: colour(i), bias, min, lift }));
}
/** Places by name out of a .json { name: { x, z, r, c } } -> [{ name, x, z, r, c: [colour's name, colour] }]. r: a circle round it, in metres; c: a colour of the lines, else white */
function pointsOf(file, half) {
  const J = readJson(file, 'points'), all = J && typeof J === 'object' && !Array.isArray(J) ? Object.entries(J) : []; if (!all.length) throw refuse(file + ' holds no points: it is a .json { "name": { "x": metres, "z": metres, "r": metres, "c": a colour } }');
  return all.map(([name, q]) => { if (!q || !Number.isFinite(q.x) || !Number.isFinite(q.z) || Math.max(Math.abs(q.x), Math.abs(q.z)) > half) throw refuse('the point ' + JSON.stringify(name) + ' has no x and z in metres on the land'); if (q.r !== undefined && !(q.r > 0)) throw refuse('the point ' + JSON.stringify(name) + ' has a circle of ' + q.r + ' m');
    const c = [...FIRST, ...OVER].find(([n]) => n === (q.c || 'white')); if (!c) throw refuse('the point ' + JSON.stringify(name) + ' has a colour that is none of ' + [...FIRST, ...OVER].map(([n]) => n).join(', ')); return { name, x: q.x, z: q.z, r: q.r || 0, c }; });
}
function eyeOf(text, world) {
  const m = String(text).split(/\s+to\s+/); if (m.length !== 2) throw refuse('eye is x,y,z to x,y,z: where it stands, then what it looks at; y is the height in metres; got ' + JSON.stringify(text));
  const [eye, at] = m.map((v) => numbers(v, 3, 'eye is x,y,z to x,y,z, y the height in metres'));
  if (Math.hypot(eye[0] - at[0], eye[2] - at[2]) < 1) throw refuse('the eye looks straight down; leave eye out for a picture from above');
  const under = world.at(eye[0], eye[2]) - eye[1]; if (under > -1) throw refuse('the eye stands in the ground, which is ' + one(world.at(eye[0], eye[2])) + ' m high at ' + xz([eye[0], eye[2]]) + '; it needs more than that');
  return { eye, at };
}
/** Somebody's drawing as the ground of a picture from above: a png, north up, and the pixels of it whose place is known. -> { box, k, tint(grid) } */
function paperOf(file, half) {
  const J = readJson(file, 'drawn'); if (!J || typeof J.picture !== 'string') throw refuse('drawn names no picture: in this job it is a .json { "picture": a png with north up, "ties": [[across, down, x, z], ...] }');
  const at = path.resolve(path.dirname(file), J.picture); if (!fs.existsSync(at)) throw refuse('drawn names a picture that is not there: ' + at);
  const png = read(at), { k, place, off } = fitTies(J.ties), [X, Z] = place([0, 0]), box = [X - k * (png.W - 1), X, Z - k * (png.H - 1), Z].map((v) => Math.max(-half, Math.min(half, v))); if (!(box[1] > box[0] && box[3] > box[2])) throw refuse('by its ties the drawing lies off the land');
  const tint = (g) => { g.col = new Uint8Array(g.nx * g.nz * 3).fill(120); for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) { const u = (X - g.x0 - i * g.step) / k, v = (Z - g.z0 - j * g.step) / k; if (u >= 0 && v >= 0 && u < png.W && v < png.H) g.col.set(png.at(u, v), 3 * (j * g.nx + i)); } return g; };
  return { at, box, k, off, tint };
}
function picture({ inputs, world, out, log }) {
  const cam = inputs.eye ? eyeOf(inputs.eye, world) : null; if (cam && inputs.drawn) throw refuse('a drawing is seen from above: leave eye out'); if (inputs.lens && !cam) throw refuse('lens goes with eye; from above, box says how much is seen');
  let [W, H] = inputs.size ? String(inputs.size).split('x').map(Number) : cam ? [1800, 1100] : [1700, 1700]; if (!(W >= 100 && W <= 3000 && H >= 100 && H <= 3000)) throw refuse('size is <across>x<down> in pixels, each 100 to 3000, got ' + JSON.stringify(inputs.size));
  W = Math.round(W); H = Math.round(H);
  const F = world.half, paper = inputs.drawn ? paperOf(inputs.drawn, F) : null, box = inputs.box ? boxOf(inputs.box, F) : paper ? paper.box : cam ? [Math.max(-F, Math.min(F - 200, cam.at[0] - 1500)), Math.min(F, Math.max(200 - F, cam.at[0] + 1500)), Math.max(-F, Math.min(F - 200, cam.at[2] - 1500)), Math.min(F, Math.max(200 - F, cam.at[2] + 1500))] : [-F, F, -F, F];
  const [x0, x1, z0, z1] = box, dx = x1 - x0, dz = z1 - z0, step = amount(inputs.step, Math.max(1, Math.ceil(Math.sqrt(dx * dz / (paper ? 2e6 : 4e5)) * 2) / 2), 'step', 0.1); if (dx / step * (dz / step) > MOST) throw refuse('step ' + step + ' m is too fine for that box: give a larger step or a smaller box');
  if (step > Math.min(dx, dz) / 2) throw refuse('step ' + step + ' m is too coarse for that box');
  const grids = [paper ? paper.tint(grid(() => 0, box, step)) : light(grid(world.at, box, step))];
  if (cam) { const far = Math.max(2 * F / 512, step), lap = 2 * far, g = light(grid(world.at, [-F, F, -F, F], far)); g.skip = (x, z) => x > x0 + lap && x < x1 - lap && z > z0 + lap && z < z1 - lap; grids.push(g); }   // the rest of the land, coarser, so there is a horizon
  const first = inputs.line ? chosen(world, inputs.line) : [...world.lines.values()], over = inputs.over ? [...readLines(inputs.over, 'over').values()].map(world.smoothed) : [], top = !cam;
  const [ONE, TWO] = paper ? [OVER, FIRST] : [FIRST, OVER];   // a hand draws in red: on a drawing the lines are pale, with a dark edge
  const colour = (list) => (i) => list[i % list.length][1], ribbons = [
    ...(paper ? laid(world, first, () => [15, 15, 15], { bias: 15000, min: 5.5, wide: 10, onTop: true }).map((r) => ({ ...r, w: r.w + 6 })) : []),
    ...laid(world, [...world.roads.values()].filter((r) => !first.includes(r)), () => [45, 45, 50], { bias: top ? 10000 : 6, min: top ? 2.2 : 1.4 }),
    ...laid(world, first, colour(ONE), { bias: top ? 20000 : 12, min: 3, wide: 10, onTop: true, lift: 2 }), ...laid(world, over, colour(TWO), { bias: top ? 30000 : 16, min: 1.8, wide: 4, onTop: true, lift: 3 })];
  const marks = amount(inputs.marks, 500, 'marks', 0), labels = []; if (marks > 0 && marks < 10) throw refuse('marks is 0 for none, or 10 metres and up');
  if (marks) first.forEach((l, i) => { for (let s = 0; s <= l.s[l.s.length - 1]; s += marks) { const [x, z, y] = pointAt(l, s); labels.push({ at: [x, Math.max(y ?? -1e9, world.at(x, z)) + 4, z], c: colour(ONE)(i), text: String(s) }); } });
  const points = inputs.points ? pointsOf(inputs.points, F) : []; for (const q of points) { labels.push({ at: [q.x, world.at(q.x, q.z) + 4, q.z], c: q.c[1], text: q.name });
    if (q.r) ribbons.push(...laid(world, [lineOf(q.name, Array.from({ length: 49 }, (_, i) => [q.x + q.r * Math.cos(i / 24 * Math.PI), q.z + q.r * Math.sin(i / 24 * Math.PI)]), { w: 1 })], () => q.c[1], { bias: top ? 25000 : 12, min: 2, onTop: true, lift: 2 })); }
  const k = Math.max(dx / W, dz / H); if (top) { W = Math.max(1, Math.round(dx / k)); H = Math.max(1, Math.round(dz / k)); }
  save(path.join(out, 'picture.png'), shoot({ grids, ribbons, labels, ...(cam ? { ...cam, lens: amount(inputs.lens, 30, 'lens', 5, 400) } : { top: [(x0 + x1) / 2, (z0 + z1) / 2, dx / 2] }), W, H }));
  log('picture.png, ' + W + ' x ' + H + (top ? ', from above, north up, west left, ' + k.toFixed(2) + ' m a pixel, x ' + Math.round(x1) + ' (left) to ' + Math.round(x0) + ', z ' + Math.round(z1) + ' (top) to ' + Math.round(z0) : ', from ' + inputs.eye) + '; built roads are dark' + (paper ? '; under it ' + paper.at + ', ' + paper.k.toFixed(2) + ' m a pixel of its own, its ties off by ' + paper.off.map(one).join(', ') + ' m' : ''));
  first.forEach((l, i) => log('  ' + ONE[i % ONE.length][0] + ': ' + l.name + ', ' + Math.round(l.s[l.s.length - 1]) + ' m' + (marks ? ', a mark every ' + marks + ' m' : ''))); over.forEach((l, i) => log('  over it, ' + TWO[i % TWO.length][0] + ': ' + l.name + ', ' + Math.round(l.s[l.s.length - 1]) + ' m'));
  points.forEach((q) => log('  ' + q.name + ': ' + q.c[0] + ', x ' + Math.round(q.x) + ', z ' + Math.round(q.z) + (q.r ? ', a circle of ' + one(q.r) + ' m' : '')));
}

// ---- sight ----
/** Is b seen from a? Both [x, y, z]. -> 0 when nothing stands between, else how many metres from a the ground comes first over the line of sight. sight tells the one that gets furthest: what would have to go */
function hiddenAt(at, a, b) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  for (let d = 1; d < l - 3; d += Math.min(6, 1 + d / 40)) { const t = d / l; if (at(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t) > a[1] + (b[1] - a[1]) * t) return d; }
  return 0;
}
function sight({ inputs, world, out, log }) {
  if (!inputs.line || !inputs.sees) throw refuse('sight needs line, where the eye goes, and sees, the line it looks for');
  const m = (v) => String(Math.round(v)), every = amount(inputs.every, 20, 'every', 1), up = amount(inputs.up, 1.2, 'up', 0.1), aside = amount(inputs.aside, 0, 'aside', -50, 50), within = amount(inputs.within, 1000, 'within', 10), csv = ['line,along,x,z,eye,near,seen,hidden_by_ground_at,that_ground'];
  const goal = chosen(world, inputs.sees).flatMap((l) => { const L = l.s[l.s.length - 1], n = Math.max(1, Math.ceil(L / 20)); return Array.from({ length: n + 1 }, (_, i) => { const [x, z, y] = pointAt(l, L * i / n); return [x, y ?? world.at(x, z) + 0.2, z]; }); });
  for (const line of chosen(world, inputs.line)) {
    const L = line.s[line.s.length - 1], n = Math.max(1, Math.round(L / every)); let some = 0; const rows = [];
    for (let i = 0; i <= n; i++) {
      const s = L * i / n, [mx, mz, y] = pointAt(line, s), a = pointAt(line, Math.max(0, s - 3)), b = pointAt(line, Math.min(L, s + 3)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = mx - (b[1] - a[1]) / l * aside, z = mz + (b[0] - a[0]) / l * aside, eye = [x, Math.max(y ?? -1e9, world.at(x, z)) + up, z], near = goal.map((g) => [Math.hypot(g[0] - x, g[2] - z), g]).filter((g) => g[0] <= within).sort((a, b) => a[0] - b[0]);
      const by = near.map((g) => hiddenAt(world.at, eye, g[1])), seen = by.filter((d) => d === 0).length, far = by.reduce((m, d, q) => (d > by[m] ? q : m), 0), first = seen || !near.length ? null : [by[far], near[far][1]], t = first ? first[0] / near[far][0] : 0, over = first ? world.at(x + (first[1][0] - x) * t, z + (first[1][2] - z) * t) : null;
      if (seen) some++; rows.push([s, seen, near.length, first && first[0], over]); csv.push([JSON.stringify(line.name).replace(/\\"/g, '""'), s.toFixed(1), x.toFixed(1), z.toFixed(1), eye[1].toFixed(2), near.length, seen, first ? first[0].toFixed(1) : '', first ? over.toFixed(1) : ''].join(','));
    }
    log('\n' + line.name + ': ' + inputs.sees + ' is seen from ' + some + ' of ' + rows.length + ' places, an eye ' + up + ' m over the road' + (aside ? ' and ' + Math.abs(aside) + ' m to the ' + (aside > 0 ? 'right' : 'left') + ' of its middle' : '') + ', no further off than ' + within + ' m');
    log([['along', 7], ['seen', 7], ['of', 5], ['hidden at', 11], ['ground', 8]].map(([t, w]) => pad(t, w)).join(''));
    for (const [s, seen, of, d, h] of rows.slice(0, 120)) log(pad(m(s), 7) + pad(seen, 7) + pad(of, 5) + pad(d === null ? '' : m(d) + ' m', 11) + pad(h === null ? '' : one(h), 8));
  }
  fs.writeFileSync(path.join(out, 'sight.csv'), csv.join('\n') + '\n');
}

// ---- settle ----
/** A line with heights, moved sideways to where the ground stands at them: the least cut and fill along its whole length for the least swerving. One place every `every` metres, each at most
 * `side` metres off; the ends of the part stay. Fill counts half as much again as cut, for on a wall it hangs. (The cheapest way through the offsets, place by place.) */
function settle({ inputs, world, out, log }) {
  const every = amount(inputs.every, 45, 'every', 5), side = amount(inputs.side, 30, 'side', 2, 200), got = {};
  for (const line of chosen(world, inputs.line)) {
    if (!line.y) throw refuse('settle needs a line with heights; ' + JSON.stringify(line.name) + ' has none');
    const L = line.s[line.s.length - 1], [from, to] = inputs.part ? numbers(inputs.part, 2, 'part is from,to in metres along') : [0, L]; if (!(from >= 0 && from < to && to <= L + 1)) throw refuse('part ' + inputs.part + ' is not on the line, which is ' + Math.round(L) + ' m long');
    const n = Math.max(2, Math.round((Math.min(to, L) - from) / every)), step = 3, k = Math.floor(side / step), offs = Array.from({ length: 2 * k + 1 }, (_, i) => (i - k) * step);
    const at = Array.from({ length: n + 1 }, (_, i) => { const s = from + (Math.min(to, L) - from) * i / n, [x, z, y] = pointAt(line, s), a = pointAt(line, Math.max(0, s - 6)), b = pointAt(line, Math.min(L, s + 6)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const off = (o) => { let c = 0; for (const u of [-12, 0, 12]) for (const v of [-4, 4]) c += world.at(x + t[1] * (o + v) + t[0] * u, z - t[0] * (o + v) + t[1] * u) / 6; return c - y; }; return { s, x, z, y, t, cut: offs.map(off) }; });
    const toll = (c) => (c > 0 ? c : -1.5 * c), best = [offs.map((o) => (o === 0 ? 0 : 1e9))], back = [];
    for (let i = 1; i <= n; i++) { const row = [], from_ = []; offs.forEach((o, j) => { let m = 1e12, w = 0; offs.forEach((p, q) => { const c = best[i - 1][q] + 60 * ((o - p) / every) ** 2 * 10; if (c < m) { m = c; w = q; } }); row.push(i === n && o !== 0 ? 1e9 : m + toll(at[i].cut[j]) + 0.15 * Math.abs(o)); from_.push(w); }); best.push(row); back.push(from_); }
    let j = k; const pick = [j]; for (let i = n - 1; i >= 0; i--) { j = back[i][j]; pick.unshift(j); }
    const mean = (f) => at.reduce((s, a, i) => s + f(a, i), 0) / at.length, was = mean((a) => Math.abs(a.cut[k])), now = mean((a, i) => Math.abs(a.cut[pick[i]]));
    log('\n' + line.name + ', ' + Math.round(from) + ' to ' + Math.round(Math.min(to, L)) + ' m: off the ground by ' + one(was) + ' m in the middle, ' + one(now) + ' m when it is moved');
    log([['along', 7], ['height', 8], ['off now', 9], ['moved', 7], ['off then', 9]].map(([t, w]) => pad(t, w)).join(''));
    got[line.name] = at.map((a, i) => { const o = offs[pick[i]]; log(pad(Math.round(a.s), 7) + pad(one(a.y), 8) + pad(one(a.cut[k]), 9) + pad(o, 7) + pad(one(a.cut[pick[i]]), 9)); return [Math.round(a.x + a.t[1] * o), Math.round(a.z - a.t[0] * o), +a.y.toFixed(1)]; });
    log('the places: ' + got[line.name].map((q) => '[' + q[0] + ', ' + q[1] + ']').join(', '));
  }
  fs.writeFileSync(path.join(out, 'settled.json'), JSON.stringify(got) + '\n'); log('settled.json is a file the setting lines takes; moved: metres to the right as the line runs. Its length has changed, so lay the heights along it anew');
}

// ---- fit ----
/** A picture that is north up, west left: x = X - k * across, z = Z - k * down. The ties are pixels whose place is known; k, X and Z come out by least squares. */
function fitTies(ties) {
  if (!Array.isArray(ties) || ties.length < 2) throw refuse('fit needs at least two ties, each [pixels across, pixels down, x, z]');
  if (!ties.every((t) => Array.isArray(t) && t.length === 4 && t.every(Number.isFinite))) throw refuse('a tie is [pixels across, pixels down, x, z], four numbers');
  const mean = (i) => ties.reduce((s, t) => s + t[i], 0) / ties.length, [a, b, x, z] = [0, 1, 2, 3].map(mean); let up = 0, down = 0;
  for (const t of ties) { up -= (t[0] - a) * (t[2] - x) + (t[1] - b) * (t[3] - z); down += (t[0] - a) ** 2 + (t[1] - b) ** 2; }
  const k = up / down; if (!(down > 100)) throw refuse('the ties are all at one spot of the picture; take them far apart');
  if (!(k > 0)) throw refuse('the ties do not fit a picture with north up and west left: is a sign or an order wrong?');
  const place = ([p, q]) => [x - k * (p - a), z - k * (q - b)], off = ties.map((t) => dist(place(t), [t[2], t[3]])), span = Math.sqrt(down / ties.length) * k;
  if (Math.max(...off) > span * 0.1) throw refuse('the ties do not agree: the worst, number ' + (off.indexOf(Math.max(...off)) + 1) + ', is ' + Math.round(Math.max(...off)) + ' m off');
  return { k, place, off };
}
function fit({ inputs, world, out, log }) {
  if (!inputs.drawn) throw refuse('fit needs drawn: a .json file { "ties": [[across, down, x, z], ...], "lines": { name: [[across, down], ...] } }');
  const J = readJson(inputs.drawn, 'drawn'), { k, place, off } = fitTies(J && J.ties), lines = Object.entries(J.lines || {}); if (!lines.length) throw refuse('drawn holds no lines');
  log(k.toFixed(3) + ' m a pixel; the ties are off by ' + off.map((v) => one(v)).join(', ') + ' m');
  const got = Object.fromEntries(lines.map(([n, p]) => {
    lineOf(n, p); const q = p.map((v) => place(v).map((c) => Math.round(c * 10) / 10)), l = lineOf(n, q), gone = q.filter((v) => v.some((c) => Math.abs(c) > world.half)).length;
    log('  ' + n + ': ' + q.length + ' points, ' + Math.round(l.s[l.s.length - 1]) + ' m, from ' + xz(q[0]) + ' to ' + xz(q[q.length - 1]) + '; ground ' + q.map((v) => Math.round(world.at(...v))).slice(0, 30).join(' ') + (gone ? '; ' + gone + ' POINTS LIE OFF THE LAND' : '')); return [n, q];
  }));
  fs.writeFileSync(path.join(out, 'lines.json'), JSON.stringify(got) + '\n'); log('lines.json is the file the setting lines takes');
}

// ---- lay ----
/** Heights for a line over the land: a low bank over the ground, no steeper than most; what stands more than rise over the floor round about is a nose, and cut through. -> [[s, y, over so many m], ...] for layRoad */
function bankOver(world, line, [y0, y1], { every, bank, most, rise }) {
  const L = line.s[line.s.length - 1], d = 5, m = Math.max(1, Math.round(L / d)), ground = Array.from({ length: m + 1 }, (_, i) => { const [x, z] = pointAt(line, L * i / m); return world.at(x, z); }), step = L / m, wide = Math.round(120 / step);
  const floor = ground.map((g, i) => { const near = ground.slice(Math.max(0, i - wide), i + wide + 1).sort((a, b) => a - b); return Math.min(g, near[Math.floor(near.length * 0.35)] + rise); }), n = Math.max(1, Math.round(L / every)), half = Math.max(1, Math.round(every / 2 / step));
  const y = Array.from({ length: n + 1 }, (_, k) => { const i = Math.round(k * m / n), part = floor.slice(Math.max(0, i - half), i + half + 1); return part.reduce((s, v) => s + v, 0) / part.length + bank; }); y[0] = y0 ?? ground[0]; y[n] = y1 ?? ground[m];
  const g = 0.94 * most * L / n;   // a little under the most, for a change of grade is rounded
  if (Math.abs(y[n] - y[0]) > g * n) throw refuse(line.name + ' has ' + one(Math.abs(y[n] - y[0])) + ' m to climb over ' + Math.round(L) + ' m, which is steeper than ' + 100 * most + ' %: give it a longer way');
  for (let k = 1; k < n; k++) y[k] = Math.max(y[0] - g * k, y[n] - g * (n - k), Math.min(y[0] + g * k, y[n] + g * (n - k), y[k]));
  for (let q = 0; q < 200; q++) { for (let k = 1; k < n; k++) y[k] = Math.min(y[k], y[k - 1] + g, y[k + 1] + g); for (let k = 1; k < n; k++) y[k] = Math.max(y[k], y[0] - g * k, y[n] - g * (n - k)); }
  return y.map((v, k) => (k === n ? ['end', v] : [Math.round(L * k / n), v, Math.min(60, Math.round(every))])).map(([s, v, l]) => (l ? [s, +v.toFixed(2), l] : [s, +v.toFixed(2)]));
}
async function lay({ inputs, world, out, log }) {
  if (!inputs.plans) throw refuse('lay needs plans: a .json file { name: { corners: [[x, z], [x, z, radius], ..., [x, z]] }, ... }');
  const J = readJson(inputs.plans, 'plans'), names = J && typeof J === 'object' && !Array.isArray(J) ? Object.keys(J) : []; if (!names.length) throw refuse('plans holds no roads');
  const set = { every: amount(inputs.every, 70, 'every', 10), bank: amount(inputs.bank, 0.6, 'bank', -20, 60), most: amount(inputs.grade, 8, 'grade', 0.5, 40) / 100, rise: 3 }, layRoad = await world.surveyor(), roads = {}, laid = {};
  for (const name of names) {
    const q = J[name], ends = [q.from ?? null, q.to ?? null]; if (!q || !Array.isArray(q.corners) || q.corners.length < 2) throw refuse(name + ' needs corners, two or more');
    // an end may stand on another road, built or laid before it here: ["its name", x, z], the place on it nearest to x,z, at its height
    const corners = q.corners.map((c, i) => { if (typeof c[0] !== 'string') return c; const last = i === q.corners.length - 1; if (i && !last) throw refuse(name + ': only an end stands on another road'); const host = world.find(c[0]), at = nearLine(host, 200)(c[1], c[2]); if (!at) throw refuse(name + ': ' + c[0] + ' is over 200 m from ' + c[1] + ',' + c[2]); const [x, z, y] = pointAt(host, at.s); ends[last ? 1 : 0] ??= y ?? world.at(x, z) + 0.15; return [+x.toFixed(2), +z.toFixed(2)]; });
    const shape = (heights) => { try { return layRoad({ corners, heights }); } catch (e) { throw refuse(name + ': ' + e.message); } };
    const heights = q.heights || bankOver(world, lineOf(name, shape([[0, 0], ['end', 0]]).p), ends, { ...set, ...(q.rise === undefined ? {} : { rise: q.rise }), ...(q.bank === undefined ? {} : { bank: q.bank }) }), r = shape(heights), line = lineOf(name, r.p, { y: Array.from(r.y), w: q.w || 8 });
    world.lines.set(name, line); roads[name] = { p: r.p, y: Array.from(r.y), w: line.w }; laid[name] = { corners, heights };
    const f = profileOf(world, line, { every: 1000, side: 60, above: null }), at = (v) => ' at ' + Math.round(v.s) + ' m (' + xz([v.x, v.z]) + ')';
    log('\n' + name + ': ' + Math.round(f.L) + ' m, from ' + xz(line.p[0]) + ' at ' + one(line.y[0]) + ' m to ' + xz(line.p[line.p.length - 1]) + ' at ' + one(line.y[line.y.length - 1]) + ' m; steepest ' + one(f.steep.g) + ' % at ' + Math.round(f.steep.s) + ' m; tightest bend ' + (f.bend ? one(f.bend.r) + ' m at ' + Math.round(f.bend.s) + ' m' : 'none'));
    log('  deepest cut ' + one(Math.max(0, f.cut.ground - f.cut.road)) + ' m' + at(f.cut) + '; highest fill ' + one(Math.max(0, f.fill.road - f.fill.ground)) + ' m' + at(f.fill)); log('  heights ' + JSON.stringify(heights));
  }
  fs.writeFileSync(path.join(out, 'lines.json'), JSON.stringify(roads) + '\n'); fs.writeFileSync(path.join(out, 'laid.json'), JSON.stringify(laid, null, 1) + '\n'); log('\nlines.json is the file the setting lines takes, with heights; laid.json has the corners and heights as layRoad takes them');
}

// ---- route ----
/** A drawn line made drivable (route.js): written as a line with heights, and its profile told. */
function layDrawn({ inputs, world, out, log }) {
  const lines = split(inputs.line).length || world.lines.size === 1 ? chosen(world, inputs.line) : []; if (lines.length !== 1) throw refuse('route lays one line at a time: name it with line'); const line = lines[0];
  const through = split(inputs.through).map((t) => { const v = t.split(',').map(Number); if (v.length < 2 || v.length > 3 || !v.every(Number.isFinite)) throw refuse('through is x,z or x,z,height with ; between, got ' + JSON.stringify(t)); return v; });
  for (const h of through) { const d = nearLine(line, 400)(h[0], h[1]); if (!d) throw refuse('the place ' + xz(h) + ' lies more than 400 m off the line'); }
  const steps = split(inputs.wide || '60').map((t) => t.split(':').map(Number)); if (!steps.every((v) => (v.length === 1 && steps.length === 1 || v.length === 2) && v.every((n) => Number.isFinite(n) && n >= 0) && v[v.length - 1] <= 400)) throw refuse('wide is one number of metres to each side, 400 at the most, or metres along:metres to each side with ; between, got ' + JSON.stringify(inputs.wide));
  const by = (list) => (s) => { let w = list[0][list[0].length - 1]; for (const v of list) if (v.length === 2 && v[0] <= s) w = v[1]; return w; }, wide = by(steps), steepest = split(inputs.grade || '8.5').map((t) => t.split(':').map(Number)), clear = split(inputs.clear).map((n) => nearLine(world.find(n), 160));
  if (!steepest.every((v) => (v.length === 1 && steepest.length === 1 || v.length === 2) && v[v.length - 1] >= 1 && v[v.length - 1] <= 20 && v.every(Number.isFinite))) throw refuse('grade is one number of percent, 1 to 20, or metres along:percent with ; between, got ' + JSON.stringify(inputs.grade));
  const got = route({ at: world.at, line, through, wide, grade: ((g) => (s) => g(s) / 100)(by(steepest)), bend: amount(inputs.bend, 60, 'bend', 10, 1000), loose: amount(inputs.loose, 40, 'loose', 5, 300), keep: amount(inputs.keep, 60, 'keep', 5), clear });
  const laidOut = lineOf(line.name, got.p); fs.writeFileSync(path.join(out, 'route.json'), JSON.stringify({ [line.name]: got.p }) + '\n');
  const each = Math.max(1, Math.round(40 / dist(got.p[0], got.p[1]))), via = got.p.filter((_, i) => i % each === 0 && got.p.length - 1 - i >= each / 2 || i === got.p.length - 1); fs.writeFileSync(path.join(out, 'via.txt'), via.map((v) => '[' + v[0].toFixed(0) + ', ' + v[1].toFixed(0) + ', ' + v[2].toFixed(1) + ']').join(', ') + '\n');
  profile({ inputs: { every: inputs.every, side: inputs.side, above: '' , line: line.name }, world: { ...world, lines: new Map([[line.name, laidOut]]), find: () => laidOut }, out, log });
  const m = got.drawn.reduce((a, d, i) => (d > got.drawn[a] ? i : a), 0), y = got.p.map((q) => q[2] - world.at(q[0], q[1])), part = (f) => Math.round(100 * y.filter(f).length / y.length) + ' %';
  log('off the drawn line: ' + Math.round(got.drawn.reduce((a, b) => a + b, 0) / got.drawn.length) + ' m in the middle, ' + Math.round(got.drawn[m]) + ' at most, at ' + xz(got.p[m]) + '; within 15 m of the ground on ' + part((v) => Math.abs(v) <= 15) + ' of it, over 40 m of cut on ' + part((v) => v < -40) + ', over 40 m of rock to put under it on ' + part((v) => v > 40));
  log('route.json is the file the setting lines takes; via.txt has a place every 40 m, [x, z, height]');
}

const JOBS = { heights, profile, flood, picture, sight, settle, fit, lay, route: layDrawn };
/** Not beside somebody's timing. With no hold file nothing more is asked; with one, heavy-run says whether it binds (one whose holder is gone does not).
 * A run inside a slot that is held right now goes on: whoever wants the machine to himself waits for every slot to come free before he begins. */
function giveWay() {
  const dir = dataDir(), mine = process.env.CONSONANCE_HEAVY_RUN_TOKEN; if (dir && !fs.existsSync(path.join(dir, heavy.HOLD_NAME))) return;
  if (dir && mine && ['heavy-run.lock', 'heavy-run.2.lock'].some((f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).token === mine; } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return false; throw e; } })) return;
  const { hold } = heavy.status(), h = hold.holder || {};
  if (hold.state === 'stands') throw refuse('somebody has the machine to himself (' + (h.cmd || 'an exclusive hold') + (h.started ? ', since ' + h.started : '') + '), so nothing was started; run it again when that is over');
}
async function run({ inputs, out, log }) {
  giveWay();
  const mine = OWN[inputs.job], extra = Object.keys(inputs).filter((k) => inputs[k] !== '' && !['job', 'checkout', 'land', 'ground', 'rock', ...mine].includes(k));
  if (extra.length) throw refuse(extra.join(' and ') + (extra.length > 1 ? ' do' : ' does') + ' nothing in ' + inputs.job + '; it takes ' + mine.join(', ') + ', and land, ground and rock');
  const world = await openLand(inputs); await JOBS[inputs.job]({ inputs, world, out, log }); return 0;
}
module.exports = { run, leftIn: () => [], fitTies, tightest };
