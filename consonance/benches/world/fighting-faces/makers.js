'use strict';
/* makers.js: which lines of a checkout draw the faces at a spot. makersOf({ checkout, file, seen, log }) builds the place in node by clean-joints/open.js, remembers who made every shape, and gives
 * each fight of `seen` its `by` (`as`: true where it was not asked itself, but is told by the largest of its kind): ['areas/x/parts.js:40 lamp for areas/x/index.js:12', ..], the lines whose faces lie in the fight's own plane and hold its middle. */
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'), { openThing } = require('../clean-joints/open.js');
const LARGE = 12000;   // triangles
const GENERAL = /^(kit\/|areas\/aqueduct\/mesh\.js|areas\/\w+\/(parts|hands|works)\.js)/, kept = new Map();
function site() {
  const was = Error.stackTraceLimit; Error.stackTraceLimit = 22; const s = new Error().stack; Error.stackTraceLimit = was; if (kept.has(s)) return kept.get(s); const out = [];
  for (const l of s.split('\n').slice(1)) { const m = /home\/world\/(.+?\.js):(\d+):(\d+)/.exec(l.replace(/\\/g, '/')); if (!m || GENERAL.test(m[1])) continue; const fn = /at (?:async )?(?:new )?([\w.$]+) \(/.exec(l); out.push(`${m[1]}:${m[2]}:${m[3]}${fn && !/^(Object|Array|Map|Set)\./.test(fn[1]) ? ' ' + fn[1] : ''}`); if (out.length === 3) break; } const r = out.join(' for '); kept.set(s, r); return r;
}
let made = null; const opened = new Map();
async function watch(root) { if (made) return; made = []; const THREE = await import(pathToFileURL(path.join(root, 'app/vendor/three/build/three.webgpu.js')).href), G = THREE.BufferGeometry.prototype, set = G.setAttribute; G.setAttribute = function (name, v) { if (name === 'position') { const by = site(); if (by && !this.__by) { Object.defineProperty(this, '__by', { value: by }); made.push(this); } } return set.call(this, name, v); }; }

/** does a triangle of these points, seen along n, hold p in its plane */
function holds(X, tri, p, n) { const at = [0, 1, 2].map((k) => X(tri, k)), u = [0, 1, 2].map((k) => at[1][k] - at[0][k]), w = [0, 1, 2].map((k) => at[2][k] - at[0][k]), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...c); if (!(l > 1e-9) || (c[0] * n[0] + c[1] * n[1] + c[2] * n[2]) / l < 0.999) return false; if (Math.abs((p[0] - at[0][0]) * n[0] + (p[1] - at[0][1]) * n[1] + (p[2] - at[0][2]) * n[2]) > 0.01) return false;
  return [0, 1, 2].every((k) => { const a = at[k], b = at[(k + 1) % 3], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]; return ((e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]) / Math.hypot(...e) > -0.02; }); }

