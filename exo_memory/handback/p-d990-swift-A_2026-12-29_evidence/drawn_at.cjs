'use strict';
/* drawn_at.cjs: what a written map draws at each stop of a visit, pass by pass, and what that explains of the times that were measured there.
 *   node drawn_at.cjs <track folder, its models whole> <out.json>
 * Only the heads of the meshes are read. The game's own rule for the distances: a written distance times 31 from the free camera (today's map), times 1.5 where the map has a script for it.
 * view: in the distance and inside the picture. round: in the distance, wherever it lies. near200, near1500: of round, what throws a shade and reaches into the first three rings or the fourth. */
const fs = require('fs'), path = require('path');
const [folder, out] = process.argv.slice(2); if (!folder || !out) throw new Error('drawn_at.cjs <track folder> <out.json>');
function heads(file) {
  const fd = fs.openSync(file, 'r'), size = fs.fstatSync(fd).size, held = Buffer.alloc(1 << 16); let o = 0, from = 0, to = 0; const list = [];
  const take = (n) => { if (o < from || o + n > to) { from = o; to = o + fs.readSync(fd, held, 0, Math.min(held.length, size - o), o); if (o + n > to) throw new Error(file + ' ends too soon'); } o += n; return o - n - from; };
  const i32 = () => held.readInt32LE(take(4)), f32 = () => held.readFloatLE(take(4)), str = () => { const n = i32(), at = take(n); return held.toString('utf8', at, at + n); };
  take(6); if (i32() > 5) i32(); for (let k = i32(); k > 0; k--) { i32(); str(); const n = i32(); o += n; }
  const mats = []; for (let k = i32(); k > 0; k--) { const name = str(), shader = str(); mats.push({ name, shader }); o += 6; for (let p = i32(); p > 0; p--) { str(); o += 40; } for (let s = i32(); s > 0; s--) { str(); i32(); str(); } }
  const node = () => { const cls = i32(), name = str(), kids = i32(); o += 1; if (cls === 1) o += 64; else { const f = take(3), shade = held[f] === 1, shown = held[f + 1] === 1, clear = held[f + 2] === 1, points = i32(); o += points * 44; const corners = i32(); o += corners * 2; const mat = mats[i32()]; i32(); const lo = f32(), hi = f32(), ball = [f32(), f32(), f32()], r = f32(), drawn = held[take(1)] === 1; if (drawn && shown) list.push({ file: path.basename(file), name, mat: mat.name, shader: mat.shader, shade, clear, points, tris: corners / 3, lo, hi: hi || Infinity, ball, r }); } for (let k = 0; k < kids; k++) node(); };
  node(); fs.closeSync(fd); if (o !== size) throw new Error(`${file}: ${size - o} bytes left over`); return list;
}
const all = fs.readFileSync(path.join(folder, 'models.ini'), 'utf8').split(/\r?\n/).map((l) => /^FILE\s*=\s*(.+?)\s*$/.exec(l)).filter(Boolean).flatMap((m) => heads(path.join(folder, m[1])));
console.log(`${all.length} drawn meshes, ${(all.reduce((s, m) => s + m.tris, 0) / 1e6).toFixed(1)} million triangles`);
const eyes = { hub: [[60, 14, 120], [0, 8, 0], 60], nuclear: [[3300, 60, 1200], [3481, 27, 1417], 60], 'canyon-a': [[-2760, 237, 4248], [-2641, 307, 4127], 60], 'canyon-long': [[-2760, 237, 4248], [-2641, 307, 4127], 25], 'far-off': [[-2760, 1000, 4248], [-3480, 315, 2520], 60], 'high-hub': [[60, 600, 500], [0, 8, 0], 60] };
// [way, stop, stretch, ms of a frame, ms of the card or null], as measured: _evidence/visits.txt of the piece before, and the look at the roads
const seen = [['today', 'hub', 31, 4.6, 4.53], ['today', 'nuclear', 31, 2.9, 2.88], ['today', 'canyon-a', 31, 3.9, 3.87], ['today', 'canyon-long', 62, 1.9, 1.88], ['today', 'far-off', 31, 3.8, 3.79],
  ['patch', 'hub', 1.5, 3.3, null], ['patch', 'nuclear', 1.5, 2.2, null], ['patch', 'canyon-a', 1.5, 2.0, null], ['patch', 'canyon-long', 1.5, 1.8, null], ['patch', 'far-off', 1.5, 2.1, null],
  ['ours', 'hub', 1.5, 3.7, 3.63], ['ours', 'nuclear', 1.5, 2.7, 2.63], ['ours', 'canyon-a', 1.5, 4.1, 4.06], ['ours', 'canyon-long', 2.5, 2.2, 2.20], ['ours', 'far-off', 1.5, 3.4, 3.35], ['ours', 'hub', 1, 3.6, 3.57], ['ours', 'hub', 2.5, 4.1, 4.01], ['ours', 'far-off', 1, 2.6, 2.60], ['ours', 'far-off', 2.5, 4.8, 4.68],
  ['ours2', 'hub', 1.5, 4.0, 3.93], ['ours2', 'canyon-a', 1.5, 4.2, 4.09], ['ours2', 'far-off', 1.5, 3.3, 3.29], ['ours2', 'high-hub', 1.5, 3.3, 3.31]];
