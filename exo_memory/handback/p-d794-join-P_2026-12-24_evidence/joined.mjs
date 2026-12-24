// node joined.mjs <tree before> <tree now> [his lines.json] [names, with commas]: is a joined land whole? Seconds, reads only.
//   moved    roads, pads and areas that stood before: did a line, a height or the ground under it move by more than 2 cm / 5 cm
//   ends     each road that is new or changed: what its two ends lie on, and the step in height there
//   his      each drawn line: how far it is from the nearest road, at most and on average
import { createRequire } from 'module'; import { pathToFileURL } from 'url'; import { readFileSync } from 'fs'; import path from 'path';
const [before, now, lines, names] = process.argv.slice(2); if (!now) { console.error('two trees, please'); process.exit(2); }
const open = async (t) => { const f = path.resolve(t), u = (p) => import(pathToFileURL(path.join(f, p)).href); return { N: await u('app/home/world/outside/network.js'), P: await u('app/home/world/areas/plan.js'), land: createRequire(path.join(f, 'x.js'))(path.join(f, 'app/test/landfile.js')).openedLand() }; };
const A = await open(before), B = await open(now), H = Math.hypot, f2 = (v) => v.toFixed(2);
const near = (p, x, z) => { let b = [1e9, 0]; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = H(x - ax - t * dx, z - az - t * dz); if (d < b[0]) b = [d, i - 1 + t]; } return b; };
const high = (r, k) => { const i = Math.min(r.p.length - 2, Math.floor(k)), t = k - i; return r.y ? r.y[i] + t * (r.y[i + 1] - r.y[i]) : null; };
const old = new Map(A.N.ROADS.map((r) => [r.name, r])), changed = []; let still = 0;
console.log(`tiles ${A.land.tiles.length} -> ${B.land.tiles.length}; roads ${A.N.ROADS.length} -> ${B.N.ROADS.length}`);
for (const r of B.N.ROADS) { const o = old.get(r.name); if (!o) { changed.push(r); continue; } old.delete(r.name);
  let line = 0, y = 0, g = 0, at = null; for (const [i, q] of r.p.entries()) { const [d, k] = near(o.p, q[0], q[1]); line = Math.max(line, d); if (r.y && o.y) y = Math.max(y, Math.abs(r.y[i] - high(o, k))); const e = Math.abs(A.land.at(q[0], q[1]) - B.land.at(q[0], q[1])); if (e > g) { g = e; at = q; } }
  const s = Math.max(...o.p.map((q) => near(r.p, q[0], q[1])[0])); line = Math.max(line, s);
  if (line > 0.02 || y > 0.02) changed.push(r); if (line > 0.02 || y > 0.02 || g > 0.05) console.log(`MOVED ${r.name}: line ${f2(line)}, height ${f2(y)}, ground ${f2(g)} at ${at && at.map((v) => v.toFixed(0))}`); else still++; }
console.log(`${still} roads stand as they did; gone: ${[...old.keys()].join(', ') || 'none'}`);
let pads = 0; const areas = Object.entries(B.P.AREAS).map(([name, a]) => ({ name, ...a, w: a.w || 120, d: a.d || 120 }));
for (const f of [...B.N.FLATS, ...areas]) { const a = A.N.FLATS.find((q) => q.name === f.name) || A.P.AREAS[f.name]; if (!a) { console.log(`new pad ${f.name}`); continue; } let g = 0; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const [x, z] = B.P.toWorld(f, i / 8 * f.w, j / 8 * f.d); g = Math.max(g, Math.abs(A.land.at(x, z) - B.land.at(x, z))); }
  if (g > 0.05 || H(a.x - f.x, a.z - f.z) > 0.02 || Math.abs((a.y || 0) - (f.y || 0)) > 0.02) console.log(`MOVED pad ${f.name}: ground ${f2(g)}`); else pads++; }
console.log(`${pads} pads and areas stand as they did`);
for (const r of changed) for (const [w, i] of [['begins', 0], ['ends', r.p.length - 1]]) { const [x, z] = r.p[i]; let b = null; for (const o of B.N.ROADS) if (o !== r) { const [d, k] = near(o.p, x, z); const off = d - o.w / 2; if (!b || off < b.off) b = { off, o, k }; } const h = r.y ? r.y[i] : B.land.at(x, z), oh = high(b.o, b.k) ?? B.land.at(x, z);
  console.log(`${r.name} ${w} ${b.off <= 0.5 ? 'on' : `${f2(b.off)} m short of`} ${b.o.name}, step ${f2(h - oh)}, ground under it ${f2(h - B.land.at(x, z))}  (${x.toFixed(0)}, ${z.toFixed(0)})`); }
if (lines) { const J = JSON.parse(readFileSync(lines, 'utf8')); for (const n of names ? names.split(',') : Object.keys(J)) { let m = 0, sum = 0, at = null; for (const q of J[n]) { const d = Math.min(...B.N.ROADS.map((r) => near(r.p, q[0], q[1])[0])); sum += d; if (d > m) { m = d; at = q; } } console.log(`his ${n}: ${f2(m)} m off at most (${at}), ${f2(sum / J[n].length)} on average, ${J[n].length} points`); } }
