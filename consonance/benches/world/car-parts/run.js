'use strict';
/* car-parts: what is in a car's model, read by a checkout's own readers: every part with its material and the box it fills, or what the hub's rules (app/home/world/show/parts.js,
 * themes/turbine.js) find of its lamps, pipes and turbine mouths. No browser, no picture; the game is only read. */
const fs = require('fs'), path = require('path');
const { pathToFileURL } = require('url');
const { refuse } = require('../../lib/tree.js');
const at = (p) => p.map((x) => x.toFixed(2)).join(','), pattern = (s, what) => { try { return new RegExp(s, 'i'); } catch (e) { throw refuse('--' + what + ' is not a pattern: ' + e.message); } };
const boxOf = (p) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < p.length; i++) { const a = i % 3; if (p[i] < lo[a]) lo[a] = p[i]; if (p[i] > hi[a]) hi[a] = p[i]; } return { lo, hi }; };

async function run({ inputs, out, log }) {
  const world = path.join(inputs.checkout, 'app', 'home', 'world'), dir = path.join(inputs.game, 'content', 'cars'); if (!fs.existsSync(dir)) throw refuse('no content/cars in ' + inputs.game);
  const want = pattern(inputs.cars, 'cars'), leave = inputs.not ? pattern(inputs.not, 'not') : null, match = pattern(inputs.match, 'match');
  const K = require(path.join(world, 'kn5car.js')), use = (f) => { const p = path.join(world, f); if (!fs.existsSync(p)) throw refuse('this checkout has no ' + f + '; --say parts needs none'); return import(pathToFileURL(p).href); };
  const P = inputs.say === 'found' ? await use('show/parts.js') : null, T = P ? await use('themes/turbine.js') : null;
  const ids = fs.readdirSync(dir).filter((n) => want.test(n) && !(leave && leave.test(n)) && fs.statSync(path.join(dir, n)).isDirectory()); if (!ids.length) throw refuse('no car fits ' + inputs.cars);
  const cars = [], lines = []; let bad = 0;
  ids.forEach((id, n) => {
    const name = inputs.names === 'yes' ? id : 'car ' + (n + 1); lines.push('== ' + name);
    try {
      const files = fs.readdirSync(path.join(dir, id)).filter((f) => /\.kn5$/i.test(f) && !/collider/i.test(f)).map((f) => path.join(dir, id, f)).sort((a, b) => fs.statSync(b).size - fs.statSync(a).size); if (!files.length) throw new Error('no model');
      const car = K.readCar(fs.readFileSync(files[0]));
      if (!P) { const parts = car.meshes.filter((m) => m.visible && m.positions.length && (inputs.wheels === 'yes' || !/WHEEL_|SUSP_/i.test(m.path))).map((m) => ({ part: m.name, material: car.materials[m.material].name, points: m.positions.length / 3, ...boxOf(m.positions) })).filter((m) => match.test(m.part) || match.test(m.material));
        cars.push({ name, parts }); for (const m of parts) lines.push('  ' + m.part + ' | ' + m.material + ' | ' + m.points + ' | ' + m.lo.map((x, a) => x.toFixed(2) + '..' + m.hi[a].toFixed(2)).join(' ')); if (!parts.length) lines.push('  nothing that fits'); return; }
      const m = K.mergeByMaterial(car.meshes), groups = m.groups.map((g) => ({ name: car.materials[g.material].name, positions: g.positions, indices: g.indices, parts: g.parts })), shape = { groups, box: m.bounds, fwd: 1 };
      let coords = null; try { coords = T.readCoords(fs.readFileSync(path.join(dir, id, 'extension', 'car_coordinates.lua'), 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
      const mouths = (part) => { for (const g of groups) { const p = (g.parts || []).find((x) => x.name === part); if (p) return T.outletsOf(g.positions, g.indices, p.i0, p.ni); } return []; };
      const jets = T.jetsOf(coords, m.bounds, mouths).nozzles, lamps = P.clearOf(P.lampsOf(shape), jets.map((j) => j.p)), pipes = P.exhaustsOf(shape), row = (l) => at(l.p) + ' r' + (l.r || 0).toFixed(2);
      cars.push({ name, head: lamps.head ? lamps.head.lamps : null, tail: lamps.tail ? lamps.tail.lamps : null, pipes, jets });
      for (const end of ['head', 'tail']) lines.push('  ' + end + '  ' + (lamps[end] ? lamps[end].lamps.length + ' lamps, ' + lamps[end].tris.length / 9 + ' faces: ' + lamps[end].lamps.map(row).join(' | ') : 'NONE FOUND'));
      lines.push('  pipes ' + (pipes.length ? pipes.map(row).join(' | ') : 'none named; the fire comes from the turbine\'s mouths'), '  jets  ' + jets.map((j) => at(j.p) + (j.fallback ? ' (' + (j.fallback === true ? 'the turbine\'s place' : j.fallback) + ')' : '')).join(' | '));
    } catch (e) { bad++; cars.push({ name, failed: e.message }); lines.push('  COULD NOT BE READ: ' + e.message); }
  });
  fs.writeFileSync(path.join(out, 'car-parts.txt'), lines.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'car-parts.json'), JSON.stringify(cars, null, 1) + '\n');
  log(lines.join('\n')); return bad ? 1 : 0;
}
module.exports = { run, leftIn: () => [] };