function drawnAt(eye, look, fov, k) {
  const f = look.map((v, i) => v - eye[i]), l = Math.hypot(...f); for (let i = 0; i < 3; i++) f[i] /= l; const s = [-f[2], 0, f[0]], sl = Math.hypot(...s); for (let i = 0; i < 3; i++) s[i] /= sl;
  const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]], tv = Math.tan(fov * Math.PI / 360), th = tv * 16 / 9, nv = Math.hypot(1, tv), nh = Math.hypot(1, th), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = () => ({ draws: 0, tris: 0, points: 0 }), sum = { view: z(), round: z(), near200: z(), near1500: z() }, by = new Map(), add = (q, m) => { q.draws++; q.tris += m.tris; q.points += m.points; };
  for (const m of all) { const v = m.ball.map((c, i) => c - eye[i]), d = Math.hypot(...v); if (d < m.lo * k || d >= m.hi * k) continue; add(sum.round, m); if (m.shade && d - m.r < 200) add(sum.near200, m); if (m.shade && d - m.r < 1500) add(sum.near1500, m);
    const w = dot(v, f), x = Math.abs(dot(v, s)), y = Math.abs(dot(v, u)); if (w < -m.r || (x - w * th) / nh > m.r || (y - w * tv) / nv > m.r) continue; add(sum.view, m); const key = m.file; if (!by.has(key)) by.set(key, z()); add(by.get(key), m); }
  return { ...sum, by: [...by].sort((a, b) => b[1].tris - a[1].tris).slice(0, 8) };
}
const M = (q) => `${(q.tris / 1e6).toFixed(2).padStart(6)} /${String(q.draws).padStart(6)}`, rows = [];
console.log('way    stop         stretch  frame   card |   view: million triangles / meshes |  round | throws a shade within 200 m | within 1500 m');
for (const [way, stop, k, ms, gpu] of seen) { const q = drawnAt(...eyes[stop], k); rows.push({ way, stop, k, ms, gpu, ...q }); console.log(`${way.padEnd(6)} ${stop.padEnd(12)} ${String(k).padStart(5)} ${ms.toFixed(1).padStart(7)} ${gpu === null ? '     ?' : gpu.toFixed(2).padStart(6)} | ${M(q.view)} | ${M(q.round)} | ${M(q.near200)} | ${M(q.near1500)}`); }
for (const k of [31, 1.5]) console.log(`canyon-a at ${k}, the view by file: ${drawnAt(...eyes['canyon-a'], k).by.map(([f, q]) => `${f} ${(q.tris / 1e6).toFixed(2)}/${q.draws}`).join(', ')}`);
fs.writeFileSync(out, JSON.stringify(rows, null, 1));
