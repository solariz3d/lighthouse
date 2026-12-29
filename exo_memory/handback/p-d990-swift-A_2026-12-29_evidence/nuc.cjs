'use strict';
// node nuc.cjs <checkout> <map with its meshes in the models> <model> : each paint's meshes: how many throw a shade in the model, how many the settings take it off, see-through, distances, and the flat ones (roofs, water)
const fs = require('node:fs'), path = require('node:path'); const [, , checkout, dir, file] = process.argv;
const { openModel } = require(path.join(checkout, 'src/export/worldcarry.js')), S = require(path.join(checkout, 'src/export/worldstream.js'));
const b = fs.readFileSync(path.join(dir, file)), M = openModel(b), off = S.shadelessBy(fs.readFileSync(path.join(dir, 'extension/ext_config.ini'), 'utf8')), by = new Map();
for (const m of M.meshes) { const n = M.materials[m.material]; if (!by.has(n)) by.set(n, []); by.get(n).push(m); }
console.log('paint: meshes | shade in model | settings take it off | see-through | shown | from..to');
for (const [n, l] of by) console.log(`${n}: ${l.length} | ${l.filter((m) => m.shade).length} | ${off(n) ? 'YES' : 'no'} | ${l.filter((m) => m.clear).length} | ${l.filter((m) => m.shown && m.drawn).length} | ${Math.min(...l.map((m) => m.from))}..${Math.max(...l.map((m) => m.to))}`);
console.log('\nflat pieces over 100 m2 whose points are level within 1.5 m:');
for (const m of M.meshes) { if (!m.shown || !m.drawn) continue; let a = [1e9, 1e9, 1e9], z = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.points; i++) for (let k = 0; k < 3; k++) { const v = b.readFloatLE(m.pointsAt + 44 * i + 4 * k); if (v < a[k]) a[k] = v; if (v > z[k]) z[k] = v; } const w = z[0] - a[0], d = z[2] - a[2]; if (z[1] - a[1] < 1.5 && w * d > 100 && /water|glass|glow|window|painted|metal|mirror|steel/.test(M.materials[m.material])) console.log(`  ${M.materials[m.material]} ${m.name} at ${a.map(Math.round)} to ${z.map(Math.round)}, seen ${m.from}..${m.to}, shade ${m.shade ? 1 : 0}`); }