async function makersOf({ checkout, file, seen, log = () => {} }) {
  const root = path.resolve(checkout), name = file.replace(/\.kn5$/i, '').replace(/^place_/, ''), text = (f) => { const q = path.join(root, 'app/home/world/areas', f); return fs.existsSync(q) ? fs.readFileSync(q, 'utf8') : ''; }, thing = name === 'hub' ? 'hub' : new RegExp(`\\b${name}: \\(\\) => import|'${name}'`).test(text('index.js')) || !text('stops/index.js') ? 'areas/' + name : 'areas/stops';
  const t0 = Date.now(); await watch(root); if (!opened.has(thing)) { const from = made.length; let it; try { it = await openThing({ thing, checkout: root }); } catch (e) { log(`${file}: who drew it is not known, ${e.message}`); return seen; } opened.set(thing, { pieces: it.pieces, own: made.slice(from) }); } const { pieces, own } = opened.get(thing);
  const turns = new Map(); for (const q of pieces) if (q.m && (thing !== 'areas/stops' || q.group === name)) { const k = q.m.map((v) => v.toFixed(4)).join(); if (!turns.has(k)) turns.set(k, { m: q.m, n: 0 }); turns.get(k).n++; } const frames = [...turns.values()].sort((a, b) => b.n - a.n).slice(0, 40).map((t) => t.m);
  const back = (m, p, point) => { const d = point ? [p[0] - m[12], p[1] - m[13], p[2] - m[14]] : p; return [0, 1, 2].map((k) => { const c = [m[4 * k], m[4 * k + 1], m[4 * k + 2]]; return (d[0] * c[0] + d[1] * c[1] + d[2] * c[2]) / (c[0] ** 2 + c[1] ** 2 + c[2] ** 2); }); };
  // what is joined from everything says nothing about a line: only shapes of a size somebody drew at once
  const drawn = own.filter((g) => (g.index ? g.index.count : g.attributes.position.count) < 3 * LARGE); log(`${file}: built in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${drawn.length} shapes`);
  for (const g of drawn) if (!g.boundingBox) g.computeBoundingBox();
  const alike = new Map();   // three of each two colours and each way they face are asked, the largest first: the rest are said by the first
  for (const e of [...seen].sort((a, b) => b.area - a.area)) { const kind = `${e.a}|${e.b}|${e.n.map((v) => Math.round(Math.abs(v))).join()}`, asked = alike.get(kind) || []; if (asked.length > 2) { e.by = asked[0].by; e.as = true; continue; } alike.set(kind, [...asked, e]); const by = new Map(), say = (l, n) => { if (l && (!by.has(l) || by.get(l) > n)) by.set(l, n); };
    for (const m of frames) { const p = back(m, e.p, true), n = back(m, e.n), l = Math.hypot(...n), N = n.map((v) => v / l); for (const g of drawn) { const b = g.boundingBox; if (!(p[0] > b.min.x - 0.02 && p[0] < b.max.x + 0.02 && p[1] > b.min.y - 0.02 && p[1] < b.max.y + 0.02 && p[2] > b.min.z - 0.02 && p[2] < b.max.z + 0.02)) continue; const q = g.attributes.position, ix = g.index, tris = (ix ? ix.count : q.count) / 3, X = (t, k) => { const i = ix ? ix.getX(3 * t + k) : 3 * t + k; return [q.getX(i), q.getY(i), q.getZ(i)]; }; for (let t = 0; t < tris; t++) if (holds(X, t, p, N)) { say(g.__by, tris); break; } } }
    for (const q of pieces) { if (thing === 'areas/stops' && q.group !== name) continue; if (!q.box) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < q.pos.length; i++) { const k = i % 3; if (q.pos[i] < lo[k]) lo[k] = q.pos[i]; if (q.pos[i] > hi[k]) hi[k] = q.pos[i]; } q.box = [lo, hi]; } if ([0, 1, 2].some((k) => e.p[k] < q.box[0][k] - 0.02 || e.p[k] > q.box[1][k] + 0.02)) continue; const X = (t, k) => { const i = q.ix[3 * t + k]; return [q.pos[3 * i], q.pos[3 * i + 1], q.pos[3 * i + 2]]; };
      for (let t = 0; t < q.ix.length / 3; t++) if (holds(X, t, e.p, e.n)) { let l = q.by; if (Array.isArray(l)) { const v = q.ix[3 * t]; l = (l.filter(([from]) => from <= v).pop() || [0, ''])[1]; say(`${l} (${q.name})`, 2); } else if (/\.glb/.test(l)) say(`${l} (${q.name})`, 3); else say(`(${q.name})`, 1e8); break; } }
    e.by = [...by].sort((a, b) => a[1] - b[1]).slice(0, 5).map(([l]) => l); }
  log(`${file}: its lines named after ${((Date.now() - t0) / 1000).toFixed(0)} s`); return seen;
}
module.exports = { makersOf, holds };
