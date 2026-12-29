'use strict';
/* run.js: WHAT ONE WRITTEN WORLD DRAWS WHERE THE OTHER DRAWS NOTHING. Every triangle drawn near by is strewn with points, and each point marks its cube of CELL metres in its world's table of bits. Then every point is asked in
   the other world's table: is anything drawn in its cube or one beside it? What has nothing is told of by file, material and square of the map. What stands many times (shapes.json, shapes.bin) is laid out first, so a thing that
   only went from a file into that list, or from one file to another, is no loss. What lies within a cube of something else that is drawn is not seen to be gone: a thin thing on a wall. Nothing is written but the results. */
const fs = require('fs'), path = require('path'), os = require('os'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), { refuse } = require('../../lib/tree.js'), { readKn5 } = require('../kn5-weight/read.js');
const BITS = 2 ** 31, SQUARE = 60, MOST = 400000;   // of one table, 256 MB; m; points of one triangle: a mountain far off has triangles of kilometres, and is asked more coarsely, the same in both worlds
// two numbers for a cube: a table is full to a few in a hundred, so by one alone a hole would often be taken for something
const h1 = (i, j, k) => { let h = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791); h = Math.imul(h ^ (h >>> 15), 0x9e3779b1); return (h ^ (h >>> 13)) & 0x7fffffff; }, h2 = (i, j, k) => { let h = Math.imul(i, 0x27d4eb2d) ^ Math.imul(j, 0x165667b1) ^ Math.imul(k, 0x5bd1e995); h = Math.imul(h ^ (h >>> 14), 0xc2b2ae35); return (h ^ (h >>> 16)) & 0x7fffffff; };
const has = (T, h) => (T[h >>> 5] >>> (h & 31)) & 1, mark = (T, i, j, k) => { for (const h of [h1(i, j, k), h2(i, j, k)]) if (!has(T, h)) Atomics.or(T, h >>> 5, 1 << (h & 31)); };
// the cubes a triangle goes through, by points half a cube apart: rows beside its longest side, so that a cable of 2 km costs what its area does and not its length twice over
function strewn(P, a, b, c, cell, f) {
  const e = (p, q) => Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]), ab = e(a, b), bc = e(b, c), ca = e(c, a); if (bc >= ab && bc >= ca) [a, b, c] = [b, c, a]; else if (ca >= ab && ca >= bc) [a, b, c] = [c, a, b];
  const long = Math.max(ab, bc, ca); if (!(long > 0)) return; const h = (ab + bc + ca) / 2, high = 2 * Math.sqrt(Math.max(0, h * (h - ab) * (h - bc) * (h - ca))) / long; if (high < 1e-3) return;   // a line, which draws nothing: the writer lays some, to give a mesh its middle
  const step = Math.max(cell / 2, Math.sqrt(long * high / 2 / MOST), long / MOST), rows = Math.max(1, Math.ceil(high / step)); let li = NaN, lj = 0, lk = 0;
  for (let v = 0; v <= rows; v++) { const t = v / rows, n = Math.max(1, Math.ceil(long * (1 - t) / step)); for (let u = 0; u <= n; u++) { const q = u / n * (1 - t), w = 1 - q - t, x = w * P[a] + q * P[b] + t * P[c], y = w * P[a + 1] + q * P[b + 1] + t * P[c + 1], z = w * P[a + 2] + q * P[b + 2] + t * P[c + 2], i = Math.floor(x / cell), j = Math.floor(y / cell), k = Math.floor(z / cell); if (i !== li || j !== lj || k !== lk) { li = i; lj = j; lk = k; f(i, j, k, x, y, z); } if (v === rows) break; } }
}
const drawn = (m) => m.drawn && m.from === 0;
// a part of a world: a file, or some of the copies of its list -> f(what it is called, points, corners)
function each(part, f) {
  if (!part.copies) { for (const m of readKn5(part.file, { raw: true }).meshes) if (drawn(m)) f(`${part.name}: ${m.material}`, m.P, m.I); return; }
  const list = JSON.parse(fs.readFileSync(path.join(part.dir, 'shapes.json'), 'utf8')), b = fs.readFileSync(path.join(part.dir, 'shapes.bin')), R = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), wide = list.columns.length, at = (k) => list.columns.indexOf(k), rise = at('rise'); if (at('x') !== 0 || at('turn x') !== 3 || at('size x') !== 7) throw new Error('shapes.json has other columns than this bench knows');
  const by = new Map(); for (const m of readKn5(part.file, { raw: true }).meshes) if (drawn(m)) by.set(m.name, m);
  list.shapes.forEach((s, n) => { if (n % part.copies.of !== part.copies.nth) return; for (const { name } of s.meshes) { const m = by.get(name); if (!m) continue; const Q = new Float32Array(m.P.length); for (let c = 0; c < s.copies; c++) { const o = (s.first + c) * wide, [x, y, z, qx, qy, qz, qw, sx, sy, sz] = R.subarray(o, o + 10), r = rise < 0 ? 0 : R[o + rise]; for (let i = 0; i < Q.length; i += 3) { const px = sx * m.P[i], py = sy * m.P[i + 1] + r * px, pz = sz * m.P[i + 2], tx = 2 * (qy * pz - qz * py), ty = 2 * (qz * px - qx * pz), tz = 2 * (qx * py - qy * px); Q[i] = x + px + qw * tx + qy * tz - qz * ty; Q[i + 1] = y + py + qw * ty + qz * tx - qx * tz; Q[i + 2] = z + pz + qw * tz + qx * ty - qy * tx; } f(`from the list: ${s.what.join(' and ')}`, Q, m.I); } } });
}
function work({ part, own, other, cell }) {
  if (!other) { const T = new Int32Array(own); each(part, (_, P, I) => { for (let t = 0; t < I.length; t += 3) strewn(P, 3 * I[t], 3 * I[t + 1], 3 * I[t + 2], cell, (i, j, k) => mark(T, i, j, k)); }); return []; }
  const T = new Int32Array(other), out = new Map(), around = [0]; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (i || j || k) around.push([i, j, k]); around[0] = [0, 0, 0]; const is = (i, j, k) => has(T, h1(i, j, k)) && has(T, h2(i, j, k));
  each(part, (what, P, I) => { for (let t = 0; t < I.length; t += 3) strewn(P, 3 * I[t], 3 * I[t + 1], 3 * I[t + 2], cell, (i, j, k, x, y, z) => { for (const [a, b, c] of around) if (is(i + a, j + b, k + c)) return; const at = `${what}|${Math.floor(x / SQUARE)}|${Math.floor(z / SQUARE)}`; let e = out.get(at); if (!e) out.set(at, e = { what, at: [x, y, z].map((v) => +v.toFixed(1)), cubes: new Set() }); e.cubes.add(`${i},${j},${k}`); }); });
  return [...out.values()].map(({ cubes, ...e }) => ({ ...e, cubes: cubes.size }));
}
if (!isMainThread && workerData && workerData.goneOrNew) parentPort.on('message', (m) => parentPort.postMessage(work(m)));

