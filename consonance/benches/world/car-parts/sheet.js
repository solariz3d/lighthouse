'use strict';
/* The sheet: each car in six pictures, every part in its own colour and every thing inside it in a shade of that, with its word beside it. The drawing is pictures/kn5-view's, in plain numbers; the words and lines are Windows' own (words.ps1), so nothing opens on the screen. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { readModel, view, draw, png } = require('../../pictures/kn5-view/run.js'), { refuse } = require('../../lib/tree.js');

const COLOUR = { body: [200, 206, 216], wheels: [50, 115, 232], tyres: [92, 94, 110], brakes: [235, 40, 40], suspension: [232, 125, 25], 'steering wheel': [232, 50, 185], cockpit: [60, 190, 90], glass: [105, 205, 232], lamps: [232, 212, 50], engine: [150, 80, 232], trim: [150, 108, 78] };
const GROUND = [46, 48, 55];
const FOV = 32, OPEN = ['body', 'glass'], CABIN = ['steering wheel', 'cockpit'];   // seen through where a picture is open; and what has a picture of its own
/** the shade of a part's i-th thing: its colour, darker and lighter by turns */
const shade = (c, i) => { const by = [0, -0.5, 0.55, -0.25, 0.3, -0.65, 0.75, -0.38, 0.42, -0.15][i % 10], turn = i % 2 ? 0.18 : 0; return c.map((v, a) => { const w = v * (1 - turn) + c[(a + 1) % 3] * turn; return Math.round(by < 0 ? w * (1 + by) : w + (255 - w) * by); }); };
/** a dark shade, light enough to be read as a word */
const ink = (c) => { const top = Math.max(...c, 1); return top >= 170 ? c : c.map((v) => Math.round(Math.min(255, v * 170 / top + 30))); };
/** the looks at a car of this box, front toward +z: three as near as the whole box allows, from before, from behind, and from above with the body seen through; then near, the body seen through too: at a front wheel
 *  (wheel: its middle), at the tail, and over the driver's shoulder (cabin: the steering wheel's middle, or the cockpit's) */
function views({ lo, hi }, w, h, { wheel, cabin } = {}) {
  const corners = [...Array(8).keys()].map((k) => [0, 1, 2].map((a) => (k >> a & 1 ? hi[a] : lo[a])));
  const from = (name, ...dir) => { const look = lo.map((v, a) => (v + hi[a]) / 2); let eye;
    for (let far = 20, i = 0; i < 12; i++) { eye = look.map((v, a) => v + dir[a] * far / Math.hypot(...dir)); const V = view({ eye, look }, w, h, FOV), at = corners.map((c) => { const d = c.map((v, a) => v - eye[a]), dot = (q) => d[0] * q[0] + d[1] * q[1] + d[2] * q[2], z = dot(V.F); return [dot(V.R) / z, dot(V.U) / z]; });
      const [x0, x1, y0, y1] = [0, 1].flatMap((a) => [Math.min(...at.map((p) => p[a])), Math.max(...at.map((p) => p[a]))]); for (let a = 0; a < 3; a++) look[a] += far * (V.R[a] * (x0 + x1) / 2 + V.U[a] * (y0 + y1) / 2); far *= Math.max((x1 - x0) * V.s / w, (y1 - y0) * V.s / h) / 0.97; }
    return { name, eye, look }; };
  const near = [], y = (lo[1] + hi[1]) / 2; if (wheel) near.push({ name: 'wheel', eye: [wheel[0] + 1.35, wheel[1] + 0.85, wheel[2] + 1.35], look: wheel, fov: 38, open: true });
  if (wheel) near.push({ name: 'tail', eye: [0.95, hi[1] + 0.55, lo[2] - 1.9], look: [0, y, lo[2] + 0.95], fov: 40, open: true });
  if (cabin) near.push({ name: 'cockpit', eye: [cabin[0] + 0.18, cabin[1] + 0.44, cabin[2] - 0.62], look: [cabin[0], cabin[1] - 0.03, cabin[2] + 0.03], fov: 52, open: true, cabin: true });
  return [from('front', 0.6, 0.42, 0.85), from('back', -0.6, 0.42, -0.85), { ...from('inside', 0.75, 0.75, 0.45), open: true }, ...near];
}
/** the dot of each part that its line goes to: of its largest patch, a dot well inside */
function marks(V, count) {
  const { w, h, ids } = V, seen = new Uint8Array(w * h), best = new Array(count).fill(null), all = new Array(count).fill(0);
  for (let s = 0; s < ids.length; s++) { const id = ids[s]; if (id < 0 || seen[s]) continue; const run = [s]; seen[s] = 1;
    for (let i = 0; i < run.length; i++) { const o = run[i], x = o % w; for (const n of [x ? o - 1 : -1, x < w - 1 ? o + 1 : -1, o - w, o + w]) if (n >= 0 && n < ids.length && !seen[n] && ids[n] === id) { seen[n] = 1; run.push(n); } }
    all[id] += run.length; if (!best[id] || run.length > best[id].length) best[id] = run; }
  return best.map((run, id) => { if (!run) return null; let x = 0, y = 0; for (const o of run) { x += o % w; y += Math.floor(o / w); } x /= run.length; y /= run.length; let at = run[0], d = Infinity; for (const o of run) { const q = (o % w - x) ** 2 + (Math.floor(o / w) - y) ** 2; if (q < d) { d = q; at = o; } } return { id, x: at % w, y: Math.floor(at / w), dots: all[id] }; }).filter(Boolean);
}
/** one car -> [{ png, marks: [{ word, colour, x, y }] }]; list: carParts' answer; show: the makers' names on every piece of these parts instead of the things' words. A part with one thing has the part's word; the
 *  cockpit and the steering wheel have theirs in the outer pictures and open into their things in their own */
