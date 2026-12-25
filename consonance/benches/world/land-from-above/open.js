'use strict';
/* open.js: a checkout's land and roads, lines from a file, and a change of the ground to try before any bake.
 *
 *   openLand({ checkout, land, ground, rock, lines, smooth }) -> { at(x, z), half, roads: Map, lines: Map, find(name), smoothed(line) }
 *       at     the height, the rock of the roads named in rock with it (rock.js), and then the change of ground
 *   a line     { name, p: [[x, z]], y: [heights] or null, s: [metres along], w: width or null, closed }
 *
 * A change of ground is a module of your own that exports shape(x, z, h, ctx) and returns the new height. ctx has
 *   at(x, z)            the land as it was
 *   near(line, reach)   a line's name, or points -> (x, z) => null further off than reach, else { d, s, y }: metres to its middle, metres along it, its height there (null if it has none).
 *                       Make it once and keep it: near() lays the line in a table, the function it returns is quick
 *   roads, lines        Maps, by name; and network, the checkout's own module of roads
 *   mix, clamp, ss, noise */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { pathToFileURL } = require('url');
const { refuse } = require('../../lib/tree.js');
const { mix, clamp, ss, noise } = require('./picture.js');
const { rockOf } = require('./rock.js');

const OUTSIDE = ['app', 'home', 'world', 'outside'];
const load = (file) => import(pathToFileURL(file).href + '?at=' + fs.statSync(file).mtimeMs);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const isDir = (d) => fs.existsSync(d) && fs.statSync(d).isDirectory();

/** The pressed heights in a folder: land_1.bin, land_2.bin and as many more as the bake was cut into, or the one file older checkouts have. */
function readBin(dir) {
  const is = (n) => fs.existsSync(path.join(dir, n)), halves = ['land_1.bin', 'land_2.bin'], there = halves.filter(is); for (let k = 3; is(`land_${k}.bin`); k++) halves.push(`land_${k}.bin`);
  const names = there.length ? halves : ['land.bin'];
  for (const n of names) if (!fs.existsSync(path.join(dir, n))) throw refuse('there is no land in ' + dir + ': ' + (there.length ? n + ' is missing beside ' + there[0] : 'it needs land_1.bin and land_2.bin'));
  let raw; try { raw = zlib.gunzipSync(Buffer.concat(names.map((n) => fs.readFileSync(path.join(dir, n))))); } catch (e) { throw refuse('the land in ' + dir + ' is spoiled, or its parts are not of one bake: ' + e.message); }
  return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
}

function lineOf(name, p, { y = null, w = null, closed = false } = {}) {
  const what = 'the line ' + JSON.stringify(name);
  if (!Array.isArray(p) || p.length < 2) throw refuse(what + ' has ' + (Array.isArray(p) ? p.length : 'no') + ' points; a line needs at least two');
  if (!p.every((q) => Array.isArray(q) && q.length >= 2 && q.length <= 3 && q.every(Number.isFinite))) throw refuse(what + ' has a point that is not [x, z] or [x, z, height]');
  if (!y && p.some((q) => q.length === 3)) { if (!p.every((q) => q.length === 3)) throw refuse(what + ' gives a height at some points and not at others'); y = p.map((q) => q[2]); }
  if (y && !(Array.isArray(y) && y.length === p.length && y.every(Number.isFinite))) throw refuse(what + ' needs one height for each point');
  const q = p.map((v) => [v[0], v[1]]), s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1] + dist(q[i], q[i - 1]));
  if (!s[s.length - 1]) throw refuse(what + ' has all its points in one place');
  return { name, p: q, y: y ? [...y] : null, s, w: Number.isFinite(w) ? w : null, closed };
}
function readJson(file, what) {
  if (!fs.existsSync(file)) throw refuse('there is no file ' + file + ' for ' + what);
  try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw refuse(file + ' is not JSON: ' + e.message); }
}
function readLines(file, what) {
  const j = readJson(file, what); if (!j || typeof j !== 'object') throw refuse(file + ' holds no lines');
  const all = Array.isArray(j) ? [['line', j]] : Object.entries(j); if (!all.length) throw refuse(file + ' holds no lines');
  return new Map(all.map(([n, v]) => [n, Array.isArray(v) ? lineOf(n, v) : lineOf(n, v && v.p, { y: v && v.y, w: v && v.w })]));
}

/** The line at s metres along: [x, z, height or null]. */
function pointAt({ p, y, s }, d) {
  let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= d) a = m; else b = m; }
  const t = clamp((d - s[a]) / (s[b] - s[a] || 1), 0, 1); return [mix(p[a][0], p[b][0], t), mix(p[a][1], p[b][1], t), y ? mix(y[a], y[b], t) : null];
}
/** Its points no more than step metres apart: [[x, z, height or null]]. */
function walk(line, step) { const L = line.s[line.s.length - 1], n = Math.max(1, Math.ceil(L / step)); return Array.from({ length: n + 1 }, (_, i) => pointAt(line, L * i / n)); }

