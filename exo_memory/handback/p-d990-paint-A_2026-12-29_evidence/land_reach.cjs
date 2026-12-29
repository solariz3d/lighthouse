'use strict';
// node land_reach.cjs <checkout> <a map laid with --way script> <Echo's stops.json> : which steps of the land wear which paint, and the MB of points each place holds when the land alone is seen farther (its stretch L; all else 1.5)
const fs = require('node:fs'), path = require('node:path'), [, , co, dir, stopsAt] = process.argv, C = require(path.join(co, 'src/export/worldcarry.js')), { KEEP, AHEAD } = C.rules();
const raw = fs.readFileSync(path.join(dir, 'extension/carry/carry.list')), T = new Float32Array(new Uint8Array(raw).buffer), [, nf, n] = T, o = 3 + 3 * nf, paint = new Map();
for (const f of fs.readdirSync(dir).filter((x) => /^land_\d\.kn5$/.test(x))) { const M = C.openModel(fs.readFileSync(path.join(dir, f))); for (const m of M.meshes) if (m.name.startsWith('CARRIES_')) paint.set(+m.name.slice(8), M.materials[m.material]); }
const P = []; for (let i = 0; i < n; i++) { const r = T.subarray(o + 10 * i, o + 10 * i + 10); P.push({ x: r[0], y: r[1], z: r[2], from: r[3], to: r[4], tris: r[7] / 3, land: r[9] % 16 >= 8, paint: paint.get(r[8]) }); }
const F = []; for (let k = 0; k < nf; k++) F.push({ p: P.slice(T[3 + 3 * k], T[3 + 3 * k] + T[4 + 3 * k]), bytes: T[5 + 3 * k] });
const by = new Map(); for (const p of P) if (p.land) { const k = `${Math.round(p.from / 100) * 100}..${Math.round(p.to / 100) * 100} ${p.paint.replace(/^land_\d_/, '')}`, e = by.get(k) || [0, 0]; e[0]++; e[1] += p.tris; by.set(k, e); }
console.log('steps of the land by paint:'); for (const [k, e] of [...by].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]))) console.log(`  ${k}: ${e[0]} pieces, ${(e[1] / 1e6).toFixed(2)} million triangles`);
const stops = JSON.parse(fs.readFileSync(stopsAt, 'utf8')).filter((s) => s.eye).map((s) => [s.name, s.eye]), start = JSON.parse(fs.readFileSync(path.join(dir, 'start.json'), 'utf8')), eyes = new Map([['seat', [start.x, start.y + 1, start.z]], ...stops]);
const held = (e, L, room) => { let b = 0; for (const f of F) { let r = Infinity; for (const p of f.p) { const s = p.land ? L : 1.5, d = Math.hypot(p.x - e[0], p.y - e[1], p.z - e[2]), g = d < p.from * s ? p.from * s - d : d >= p.to * s ? d - p.to * s : 0; if (g < r) r = g; } if (r <= room) b += f.bytes; } return b / 1e6; };
const drawn = (e, L) => P.reduce((t, p) => { const s = p.land ? L : 1.5, d = Math.hypot(p.x - e[0], p.y - e[1], p.z - e[2]); return t + (d >= p.from * s && d < p.to * s ? p.tris : 0); }, 0) / 1e6;
const Ls = [1.5, 2, 2.5, 3, 4]; console.log(`\nMB of points held (what is wanted within ${AHEAD} m), and in brackets million triangles standing all round, for the land's stretch ${Ls.join(', ')}`);
for (const [name, e] of eyes) console.log(`  ${name.padEnd(12)} ${Ls.map((L) => `${Math.round(held(e, L, AHEAD))} (${drawn(e, L).toFixed(1)})`).join('   ')}`);
