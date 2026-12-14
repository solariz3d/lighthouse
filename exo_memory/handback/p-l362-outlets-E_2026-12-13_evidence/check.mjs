// the path the world takes, in node: readCar -> mergeByMaterial (parts) -> the glow mesh's run -> outletsOf; against the author's commented positions
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url), APP = process.env.APP;
const { readCar, mergeByMaterial, assemblyOf } = require(APP + '/home/world/kn5car.js');
const { readCoords, nozzlesOf, outletsOf } = await import('file:///' + APP + '/home/world/themes/turbine.js');
const CARS = path.join(process.env.AC_ROOT, 'content', 'cars');
const ui = (d) => { try { return fs.readFileSync(path.join(CARS, d, 'ui', 'ui_car.json'), 'utf8'); } catch (e) { return ''; } };
const ids = fs.readdirSync(CARS).filter((d) => (/t180/i.test(d) || /t-?180/i.test(ui(d))) && !(process.env.EXCLUDE && new RegExp(process.env.EXCLUDE, 'i').test(d))).sort();
const ref = fs.readFileSync('commented.txt', 'utf8').trim().split('\n').slice(0, 8).map((l) => l.split(',').map(Number));
for (const i of (process.env.IDS || '0,1,3,5,7,9,13').split(',').map(Number)) {
  const dir = path.join(CARS, ids[i]), k = fs.readdirSync(dir).filter((f) => /\.kn5$/i.test(f) && f.toLowerCase() !== 'collider.kn5');
  const car = readCar(fs.readFileSync(path.join(dir, k[0]))), m = mergeByMaterial(car.meshes, assemblyOf(car).tagOf);
  const c = readCoords(fs.readFileSync(path.join(dir, 'extension', 'car_coordinates.lua'), 'utf8')), noz = nozzlesOf(c);
  const applies = !!c.glowMesh && noz.length && noz.every((n) => n.fallback === true);
  let o = []; for (const g of m.groups) { const pt = g.parts.find((x) => x.name === c.glowMesh); if (pt) { o = outletsOf(g.positions, g.indices, pt.i0, pt.ni); break; } }
  console.log(`id ${i}: file nozzles ${noz.length} (fallback ${noz.filter((n) => n.fallback === true).length}), glow mesh found, mouths ${o.length}, rule applies ${applies && o.length >= 2}`);
  if (i === 5) for (const n of o) { const near = Math.min(...ref.map((r) => Math.hypot(r[0] - n.p[0], r[1] - n.p[1], r[2] - n.p[2])));
    console.log('   p', n.p.map((x) => x.toFixed(3)).join(','), 'd', n.d.map((x) => x.toFixed(2)).join(','), 'r', n.r.toFixed(3), 'to the author\'s nearest', near.toFixed(3), 'm'); }
}
