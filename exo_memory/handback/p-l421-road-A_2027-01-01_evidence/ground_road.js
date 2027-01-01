// the road maker, with the ground taken from a road file that is there already (GROUND: folder|id) where the track's own meshes are not on this machine.
// The surface between two places is a smooth curve through the file's points (Catmull and Rom's), 1 m apart; its last metre to each edge goes on as the road lay before it
'use strict';
const path = require('path'), maker = require('C:/consonance-scratch/l-one/driver/one/road.js'), room = require('C:/consonance-scratch/l-one/driver/race/room.js');
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function ground(dir, id) {
  const r = maker.load(dir, id), m = r.places.length, nd = r.nd, C = r.cells.length / m / nd, HIGH = 7, CELL = 8, road = [], cells = new Map();
  const line = r.places.map((p, k) => { const w = (p.left - p.right) / (nd - 1), h = Array.from({ length: nd }, (_, j) => r.cells[(k * nd + j) * C + HIGH]), q = Math.max(1, Math.ceil(1 / w - 1e-9)); for (let j = q - 1; j >= 0; j--) { h[j] = 2 * h[j + 1] - h[j + 2]; h[nd - 1 - j] = 2 * h[nd - 2 - j] - h[nd - 3 - j]; }
    return h.map((x, j) => add(add([p.x, p.y, p.z], [p.lx, p.ly, p.lz], p.right + j * w), [p.ux, p.uy, p.uz], x)); });
  const put = (P, up) => { if (dot(cross(sub(P[1], P[0]), sub(P[2], P[0])), up) < 0) P = [P[0], P[2], P[1]]; const i = road.push(P) - 1, lo = [0, 1, 2].map((q) => Math.floor(Math.min(P[0][q], P[1][q], P[2][q]) / CELL)), hi = [0, 1, 2].map((q) => Math.floor(Math.max(P[0][q], P[1][q], P[2][q]) / CELL));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = `${x},${y},${z}`; let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(i); } };
  const strip = (A, B, up) => { for (let j = 0; j + 1 < nd; j++) { put([A[j], B[j], B[j + 1]], up); put([A[j], B[j + 1], A[j + 1]], up); } }, air = (k) => r.places[((k % m) + m) % m].kind === 2;
  for (let k = 0; k < m; k++) { const p = r.places[k], up = [p.ux, p.uy, p.uz], t = [p.tx, p.ty, p.tz]; if (p.kind === 2) continue; const a = line[k];
    if (air(k + 1)) { strip(a, a.map((x) => add(x, t, r.every)), up); continue; } if (air(k - 1)) strip(a.map((x) => add(x, t, -r.every)), a, up);
    const b = line[(k + 1) % m], o = air(k - 1) ? a.map((x, j) => sub(add(x, x), b[j])) : line[(k - 1 + m) % m], e = air(k + 2) ? b.map((x, j) => sub(add(x, x), a[j])) : line[(k + 2) % m];
    let last = a; for (let s = 1; s <= r.every; s++) { const u = s / r.every, now = b.map((_, j) => [0, 1, 2].map((i) => 0.5 * (2 * a[j][i] + (b[j][i] - o[j][i]) * u + (2 * o[j][i] - 5 * a[j][i] + 4 * b[j][i] - e[j][i]) * u * u + (3 * a[j][i] - o[j][i] - 3 * b[j][i] + e[j][i]) * u ** 3))); strip(last, now, up); last = now; } }
  return { road, wall: [], cells, CELL };
}
const [gd, gi] = (process.env.GROUND || '').split('|'); if (!gi) throw new Error('GROUND=<folder>|<id> is wanted');
module.exports = { ...maker, ground, make: ({ profile, up, id }) => maker.build({ R: room.readLine(profile, up), M: ground(gd, gi), id }) };
