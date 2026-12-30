'use strict';
/* needs.js: how much of a written map one place needs, and what the map's own script makes of repeated shapes while the game loads it (T-180 src/export/worldlaid.js writes that list). Pure but for reading the list.
 *   madeOf(folder)               -> { bytes, meshes: [{ at, from, to, bytes, side, gate }] } or null: extension/shapes/shapes.list as it lies there
 *   reach(meshes, eye, more)     -> bytes of the meshes that are drawn from there, or would be within `more` metres. A distance goes to the mesh's own middle, as in the game
 *   placesOn(files)              -> places on the roads, one in every EVERY metres: the middles of the near meshes in the files named road...
 *   told(files, made, margins)   -> lines to read */
const fs = require('fs'), path = require('path'); const EVERY = 150, HEAD = 4, GROUP = 6, MESH = 11, POINT = 44, CORNER = 2;
function madeOf(folder) {
  const f = path.join(folder, 'extension/shapes/shapes.list'); if (!fs.existsSync(f)) return null; const b = fs.readFileSync(f), at = (i) => b.readFloatLE(4 * i), groups = at(0), n = at(1), row = 14, M = HEAD + GROUP * groups; if (b.length !== 4 * (M + MESH * n + 2 * at(2) + row * at(3))) throw new Error(f + ': the list is not as long as it says');
  const meshes = Array.from({ length: n }, (_, k) => { const o = M + MESH * k; return { at: [at(o), at(o + 1), at(o + 2)], from: at(o + 3), to: at(o + 4), side: at(o + 5), gate: null, bytes: POINT * at(o + 9) + CORNER * at(o + 10) }; });
  for (let g = 0; g < groups; g++) { const o = HEAD + GROUP * g; if (at(o + 3) > 0) for (let k = at(o + 4); k < at(o + 4) + at(o + 5); k++) meshes[k].gate = { at: [at(o), at(o + 1), at(o + 2)], d: at(o + 3) }; }
  return { bytes: meshes.reduce((s, m) => s + m.bytes, 0), meshes };
}
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// side: 1 stands only while the group's gate is nearer than its distance, 2 only beyond it, else always
const open = (m, eye, more) => { if (!m.gate || (m.side !== 1 && m.side !== 2)) return true; const d = far(m.gate.at, eye); return m.side === 1 ? d < m.gate.d + more : d >= m.gate.d - more; };
const reach = (meshes, eye, more) => meshes.reduce((s, m) => { const d = far(m.at, eye); return d >= m.from - more && d < m.to + more && open(m, eye, more) ? s + m.bytes : s; }, 0);
function placesOn(files) { const seen = new Set(), out = []; for (const [f, r] of files) if (/^road/i.test(f)) for (const m of r.meshes) if (m.drawn && !m.from) { const k = Math.round(m.at[0] / EVERY) + ',' + Math.round(m.at[2] / EVERY); if (!seen.has(k)) { seen.add(k); out.push(m.at); } } return out; }
function told(files, made, margins) {
  const places = placesOn(files), drawn = files.flatMap(([, r]) => r.meshes.filter((m) => m.drawn)), all = drawn.reduce((s, m) => s + m.bytes, 0) + (made ? made.bytes : 0), n = (v) => (v / 1e6).toFixed(0); if (!places.length) return ['needs: no file named road..., so no place to ask from'];
  return margins.map((more) => { if (!(more >= 0)) throw new Error('needs is metres, several with a comma between; got ' + more); const v = places.map((p) => [reach(drawn, p, more) + (made ? reach(made.meshes, p, more) : 0), p]).sort((a, b) => a[0] - b[0]), q = (k) => n(v[Math.floor(k * (v.length - 1))][0]); return `needed at a place on the roads, with ${more} m to spare: ${q(0.5)} MB in the middle, 9 of 10 under ${q(0.9)}, most ${q(1)} at ${v[v.length - 1][1].map(Math.round).join(',')}, of ${n(all)} drawn; ${places.length} places`; });
}
// eyes: 'name: x,y,z' with ; between -> [{ name, at }]
const eyesOf = (text) => text.split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const m = /^([^:]+):\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)$/.exec(s); if (!m) throw new Error('eyes are name: x,y,z with ; between; got ' + s); return { name: m[1].trim(), at: m.slice(2).map(Number) }; });
// what each of those eyes needs, near or high up, and the files that weigh the most there
function toldAt(files, made, margins, eyes, top = 8) {
  const drawn = files.map(([f, r]) => [f.replace(/\.kn5$/i, ''), r.meshes.filter((m) => m.drawn)]); if (made) drawn.push(["the script's shapes", made.meshes]); const n = (v) => (v / 1e6).toFixed(0);
  return margins.flatMap((more) => eyes.map(({ name, at }) => { const l = drawn.map(([f, m]) => [f, reach(m, at, more)]).sort((a, b) => b[1] - a[1]); return `needed at ${name}, with ${more} m to spare: ${n(l.reduce((s, q) => s + q[1], 0))} MB; most of it ${l.slice(0, top).map(([f, v]) => `${f} ${n(v)}`).join(', ')}`; }));
}
module.exports = { eyesOf, toldAt, madeOf, reach, placesOn, told };
