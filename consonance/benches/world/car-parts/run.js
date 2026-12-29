'use strict';
/* car-parts: WHICH PIECES OF A CAR DOES EACH PART IN PAINT HOLD? Cars are read only; no game, no browser.
 * Paint makes a part of a picture and all that wears it (app/home/paint/job.js, partsOf). Here every piece is given its kind by where it hangs in the car's
 * own tree: under a wheel's dummy, a corner's, the steering wheel's; what hangs under none is told by its name, else it is the body.
 * A part is MIXED when it holds more than one kind. A piece is one mesh; what its maker made as one mesh cannot be told apart here. */
const fs = require('fs'), path = require('path');
const { refuse } = require('../../lib/tree.js');

const NAMED = [[/driver|helmet|glove|racesuit/i, 'driver'], [/tyre|tire/i, 'wheels'], [/susp|damper|shock|wishbone|strut|upright|jack/i, 'suspension'], [/turbine|engine|exhaust|jet|afterburn|nozzle/i, 'engine'], [/light|lamp|led(?![a-z])|bulb|reflector/i, 'lamps'], [/glass|windshield|windscreen|visor|canopy/i, 'glass'], [/cockpit|seat|dash|interior|gauge|pedal|shifter|belt|harness|display|mirror/i, 'cockpit']];
/** the kind of a piece: its place in the tree first, its own names after it, nearest name first */
function kindOf(mesh, tag) {
  const segs = String(mesh.path || '').split('/').concat(mesh.name || '');
  if (segs.some((s) => /^STEER_/i.test(s))) return 'steering wheel'; if (tag >= 1 && tag <= 4) return 'wheels'; if (tag >= 5) return 'suspension';
  for (let i = segs.length - 1; i > 0; i--) if (!/\.fbx/i.test(segs[i])) for (const [k, w] of NAMED) if (k.test(segs[i])) return w; return 'body';
}
/** a piece's name as its maker gave it, without corner, number and the exporter's tail */
const pieceName = (m) => (m.name || '').replace(/_SUB\d+$/i, '').replace(/[._ ]?(LF|RF|LR|RR)$/i, '').replace(/[._]\d+$/, '') || '(no name)';

function carsIn(folder, only) {
  const root = path.resolve(folder); if (!fs.existsSync(root)) throw refuse('no such folder: ' + root); const like = new RegExp(only || '.');
  const biggest = (d) => fs.readdirSync(d).filter((f) => /\.kn5$/i.test(f) && !/collider/i.test(f)).map((f) => path.join(d, f)).sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
  const list = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && like.test(d.name)).map((d) => ({ name: d.name, file: biggest(path.join(root, d.name)) })).filter((c) => c.file);
  if (!list.length) throw refuse(`no car in ${root} is called like ${only || 'anything'}`); return list;
}
/** -> { parts: [{ key, picture, materials, kinds: { kind: triangles }, pieces: { kind: { name: triangles } }, mixed }], bare: triangles that wear no picture } */
function partsOf(car, K, by) {
  const tagOf = K.assemblyOf(car).tagOf, parts = new Map(); let bare = 0;
  for (const m of car.meshes) {
    if (!m.visible) continue; const mat = car.materials[m.material], n = m.indices.length / 3, worn = K.shownPictures(mat), one = worn.find((s) => s.slot === 'txDetail') || worn.find((s) => s.slot === 'txDiffuse'); if (!one) { bare += n; continue; }
    const kind = kindOf(m, tagOf(m)), pic = one.texture.toLowerCase(), key = by === 'material' ? mat.name : by === 'piece' ? `${kind}: ${pic}` : pic; if (!parts.has(key)) parts.set(key, { key, picture: pic, materials: new Set(), kinds: {}, pieces: {} });
    const p = parts.get(key), nm = pieceName(m); p.materials.add(mat.name); p.kinds[kind] = (p.kinds[kind] || 0) + n; const q = (p.pieces[kind] ??= {}); q[nm] = (q[nm] || 0) + n;
  }
  return { parts: [...parts.values()].map((p) => ({ ...p, materials: [...p.materials], mixed: Object.keys(p.kinds).length > 1 })), bare };
}
/** the names Paint shows, by the checkout's own rule; none where the checkout has no such rule */
function namer(checkout) {
  const f = path.join(checkout, 'app/home/paint/mode.js'); if (!fs.existsSync(f)) return () => ''; const src = fs.readFileSync(f, 'utf8'), at = src.search(/^const PARTS = /m), fn = src.search(/^function partWords/m); if (at < 0 || fn < 0) return () => '';
  const line = (i) => src.slice(i, src.indexOf('\n', i)); return new Function(`${line(at)}\n${line(fn)}\nreturn partWords;`)();
}
async function run({ inputs, out, log }) {
  const checkout = path.resolve(inputs.checkout), f = path.join(checkout, 'app/home/world/kn5car.js'); if (!fs.existsSync(f)) throw refuse(`${checkout} has no app/home/world/kn5car.js`);
  const K = require(f), wordOf = namer(checkout), all = [], text = []; let bad = 0;
  for (const c of carsIn(inputs.cars, inputs.only)) {
    const r = partsOf(K.readCar(new Uint8Array(fs.readFileSync(c.file))), K, inputs.by || 'picture'), said = {}; for (const p of r.parts) { p.shown = wordOf({ body: false, materials: p.materials }); if (p.shown) said[p.shown] = (said[p.shown] || 0) + 1; }
    const mixed = r.parts.filter((p) => p.mixed), twice = Object.entries(said).filter(([, n]) => n > 1).map(([w, n]) => `${w} x${n}`); bad += mixed.length; all.push({ car: c.name, ...r, twice });
    const head = `${c.name}: ${r.parts.length} parts, ${mixed.length} mixed${twice.length ? '; the same name: ' + twice.join(', ') : ''}${r.bare ? `; ${r.bare} triangles with no part` : ''}`; log(head); text.push('', head);
    for (const p of (inputs.show === 'all' ? r.parts : mixed)) { text.push(`  ${p.mixed ? 'MIXED' : '     '} ${p.shown ? `"${p.shown}" ` : ''}${p.key}  (${p.materials.join(', ')})`);
      for (const [k, q] of Object.entries(p.pieces)) { const names = Object.entries(q).sort((a, b) => b[1] - a[1]); text.push(`          ${k}: ${names.slice(0, 8).map(([n, t]) => `${n} ${t}`).join(', ')}${names.length > 8 ? `, and ${names.length - 8} more` : ''}`); } }
  }
  const sum = `${all.length} cars, ${bad} mixed parts on ${all.filter((c) => c.parts.some((p) => p.mixed)).length} of them`; log(sum); text.unshift(sum);
  fs.writeFileSync(path.join(out, 'car-parts.txt'), text.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'car-parts.json'), JSON.stringify(all, null, 1)); return bad ? 1 : 0;
}
module.exports = { run, partsOf, kindOf, pieceName, leftIn: () => [] };