function drawCar(file, list0, { size: [w, h], show, bounds, near, stops, hide = [] }) {
  const said = new Map(), alone = (p, l) => (['trim', 'engine'].includes(p.key) && l.thingWord !== p.word ? `${p.word}: ${l.thingWord}` : p.word); for (const p of list0) { const all = [...new Set(p.looks.map((l) => l.thing))]; for (const l of p.looks) for (const n of l.pieces) said.set(n, { part: p.key, partWord: p.word, word: all.length > 1 ? l.thingWord : alone(p, l), colour: shade(COLOUR[p.key], all.indexOf(l.thing)) }); }
  const keyOf = (n) => (said.has(n) ? said.get(n).part : null);
  const b = fs.readFileSync(file), model = readModel(b, path.basename(file)), list = model.meshes.filter((m) => keyOf(m.name) && !hide.includes(keyOf(m.name))), out = [];
  for (const q of stops || views(bounds, w, h, near)) {
    const pass = (meshes) => { const V = view(q, w, h, FOV), names = [], marked = []; V.ids = new Int32Array(w * h).fill(-1); const idOf = (m) => { const k = keyOf(m.name), s = said.get(m.name), inside = CABIN.includes(k); if (show ? !show.includes(k) : !!q.cabin && !inside) return -1; const word = show ? m.name : inside && !q.cabin ? s.partWord : s.word, id = `${k}|${word}`; let i = names.indexOf(id); if (i < 0) { i = names.push(id) - 1; marked.push({ word, colour: ink(s.colour) }); } return i; };
      for (const m of meshes) draw(b, model, m, V, { paint: (n) => said.get(n.name).colour, idOf }); for (let i = 0; i < V.depth.length; i++) if (V.depth[i] === 0) V.rgb.set(GROUND, 3 * i); V.marked = marked; return V; };
    const V = pass(q.open ? list.filter((m) => !OPEN.includes(keyOf(m.name))) : list);
    if (q.open) { const W = pass(list); for (let i = 0; i < V.rgb.length; i++) V.rgb[i] = 0.84 * V.rgb[i] + 0.16 * W.rgb[i]; }
    out.push({ png: png(V), marks: marks(V, V.marked.length).filter((m) => m.dots > 12).map((m) => ({ ...V.marked[m.id], x: m.x, y: m.y })) });
  }
  return out;
}
/** rows: [{ name, pictures }] -> one jpg, a car after another, three pictures beside each other, the words in the margin beside each picture with a line to what they name */
function sheet(rows, to, [w, h]) {
  const dir = fs.mkdtempSync(path.join(path.dirname(to), 'sheet-')), ask = { to, w, h, rows: rows.map((r, i) => ({ name: r.name, pictures: r.pictures.map((p, k) => { const file = path.join(dir, `${i}-${k}.png`); fs.writeFileSync(file, p.png); return { file, marks: p.marks }; }) })) };
  try { fs.writeFileSync(path.join(dir, 'ask.json'), JSON.stringify(ask)); const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'words.ps1'), path.join(dir, 'ask.json')], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw refuse('the sheet could not be drawn: ' + (r.stderr || r.error)); return r.stdout.trim(); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
module.exports = { COLOUR, shade, views, marks, drawCar, sheet };