function nearLine(line, reach) {
  if (!(reach > 0)) throw refuse('near() needs a reach in metres, above 0');
  const cells = new Map(), c = (v) => Math.floor(v / reach), key = (i, j) => i * 65536 + j, { p, y, s } = line;
  for (let k = 1; k < p.length; k++) {
    const a = p[k - 1], b = p[k];
    for (let i = c(Math.min(a[0], b[0]) - reach); i <= c(Math.max(a[0], b[0]) + reach); i++) for (let j = c(Math.min(a[1], b[1]) - reach); j <= c(Math.max(a[1], b[1]) + reach); j++) { const q = key(i, j); if (cells.has(q)) cells.get(q).push(k); else cells.set(q, [k]); }
  }
  return (x, z) => {
    const ks = cells.get(key(c(x), c(z))); if (!ks) return null; let best = null, d = reach;
    for (const k of ks) {
      const a = p[k - 1], dx = p[k][0] - a[0], dz = p[k][1] - a[1], l2 = dx * dx + dz * dz, t = l2 ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1) : 0, e = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
      if (e <= d) { d = e; best = { d, s: mix(s[k - 1], s[k], t), y: y ? mix(y[k - 1], y[k], t) : null }; }
    }
    return best;
  };
}

async function openLand({ checkout, land, ground, rock, lines, smooth }) {
  const dir = path.join(path.resolve(checkout), ...OUTSIDE);
  if (!isDir(checkout)) throw refuse('there is no checkout ' + checkout);
  for (const f of ['land.js', 'network.js']) if (!fs.existsSync(path.join(dir, f))) throw refuse(checkout + ' has no land to read: ' + f + ' is not in ' + OUTSIDE.join('/'));
  if (land && !isDir(land)) throw refuse('there is no land folder ' + land);
  const bin = readBin(land || dir), L = await load(path.join(dir, 'land.js')), network = await load(path.join(dir, 'network.js'));
  let was; try { was = L.parseLand(bin); } catch (e) { throw refuse('this checkout cannot read the land in ' + (land || dir) + ': ' + e.message); }
  const roads = new Map(network.ROADS.map((R) => [R.name, lineOf(R.name, R.p, { y: R.y ? Array.from(R.y) : null, w: R.w, closed: !!R.closed })]));
  const drawn = lines ? readLines(lines, 'lines') : new Map();
  /** drawn by hand, few points and no heights: rounded as the checkout rounds its own roads, through every point */
  const smoothed = (l) => (smooth === 'no' || (l.y && smooth !== 'yes') || l.p.length < 3 ? l : lineOf(l.name, network.curve(l.p.map((q, i) => (l.y ? [...q, l.y[i]] : q)), 8), { w: l.w }));
  for (const [n, l] of drawn) drawn.set(n, smoothed(l));
  const find = (name) => {
    const low = String(name).trim().toLowerCase(), hit = [...drawn.values(), ...roads.values()].find((l) => l.name.toLowerCase() === low); if (hit) return hit;
    const like = [...drawn.keys(), ...roads.keys()].filter((n) => low.split(/[^a-z0-9]+/).some((w) => w.length > 3 && n.toLowerCase().includes(w)));
    throw refuse('there is no line or road called ' + JSON.stringify(name) + '; there are: ' + (like.length ? like : [...drawn.keys(), ...roads.keys()]).slice(0, 40).join('; '));
  };
  let under = (x, z) => was.at(x, z); const names = String(rock || '').split(';').map((n) => n.trim()).filter(Boolean);
  if (names.length) {
    const root = path.resolve(checkout), plan = await load(path.join(root, 'app', 'home', 'world', 'areas', 'plan.js')), cut = rockOf({ checkout: root, network, plan, half: L.HALF, names, near: (R, reach) => nearLine(roads.get(R.name), reach) });
    under = (x, z) => cut(x, z, was.at(x, z));
  }
  let at = under;
  if (ground) {
    if (!fs.existsSync(ground)) throw refuse('there is no file ' + ground + ' for ground');
    let mod; try { mod = await load(path.resolve(ground)); } catch (e) { throw refuse('ground does not load: ' + e.message); }
    const shape = mod.shape || (mod.default && mod.default.shape); if (typeof shape !== 'function') throw refuse('ground must export shape(x, z, h, ctx), which returns the new height');
    const ctx = { at: under, near: (l, reach) => nearLine(typeof l === 'string' ? find(l) : Array.isArray(l) ? lineOf('points', l) : l, reach), roads, lines: drawn, network, mix, clamp, ss, noise };
    at = (x, z) => { const h = shape(x, z, under(x, z), ctx); if (!Number.isFinite(h)) throw refuse('ground gave no height at ' + x.toFixed(1) + ',' + z.toFixed(1) + ' (it gave ' + h + ')'); return h; };
  }
  /** the checkout's own surveyor (roadline.js): corners with a radius each, and heights, into a road with bends that ease in and out */
  const surveyor = async () => { const f = path.join(dir, 'roadline.js'), m = fs.existsSync(f) ? await load(f) : {}; if (typeof m.layRoad !== 'function') throw refuse('this checkout lays no roads by corners: roadline.js with layRoad is not in ' + OUTSIDE.join('/')); return m.layRoad; };
  return { at, half: L.HALF, roads, lines: drawn, find, smoothed, surveyor };
}

module.exports = { openLand, readLines, readJson, lineOf, pointAt, walk, nearLine, dist };
