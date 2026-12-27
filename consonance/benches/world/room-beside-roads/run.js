'use strict';
/* run.js: HOW MUCH ROOM A ROAD HAS BESIDE IT, AND WHAT STANDS IN IT. Every triangle of a written world that lies by a road is asked how far from the tar's edge it comes, between a bumper's height and a
 * truck's roof over the road there; a number under nought stands in the road. The road is the checkout's own, as wide and as high as it draws it. A file a thread, a few at a time; nothing is written but the results. */
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const CELL = 8, STEP = 0.35;   // m: a cell of the roads' map; how close two asked points of one triangle lie

// roads: [{ name, half, rows: Float64Array of [x, z, tx, tz, y right, y left, s] }]. at(x, z) -> f(road, v across, s, y) for each road there
function mapOf(roads, reach) {
  const cells = new Map(), far = new Set(), key = (i, j) => (i + 4096) * 8192 + j + 4096;
  roads.forEach((R, r) => { for (let i = 0; i + 7 < R.rows.length; i += 7) { const m = R.half + reach, [x, z] = [R.rows[i], R.rows[i + 1]], [X, Z] = [R.rows[i + 7], R.rows[i + 8]];
    for (let a = Math.floor((Math.min(x, X) - m) / CELL); a <= Math.floor((Math.max(x, X) + m) / CELL); a++) for (let b = Math.floor((Math.min(z, Z) - m) / CELL); b <= Math.floor((Math.max(z, Z) + m) / CELL); b++) { const k = key(a, b); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(r, i); far.add(key(a >> 3, b >> 3)); } } });
  const near = (x, z, q) => { for (let a = Math.floor((x - q) / CELL) >> 3; a <= Math.floor((x + q) / CELL) >> 3; a++) for (let b = Math.floor((z - q) / CELL) >> 3; b <= Math.floor((z + q) / CELL) >> 3; b++) if (far.has(key(a, b))) return true; return false; };
  const box = (x0, z0, x1, z1) => { for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) if (cells.has(key(a, b))) return true; return false; };
  const at = (x, z, f) => { const l = cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))); if (!l) return; for (let q = 0; q < l.length; q += 2) { const R = roads[l[q]], P = R.rows, i = l[q + 1], dx = P[i + 7] - P[i], dz = P[i + 8] - P[i + 1], t = ((x - P[i]) * dx + (z - P[i + 1]) * dz) / (dx * dx + dz * dz); if (t < 0 || t > 1) continue;
    const tx = P[i + 2] + (P[i + 9] - P[i + 2]) * t, tz = P[i + 3] + (P[i + 10] - P[i + 3]) * t, v = -(x - P[i] - dx * t) * tz + (z - P[i + 1] - dz * t) * tx, w = Math.max(-1, Math.min(1, v / R.half)), yr = P[i + 4] + (P[i + 11] - P[i + 4]) * t, yl = P[i + 5] + (P[i + 12] - P[i + 5]) * t; f(l[q], v, P[i + 6] + (P[i + 13] - P[i + 6]) * t, (yr + yl) / 2 + (yr - yl) / 2 * w); } };
  return { near, box, at };
}
function scan(file, roads, { reach, low, high, every }) {
  const { meshesNear } = require('./read.js'), map = mapOf(roads, reach), found = new Map(); let asked = 0;
  for (const m of meshesNear(file, map.near)) for (let t = 0; t < m.ni; t += 3) { const [a, b, c] = [m.corner(t, 0), m.corner(t, 1), m.corner(t, 2)], X = [m.x(a), m.x(b), m.x(c)], Z = [m.z(a), m.z(b), m.z(c)]; if (!map.box(Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z))) continue;
    const Y = [m.y(a), m.y(b), m.y(c)]; if (Math.hypot(...[[Y, Z], [Z, X], [X, Y]].map(([p, q]) => (p[1] - p[0]) * (q[2] - q[0]) - (p[2] - p[0]) * (q[1] - q[0]))) < 1e-5) continue;   // a sliver with no face is not seen and not hit
    const n = Math.min(400, Math.max(1, Math.ceil(Math.max(Math.hypot(X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0]), Math.hypot(X[2] - X[0], Y[2] - Y[0], Z[2] - Z[0]), Math.hypot(X[2] - X[1], Y[2] - Y[1], Z[2] - Z[1])) / STEP)));
    for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const u = i / n, w = j / n, x = X[0] + (X[1] - X[0]) * u + (X[2] - X[0]) * w, z = Z[0] + (Z[1] - Z[0]) * u + (Z[2] - Z[0]) * w, y = Y[0] + (Y[1] - Y[0]) * u + (Y[2] - Y[0]) * w; asked++;
      map.at(x, z, (r, v, s, road) => { const up = y - road, room = Math.abs(v) - roads[r].half; if (up < low || up > high || room > reach) return; const side = v > 0 ? 'right' : 'left', k = `${r}|${side}|${Math.floor(s / every)}|${m.name}`, e = found.get(k); if (!e || room < e.room) found.set(k, { road: r, side, s: Math.round(s), room, up: +up.toFixed(2), at: [+x.toFixed(1), +y.toFixed(1), +z.toFixed(1)], mesh: m.name, material: m.mat, drawn: m.drawn }); }); } }
  return { list: [...found.values()], asked };
}
if (!isMainThread && workerData && workerData.beside) { const { file, roads, how } = workerData.beside; parentPort.postMessage(scan(file, roads, how)); }

