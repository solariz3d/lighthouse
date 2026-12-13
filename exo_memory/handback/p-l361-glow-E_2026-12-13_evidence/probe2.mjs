import fs from 'fs'; import path from 'path';
const { readCoords, nozzlesOf } = await import('file:///C:/consonance-scratch/e-l361-glow/wt/app/home/world/themes/turbine.js');
const CARS = path.join(process.env.AC_ROOT, 'content', 'cars');
const ui = (d) => { try { return fs.readFileSync(path.join(CARS, d, 'ui', 'ui_car.json'), 'utf8'); } catch (e) { return ''; } };
const all = fs.readdirSync(CARS).filter((d) => /t180/i.test(d) || /t-?180/i.test(ui(d))).sort();
all.forEach((id, i) => { const bench = /t180/i.test(id) && !/[car-masked]/i.test(id);
  const f = path.join(CARS, id, 'extension', 'car_coordinates.lua'), ext = path.join(CARS, id, 'extension');
  if (!fs.existsSync(f)) return console.log(i, bench ? 'bench' : 'NOT-bench', 'NO car_coordinates.lua; extension files:', fs.existsSync(ext) ? fs.readdirSync(ext).length : 'no dir');
  try { const c = readCoords(fs.readFileSync(f, 'utf8')); console.log(i, bench ? 'bench' : 'NOT-bench', 'turbines', Object.keys(c.turbines).length, 'exhaust groups', Object.keys(c.exhausts).length, 'nozzles', nozzlesOf(c).length, 'flame', !!c.flame); }
  catch (e) { console.log(i, bench ? 'bench' : 'NOT-bench', 'ERR', e.message); } });
