'use strict';
/* The sheet: each car in three pictures, every part in its own colour with its word beside it. The drawing is pictures/kn5-view's, in plain numbers; the words and lines are Windows' own (words.ps1), so nothing opens on the screen. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { readModel, view, draw, png } = require('../../pictures/kn5-view/run.js'), { refuse } = require('../../lib/tree.js');

const COLOUR = { body: [200, 206, 216], wheels: [50, 115, 232], tyres: [92, 94, 110], brakes: [235, 40, 40], suspension: [232, 125, 25], 'steering wheel': [232, 50, 185], cockpit: [60, 190, 90], glass: [105, 205, 232], lamps: [232, 212, 50], engine: [150, 80, 232], trim: [150, 108, 78] };
const GROUND = [46, 48, 55];
const FOV = 32, OPEN = ['body', 'glass'];   // seen through in the third picture
/** the three looks at a car of this box, front toward +z, each as near as the whole box allows: from before, from behind, and from above with the body seen through */
function views({ lo, hi }, w, h) {
  const corners = [...Array(8).keys()].map((k) => [0, 1, 2].map((a) => (k >> a & 1 ? hi[a] : lo[a])));
  const from = (name, ...dir) => { const look = lo.map((v, a) => (v + hi[a]) / 2); let eye;
    for (let far = 20, i = 0; i < 12; i++) { eye = look.map((v, a) => v + dir[a] * far / Math.hypot(...dir)); const V = view({ eye, look }, w, h, FOV), at = corners.map((c) => { const d = c.map((v, a) => v - eye[a]), dot = (q) => d[0] * q[0] + d[1] * q[1] + d[2] * q[2], z = dot(V.F); return [dot(V.R) / z, dot(V.U) / z]; });
      const [x0, x1, y0, y1] = [0, 1].flatMap((a) => [Math.min(...at.map((p) => p[a])), Math.max(...at.map((p) => p[a]))]); for (let a = 0; a < 3; a++) look[a] += far * (V.R[a] * (x0 + x1) / 2 + V.U[a] * (y0 + y1) / 2); far *= Math.max((x1 - x0) * V.s / w, (y1 - y0) * V.s / h) / 0.97; }
    return { name, eye, look }; };
  return [from('front', 0.6, 0.42, 0.85), from('back', -0.6, 0.42, -0.85), { ...from('inside', 0.75, 0.75, 0.45), open: true }];
}
/** the dot of each part that its line goes to: of its largest patch, a dot well inside */
function marks(V, count) {
  const { w, h, ids } = V, seen = new Uint8Array(w * h), best = new Array(count).fill(null), all = new Array(count).fill(0);
  for (let s = 0; s < ids.length; s++) { const id = ids[s]; if (id < 0 || seen[s]) continue; const run = [s]; seen[s] = 1;
    for (let i = 0; i < run.length; i++) { const o = run[i], x = o % w; for (const n of [x ? o - 1 : -1, x < w - 1 ? o + 1 : -1, o - w, o + w]) if (n >= 0 && n < ids.length && !seen[n] && ids[n] === id) { seen[n] = 1; run.push(n); } }
    all[id] += run.length; if (!best[id] || run.length > best[id].length) best[id] = run; }
  return best.map((run, id) => { if (!run) return null; let x = 0, y = 0; for (const o of run) { x += o % w; y += Math.floor(o / w); } x /= run.length; y /= run.length; let at = run[0], d = Infinity; for (const o of run) { const q = (o % w - x) ** 2 + (Math.floor(o / w) - y) ** 2; if (q < d) { d = q; at = o; } } return { id, x: at % w, y: Math.floor(at / w), dots: all[id] }; }).filter(Boolean);
}
/** one car -> [{ png, marks: [{ word, colour, x, y }] }]; keyOf(piece's name) -> its part's key or null (not shown); show: a word on every piece of these parts instead of on the parts */
function drawCar(file, keyOf, wordOf, { size: [w, h], show, bounds, stops, hide = [] }) {
  const b = fs.readFileSync(file), model = readModel(b, path.basename(file)), list = model.meshes.filter((m) => keyOf(m.name) && !hide.includes(keyOf(m.name))), keys = Object.keys(COLOUR), out = [];
  for (const q of stops || views(bounds, w, h)) {
    const pass = (meshes) => { const V = view(q, w, h, FOV), names = []; V.ids = new Int32Array(w * h).fill(-1); const idOf = (m) => { const k = keyOf(m.name); if (!show) return keys.indexOf(k); if (!show.includes(k)) return -1; let i = names.indexOf(m.name); if (i < 0) i = names.push(m.name) - 1; return i; };
      for (const m of meshes) draw(b, model, m, V, { paint: (n) => COLOUR[keyOf(n.name)], idOf }); for (let i = 0; i < V.depth.length; i++) if (V.depth[i] === 0) V.rgb.set(GROUND, 3 * i); V.names = names; return V; };
    const V = pass(q.open ? list.filter((m) => !OPEN.includes(keyOf(m.name))) : list);
    if (q.open) { const W = pass(list); for (let i = 0; i < V.rgb.length; i++) V.rgb[i] = 0.84 * V.rgb[i] + 0.16 * W.rgb[i]; }
    out.push({ png: png(V), marks: marks(V, show ? V.names.length : keys.length).filter((m) => m.dots > (show ? 12 : 25)).map((m) => ({ word: show ? V.names[m.id] : wordOf(keys[m.id]), colour: COLOUR[show ? keyOf(V.names[m.id]) : keys[m.id]], x: m.x, y: m.y })) });
  }
  return out;
}
/** rows: [{ name, pictures }] -> one jpg, a row a car, the words in the margin beside each picture with a line to what they name */
function sheet(rows, to, [w, h]) {
  const dir = fs.mkdtempSync(path.join(path.dirname(to), 'sheet-')), ask = { to, w, h, rows: rows.map((r, i) => ({ name: r.name, pictures: r.pictures.map((p, k) => { const file = path.join(dir, `${i}-${k}.png`); fs.writeFileSync(file, p.png); return { file, marks: p.marks }; }) })) };
  try { fs.writeFileSync(path.join(dir, 'ask.json'), JSON.stringify(ask)); const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'words.ps1'), path.join(dir, 'ask.json')], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw refuse('the sheet could not be drawn: ' + (r.stderr || r.error)); return r.stdout.trim(); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
module.exports = { COLOUR, views, marks, drawCar, sheet };