async function roadsOf(checkout, names, extra) {
  const at = (f) => pathToFileURL(path.join(checkout, 'app/home/world', f)).href, N = await import(at('outside/network.js')), D = await import(at('outside/landdraw.js')), land = require(path.join(checkout, 'app/test/landfile.js')).openedLand(), want = new RegExp(names || '');
  return N.ROADS.flatMap((r) => (r.onto ? [r, { kind: r.kind, ...r.onto }] : [r])).filter((r) => want.test(r.name)).map((r) => { const bed = D.roadBed(r, { land }), half = r.w / 2, h = Math.min(half, bed.half || half); return { name: r.name, w: r.w, kind: r.kind, half: half + extra, rows: Float64Array.from(bed.rows.flatMap((q) => [q.x, q.z, q.tx, q.tz, bed.height(q.s, h), bed.height(q.s, -h), q.s])) }; });
}
async function run({ inputs: s, out: folder, log }) {
  const { refuse } = require('../../lib/tree.js'), num = (k, lo, hi) => { const v = Number(s[k]); if (!(v >= lo && v <= hi)) throw refuse(`${k} is a number from ${lo} to ${hi}, not "${s[k]}"`); return v; };
  const how = { reach: num('room', 0, 20), low: num('low', -2, 5), high: num('high', 0, 30), every: num('every', 1, 1000) }, extra = num('wider', -5, 10), many = num('threads', 1, 8), rows = num('rows', 0, 1e6);
  if (!fs.existsSync(path.join(s.checkout, 'app/home/world/outside/network.js'))) throw refuse(`no roads in ${s.checkout}: is that a T-180 checkout?`); if (!fs.existsSync(s.world)) throw refuse(`there is no ${s.world}`);
  const only = new RegExp(s.only || ''), not = s.not ? new RegExp(s.not) : null, one = fs.statSync(s.world).isFile(), files = one ? [s.world] : fs.readdirSync(s.world).filter((f) => /\.kn5$/i.test(f) && only.test(f) && !(not && not.test(f))).map((f) => path.join(s.world, f)).sort((a, b) => fs.statSync(b).size - fs.statSync(a).size); if (!files.length) throw refuse('no file fits');
  const roads = await roadsOf(s.checkout, s.roads, extra); if (!roads.length) throw refuse(`no road is called ${s.roads}`); const all = [], q = [...files]; let asked = 0;
  await Promise.all(Array.from({ length: Math.min(many, files.length) }, async () => { for (let f; (f = q.shift());) { const r = await new Promise((yes, no) => { const w = new Worker(__filename, { workerData: { beside: { file: f, roads, how } }, resourceLimits: { maxOldGenerationSizeMb: 1500 } }); w.on('message', yes); w.on('error', no); }); asked += r.asked; for (const e of r.list) all.push({ ...e, road: roads[e.road].name, w: roads[e.road].w, file: path.basename(f) }); } }));
  all.sort((a, b) => a.room - b.room); for (const e of all) e.room = +e.room.toFixed(2); fs.writeFileSync(path.join(folder, 'beside.json'), JSON.stringify(all));
  // in short: a road, a side and a file in one line, its least room first
  const by = new Map(); for (const e of all) { const k = `${e.road}|${e.side}|${e.file}`; if (!by.has(k)) by.set(k, { ...e, n: 0 }); by.get(k).n++; }
  log(`${roads.length} roads, ${files.length} files, ${asked} points asked; ${all.length} places nearer than ${how.reach} m to a road's edge, ${all.filter((e) => e.room < 0).length} of them in a road`);
  for (const e of [...by.values()].slice(0, rows)) log(`${e.room.toFixed(2).padStart(6)} m  ${e.road} (${e.w}), ${e.side}, ${e.s} m along, ${e.up} m up: ${e.file} ${e.mesh} at ${e.at.join(', ')}${e.n > 1 ? `, and ${e.n - 1} more places` : ''}`);
  return 0;
}
module.exports = { run, scan, leftIn: () => [] };
