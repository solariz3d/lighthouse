'use strict';
/* car-parts: WHAT IS EACH PIECE OF A CAR IN PAINT, and which parts share a picture? Cars are read only; no game, no browser.
 * The list is the checkout's own (src/paint/parts.js), no rule of this bench's: what it says is what Paint does. A piece is one mesh; what its maker made as one mesh cannot be told apart.
 * A FAULT is a shown piece that is in no part or in two, or a name two shown pieces of one car share: a skin's file could not tell them apart. */
const fs = require('fs'), path = require('path');
const { refuse } = require('../../lib/tree.js');

/** a piece's name as its maker gave it, without corner, number and the exporter's tail */
const pieceName = (n) => (n || '').replace(/_SUB\d+$/i, '').replace(/[._ ]?(LF|RF|LR|RR)$/i, '').replace(/[._]\d+$/, '') || '(no name)';

function carsIn(folder, only) {
  const root = path.resolve(folder); if (!fs.existsSync(root)) throw refuse('no such folder: ' + root); const like = new RegExp(only || '.');
  const biggest = (d) => fs.readdirSync(d).filter((f) => /\.kn5$/i.test(f) && !/collider/i.test(f)).map((f) => path.join(d, f)).sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
  const list = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && like.test(d.name)).map((d) => ({ name: d.name, file: biggest(path.join(root, d.name)) })).filter((c) => c.file);
  if (!list.length) throw refuse(`no car in ${root} is called like ${only || 'anything'}`); return list;
}
const boxOf = (list) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const m of list) for (let i = 0; i < m.positions.length; i++) { const a = i % 3, v = m.positions[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } return { lo, hi }; }, middle = (list) => { const b = boxOf(list); return b.lo.map((v, a) => (v + b.hi[a]) / 2); };
/** what is wrong with a car's list: a line each */
function faults(car, list) {
  const said = new Map(), out = []; for (const p of list) for (const l of p.looks) for (const n of l.pieces) said.set(n, [...(said.get(n) || []), p.word]);
  const shown = new Map(); for (const m of car.meshes) if (m.visible) shown.set(m.name, (shown.get(m.name) || 0) + 1);
  for (const [n, k] of shown) { if (k > 1) out.push(`${k} pieces are called ${n}`); const w = said.get(n) || []; if (!w.length) out.push(`${n} is in no part`); else if (w.length !== k) out.push(`${n} is in ${w.length} looks: ${w.join(', ')}`); } return out;
}
async function run({ inputs, out, log }) {
  const checkout = path.resolve(inputs.checkout), K = path.join(checkout, 'app/home/world/kn5car.js'), P = path.join(checkout, 'src/paint/parts.js'); for (const f of [K, P]) if (!fs.existsSync(f)) throw refuse(`${checkout} has no ${path.relative(checkout, f).replace(/\\/g, '/')}`);
  const { readCar } = require(K), { carParts, PARTS } = require(P), word = new Map(PARTS), all = [], text = [], rows = []; let bad = 0, shared = 0, pieces = 0;
  const size = /^(\d+)x(\d+)$/.exec(inputs.size || '1000x620'); if (!size || size[1] > 4000 || size[2] > 4000) throw refuse('size: such as 1000x620'); const named = (inputs.sheet || 'no') === 'no' || inputs.sheet === 'parts' ? null : inputs.sheet.split(',').map((s) => s.trim()); if (named) for (const s of named) if (!word.has(s)) throw refuse(`sheet: no, parts, or some of: ${[...word.keys()].join(', ')}`);
  for (const c of carsIn(inputs.cars, inputs.only)) {
    const car = readCar(new Uint8Array(fs.readFileSync(c.file))), list = carParts(car), wrong = faults(car, list), looks = list.flatMap((p) => p.looks), things = list.reduce((s, p) => s + new Set(p.looks.map((l) => l.thing)).size, 0), both = looks.filter((l) => l.picture && !l.alone), n = looks.reduce((s, l) => s + l.pieces.length, 0); bad += wrong.length; shared += both.length; pieces += n; all.push({ car: c.name, parts: list, faults: wrong });
    const head = `${c.name}: ${n} pieces in ${list.length} parts and ${things} things, ${both.length} of ${looks.length} looks share their picture with another part${wrong.length ? `; ${wrong.length} FAULTS: ${wrong.slice(0, 4).join('; ')}` : ''}`; log(head); text.push('', head);
    for (const p of list) { const at = p.looks.filter((l) => inputs.show !== 'shared' || (l.picture && !l.alone)); if (!at.length) continue; text.push(`  ${p.word}`);
      let thing = null; for (const l of at) { if (l.thing !== thing) text.push(`    ${l.thingWord}`); thing = l.thing; const names = [...new Set(l.pieces.map(pieceName))]; text.push(`      ${l.picture && !l.alone ? 'SHARED ' : ''}${l.material}, ${l.picture || 'no picture'}: ${names.slice(0, 12).join(', ')}${names.length > 12 ? `, and ${names.length - 12} more` : ''}`); } }
    if ((inputs.sheet || 'no') !== 'no') { const S = require('./sheet.js'), shown = car.meshes.filter((m) => m.visible), of = (key) => { const own = new Set(list.filter((p) => p.key === key).flatMap((p) => p.looks.flatMap((l) => l.pieces))); return shown.filter((m) => own.has(m.name)); }, tyres = of('tyres').filter((m) => { const b = boxOf([m]); return b.lo[0] > 0 && b.lo[2] > 0; }), cab = of('steering wheel').length ? of('steering wheel') : of('cockpit');
      rows.push({ name: c.name, pictures: S.drawCar(c.file, list, { size: [+size[1], +size[2]], show: named, bounds: boxOf(shown), near: { wheel: tyres.length ? middle(tyres) : null, cabin: cab.length ? middle(cab) : null }, hide: (inputs.without || '').split(',').map((s) => s.trim()).filter(Boolean) }) }); }
  }
  const sum = `${all.length} cars, ${pieces} pieces, ${shared} looks that share their picture with another part, ${bad} faults`; log(sum); text.unshift(sum);
  fs.writeFileSync(path.join(out, 'car-parts.txt'), text.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'car-parts.json'), JSON.stringify(all, null, 1));
  if (rows.length) { const S = require('./sheet.js'), at = [+size[1], +size[2]]; log(`${path.join(out, 'sheet.jpg')}: ${S.sheet(rows, path.join(out, 'sheet.jpg'), at)}`); if (inputs.each === 'yes') { fs.mkdirSync(path.join(out, 'cars'), { recursive: true }); for (const r of rows) S.sheet([r], path.join(out, 'cars', `${r.name}.jpg`), at); } }
  return bad ? 1 : 0;
}
module.exports = { run, faults, pieceName, leftIn: () => [] };
