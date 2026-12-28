'use strict';
/* stood.js: WHAT A TRACK'S OWN SCRIPT STANDS. A world may have a tree once and a list of where it stands; the script extension/shapes.lua makes the rest while the game loads, so no file holds them. Here the same list is stood for one
 * eye: the plan is the checkout's own (src/export/worldlaid.js), and what is shown from there is asked as the script asks it.
 *   openStood(home, open, from) -> null, or { shapes, from(eye) -> meshes }     open: a kn5's reader; from: a file of the checkout */
const fs = require('fs'), path = require('path');
const away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function openStood(home, open, from) {
  const file = path.join(home, 'extension/shapes/shapes.kn5'); if (!fs.existsSync(file)) return null;
  const { planOf, partsOf } = from('src/export/worldlaid.js'), index = JSON.parse(fs.readFileSync(path.join(home, 'shapes.json'), 'utf8')), ROW = index.columns.length, up = index.columns.indexOf('rise'), shapes = open(file), parts = partsOf(fs.readFileSync(file)), raw = fs.readFileSync(path.join(home, 'shapes.bin')), rows = Float32Array.from({ length: raw.length / 4 }, (_, i) => raw.readFloatLE(4 * i)), plan = planOf(parts, index, rows), by = new Map(shapes.meshes.map((m) => [m.name, m]));
  function weld(m, k) {
    const v = new Float32Array(11 * m.points), ix = new Uint16Array(m.corners); let o = 0, q = 0;
    for (const [p, i] of m.runs) { const s = by.get(parts[p].name), n = s.v.length / 11, [x, y, z, a, b, c, d, sx, sy, sz, , pu, pv] = rows.subarray(ROW * i, ROW * i + ROW), rise = up < 0 ? 0 : rows[ROW * i + up], R = [1 - 2 * (b * b + c * c), 2 * (a * b - c * d), 2 * (a * c + b * d), 2 * (a * b + c * d), 1 - 2 * (a * a + c * c), 2 * (b * c - a * d), 2 * (a * c - b * d), 2 * (b * c + a * d), 1 - 2 * (a * a + b * b)];
      const turn = (l, at, w) => { const r = [0, 1, 2].map((e) => R[3 * e] * l[0] + R[3 * e + 1] * l[1] + R[3 * e + 2] * l[2]), len = w ? 1 : Math.hypot(...r) || 1; for (let e = 0; e < 3; e++) v[at + e] = r[e] / len + (w ? [x, y, z][e] : 0); };
      for (let j = 0; j < n; j++) { const f = 11 * j, g = 11 * (o + j); turn([s.v[f] * sx, s.v[f + 1] * sy + rise * s.v[f] * sx, s.v[f + 2] * sz], g, true); turn([s.v[f + 3] / sx - rise * s.v[f + 4] / sy, s.v[f + 4] / sy, s.v[f + 5] / sz], g + 3, false); v[g + 6] = s.v[f + 6] + pu; v[g + 7] = s.v[f + 7] - pv; turn([s.v[f + 8] * sx, s.v[f + 9] * sy, s.v[f + 10] * sz], g + 8, false); }
      for (let j = 0; j < s.ix.length; j++) ix[q + j] = s.ix[j] + o; o += n; q += s.ix.length; }
    return { ...by.get(parts[m.paint].name), name: 'SHAPES_' + k, v, ix, lod: [0, 0], drawn: true };
  }
  return { shapes, from: (eye) => plan.meshes.flatMap((m, k) => { const g = plan.groups[m.group], far = g.gate > 0 && away(eye, g.at) >= g.gate; if (m.side === (far ? 1 : 2)) return []; const d = away(eye, m.at); return d >= m.lo && d < m.hi ? [weld(m, k)] : []; }) };
}
module.exports = { openStood };