function partsOf(dir, but) {
  const list = path.join(dir, 'shapes.json'), at = ['extension/shapes/shapes.kn5', 'shapes.kn5'].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f)), out = fs.readdirSync(dir).filter((f) => /\.kn5$/i.test(f) && f !== 'shapes.kn5' && !but.test(f)).map((f) => ({ name: f.replace(/\.kn5$/i, ''), file: path.join(dir, f), size: fs.statSync(path.join(dir, f)).size }));
  if (fs.existsSync(list)) { if (!at) throw refuse(`${dir} has a list of shapes and no shapes.kn5`); for (let nth = 0; nth < 4; nth++) out.push({ name: 'shapes', file: at, dir, copies: { nth, of: 4 }, size: 1e9 }); } if (!out.length) throw refuse(`${dir}: no .kn5 in it is asked about`); return out.sort((a, b) => b.size - a.size);
}
async function run({ inputs: s, out: folder, log }) {
  const num = (k, lo, hi) => { const v = Number(s[k]); if (!(v >= lo && v <= hi)) throw refuse(`${k} is a number from ${lo} to ${hi}, not "${s[k]}"`); return v; }, cell = num('cell', 0.1, 20), least = num('least', 1, 1e6), rows = num('rows', 0, 1e6), jobs = num('jobs', 1, 16), but = s.but ? new RegExp(s.but) : /$^/;
  for (const k of ['old', 'new']) if (!s[k] || !fs.existsSync(s[k]) || !fs.statSync(s[k]).isDirectory()) throw refuse(`${k}: there is no folder ${s[k]}`); const worlds = [s.old, s.new].map((d) => partsOf(d, but)), tables = worlds.map(() => new SharedArrayBuffer(BITS / 8));
  const hands = Array.from({ length: Math.min(jobs, os.cpus().length) }, () => new Worker(__filename, { workerData: { goneOrNew: true }, resourceLimits: { maxOldGenerationSizeMb: 6000 } })), share = (list) => { const wait = [...list], done = []; return Promise.all(hands.map(async (w) => { while (wait.length) { const m = wait.shift(); const at = Date.now(); done.push([m, await new Promise((yes, no) => { const off = () => { w.off('message', ok); w.off('error', bad); }, ok = (v) => { off(); yes(v); }, bad = (e) => { off(); no(e); }; w.on('message', ok); w.on('error', bad); w.postMessage(m); })]); if (Date.now() - at > 20000) log(`  ${m.other ? 'asked' : 'marked'} ${m.part.name} in ${((Date.now() - at) / 1000).toFixed(0)} s`); } })).then(() => done); };
  try {
    await share(worlds.flatMap((l, w) => l.map((part) => ({ part, own: tables[w], cell }))));
    const told = await share(worlds.flatMap((l, w) => l.map((part) => ({ part, w, own: tables[w], other: tables[1 - w], cell })))), result = {}; for (const [w, k] of [[0, 'gone'], [1, 'new']]) { const all = new Map(); for (const [m, l] of told) if (m.w === w) for (const e of l) { let q = all.get(e.what); if (!q) all.set(e.what, q = { what: e.what, cubes: 0, places: [] }); q.cubes += e.cubes; q.places.push({ at: e.at, cubes: e.cubes }); }
      result[k] = [...all.values()].map((q) => ({ ...q, places: q.places.sort((a, b) => b.cubes - a.cubes) })).sort((a, b) => b.cubes - a.cubes); const big = result[k].filter((q) => q.cubes >= least); log(`${k === 'gone' ? 'GONE, drawn in the old and nothing there in the new' : 'NEW, drawn in the new and nothing there in the old'}: ${big.length} kinds of ${least} cubes or more (${result[k].length - big.length} smaller)`); for (const q of big.slice(0, rows)) log(`  ${q.cubes} cubes, ${q.what}, in ${q.places.length} squares; most by ${q.places[0].at}`); }
    fs.writeFileSync(path.join(folder, 'gone-or-new.json'), JSON.stringify(result, null, 1)); log(`all of it: ${path.join(folder, 'gone-or-new.json')}`);
  } finally { await Promise.all(hands.map((w) => w.terminate())); }
}
module.exports = { run, leftIn: () => [] };
