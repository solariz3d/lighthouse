// node probe.mjs <builder repo root>   read-only: loads outside/network.js, areas/plan.js, land.js and land.bin, prints figures.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import zlib from 'node:zlib';
const root = process.argv[2]; if (!root) throw new Error('give the repo root');
const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
const NET = await imp('app/home/world/outside/network.js'), PLAN = await imp('app/home/world/areas/plan.js'), LAND = await imp('app/home/world/outside/land.js');
const zb = zlib.gunzipSync(fs.readFileSync(path.join(root, 'app/home/world/outside/land.bin')));
const land = LAND.parseLand(zb.buffer.slice(zb.byteOffset, zb.byteOffset + zb.byteLength));
const { AREAS: A, toWorld } = PLAN;
const own = (name, pts) => pts.map(([x, z]) => toWorld(A[name], x, z));
// JOINS copied from hub/roads_joins.js (that file imports the GPU library, so it is not loaded here)
const JOINS = [
  { name: 'out of the tower gate', w: 8.4, kind: 'paved', join: true, p: NET.curve(own('solartower', [[0, 1432], [0, 1450], [6, 1464], [22, 1471], [52, 1473.5], [96, 1475.5]]), 4) },
  { name: 'through the tower gate', w: 11, kind: 'paved', join: true, p: NET.curve(own('solartower', [[0, 1424], [0, 1455], [-0.5, 1486]]), 4) },
  { name: 'before the tower gate', w: 11, kind: 'dirt', join: true, p: NET.curve(own('solartower', [[60, 1476], [30, 1481], [2, 1483], [-22, 1478], [-34, 1464], [-30, 1448]]), 4) },
];
const ROADS = [...NET.ROADS, ...JOINS];
const lerp = (a, b, t) => a + (b - a) * t, D = 180 / Math.PI;
const pct = (arr, q) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
const f = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : String(v));

// resample a line every `step` m: [{s,x,z,y?}]
function resample(R, step = 2) {
  const S = NET.runs(R.p), L = S[S.length - 1], n = Math.max(2, Math.round(L / step)), out = []; let i = 0;
  for (let k = 0; k <= n; k++) { const u = L * k / n; while (i < R.p.length - 2 && S[i + 1] < u) i++; const t = (u - S[i]) / (S[i + 1] - S[i] || 1);
    out.push({ s: u, x: lerp(R.p[i][0], R.p[i + 1][0], t), z: lerp(R.p[i][1], R.p[i + 1][1], t), own: R.y ? lerp(R.y[i], R.y[i + 1], t) : null }); }
  return { pts: out, L };
}
const bridgesOf = (R) => NET.BRIDGES.filter((b) => b.road === R.name);
const whereIs = ([x, z]) => { const r = Math.hypot(x, z), a = Math.atan2(z, x) * D; let best = null; for (const p of Object.values(A)) { const d = Math.hypot(x - p.x, z - p.z); if (!best || d < best.d) best = { d, n: p.name }; } return `r ${f(r)} m, bearing ${f(a)} deg (${f(x)}, ${f(z)}); nearest area ${best.n} ${f(best.d)} m`; };

const rows = [], allBend = [], allGrade = [], byKind = {};
const straightRuns = [];
for (const R of ROADS) {
  const { pts, L } = resample(R, 2), n = pts.length, closed = !!R.closed, decks = bridgesOf(R);
  // heading by piece, then the bend as the mean turn over 12 m each way (as roadside/lay.js `bend`)
  const H = []; for (let i = 0; i + 1 < n; i++) { let a = Math.atan2(pts[i + 1].z - pts[i].z, pts[i + 1].x - pts[i].x); if (H.length) a -= Math.round((a - H[H.length - 1]) / (2 * Math.PI)) * 2 * Math.PI; H.push(a); }
  const W = 6;   // 6 pieces of 2 m = 12 m
  const bend = []; for (let i = 0; i < n; i++) { let a = i - W, b = i + W; if (!closed) { a = Math.max(0, a); b = Math.min(n - 2, b); } const ha = closed ? H[((a % (n - 1)) + (n - 1)) % (n - 1)] + Math.floor(a / (n - 1)) * (H[n - 2] - H[0] + (H[0] - H[n - 2] > 0 ? 0 : 0)) : H[a], hb = closed ? H[((b % (n - 1)) + (n - 1)) % (n - 1)] : H[b];
    let d = hb - ha; if (closed) d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; const len = (b - a) * (L / (n - 1)); bend.push(len > 0 ? d / len : 0); }
  const rad = bend.map((b) => 1 / Math.max(1e-9, Math.abs(b)));
  // heights: its own where it has them, else the baked land under its middle plus the 0.15 m the ground lies under a road; on a bridge the deck
  const y = pts.map((q) => { const d = decks.find((b) => q.s >= b.from && q.s <= b.to); if (q.own !== null) return q.own; if (d) return d.deck; return land.at(q.x, q.z) + 0.15; });
  // grade over 20 m (10 pieces)
  const G = 10, grade = []; for (let i = 0; i + G < n; i++) grade.push((y[i + G] - y[i]) / (pts[i + G].s - pts[i].s));
  let up = 0, down = 0; for (let i = G; i < n; i += G) { const d = y[i] - y[i - G]; if (d > 0) up += d; else down -= d; }
  const absG = grade.map(Math.abs), worstI = absG.indexOf(Math.max(...absG)), minR = Math.min(...rad), minI = rad.indexOf(minR);
  // longest straight: a run where the radius stays over 1000 m
  let run = 0, best = 0; for (let i = 0; i < n; i++) { if (rad[i] > 1000) { run += L / (n - 1); if (run > best) best = run; } else run = 0; }
  straightRuns.push([best, R.name]);
  if (!R.join) { for (let i = 0; i < n - 1; i++) allBend.push([rad[i], L / (n - 1), R.name]); for (const g of absG) allGrade.push(g); }
  byKind[R.kind] = (byKind[R.kind] || 0) + (R.join ? 0 : L);
  rows.push({ name: R.name, kind: R.kind, w: R.w, L, closed, wall: !!R.wall, ditch: R.ditch || '', ownY: !!R.y, join: !!R.join, bridges: decks.length, ylo: Math.min(...y), yhi: Math.max(...y), y0: y[0], y1: y[n - 1], up, down, worst: absG[worstI] || 0, worstAt: pts[worstI] ? pts[worstI].s : 0, p90g: pct(absG, 0.9), medg: pct(absG, 0.5), minR, minAt: pts[minI].s, medR: pct(rad, 0.5), straight: best, from: R.p[0], to: R.p[R.p.length - 1], pts, y, rad });
}
console.log('## ROADS: ' + NET.ROADS.length + ' in network.js, ' + JOINS.length + ' joins');
console.log('name | kind | w | length m | closed | own heights | wall | ditch | bridges | y from | y to | y low | y high | climb up | down | steepest % (20 m) | at m | median % | tightest R m | at m | median R | longest straight m');
for (const r of rows) console.log([r.name + (r.join ? ' (JOIN)' : ''), r.kind, r.w, f(r.L), r.closed ? 'yes' : '', r.ownY ? 'yes' : '', r.wall ? 'yes' : '', r.ditch, r.bridges, f(r.y0, 1), f(r.y1, 1), f(r.ylo, 1), f(r.yhi, 1), f(r.up, 1), f(r.down, 1), f(100 * r.worst, 1), f(r.worstAt), f(100 * r.medg, 1), f(r.minR, 1), f(r.minAt), f(Math.min(r.medR, 99999)), f(r.straight)].join(' | '));
console.log('\n## ENDS');
for (const r of rows) console.log(`${r.name}: from ${whereIs(r.from)}  ->  to ${whereIs(r.to)}`);
const total = rows.filter((r) => !r.join).reduce((s, r) => s + r.L, 0);
console.log('\n## TOTALS'); console.log('all roads (no joins) m:', f(total), 'by kind:', JSON.stringify(Object.fromEntries(Object.entries(byKind).map(([k, v]) => [k, Math.round(v)]))));
const byW = {}; for (const r of rows) if (!r.join) byW[r.w] = (byW[r.w] || 0) + r.L; console.log('by width m:', JSON.stringify(Object.fromEntries(Object.entries(byW).map(([k, v]) => [k, Math.round(v)]))));
// the librarian's ranks (loop/map_roads_by_rank_2026-12-24.md)
const RANK = (n) => (['the drive', 'round the fountain', 'the round place'].includes(n) ? '0 entrance' : ['up the river', 'down the river', 'the town\'s main street', 'rim road', 'the tower way'].includes(n) ? '1 artery' : ['the narrow way'].includes(n) ? '3 far out' : ['gate track', 'to the solar farm', 'to the dwellings', 'behind the stands'].includes(n) ? 'dirt' : '2 off the arteries');
const byRank = {}; for (const r of rows) if (!r.join) byRank[RANK(r.name)] = (byRank[RANK(r.name)] || 0) + r.L; console.log('by rank (map_roads_by_rank):', JSON.stringify(Object.fromEntries(Object.entries(byRank).map(([k, v]) => [k, Math.round(v)]))));
// radii, by length
const lenAll = allBend.reduce((s, b) => s + b[1], 0), share = (lo, hi) => 100 * allBend.filter((b) => b[0] >= lo && b[0] < hi).reduce((s, b) => s + b[1], 0) / lenAll;
const sortedR = [...allBend].sort((a, b) => a[0] - b[0]); let acc = 0, med = NaN; for (const b of sortedR) { acc += b[1]; if (acc >= lenAll / 2) { med = b[0]; break; } }
console.log(`radius by length of road (12 m each way mean): smallest ${f(sortedR[0][0], 1)} m on ${sortedR[0][2]}; median ${f(med)} m; under 30 m ${f(share(0, 30), 1)} %; 30-100 ${f(share(30, 100), 1)} %; 100-300 ${f(share(100, 300), 1)} %; 300-1000 ${f(share(300, 1000), 1)} %; over 1000 (straight) ${f(share(1000, Infinity), 1)} %`);
// the same leaving out the closed circles and the town grid
straightRuns.sort((a, b) => b[0] - a[0]); console.log('longest straights (R > 1000 m):', straightRuns.slice(0, 8).map(([l, n]) => `${n} ${f(l)} m`).join('; '));
const gs = (lo, hi) => 100 * allGrade.filter((g) => g >= lo && g < hi).length / allGrade.length;
console.log(`grades (20 m windows, all roads): median ${f(100 * pct(allGrade, 0.5), 2)} %; p90 ${f(100 * pct(allGrade, 0.9), 1)} %; p99 ${f(100 * pct(allGrade, 0.99), 1)} %; max ${f(100 * Math.max(...allGrade), 1)} %; under 2 % ${f(gs(0, 0.02), 1)} %; 2-5 % ${f(gs(0.02, 0.05), 1)} %; 5-8 % ${f(gs(0.05, 0.08), 1)} %; 8-10 % ${f(gs(0.08, 0.10), 1)} %; over 10 % ${f(gs(0.10, 9), 1)} %`);

// ---- junctions ----
const segD = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(x - a.x - dx * t, z - a.z - dz * t), a.s + (b.s - a.s) * t]; };
const nearOn = (r, x, z) => { let best = [1e9, 0]; for (let i = 0; i + 1 < r.pts.length; i++) { const d = segD(x, z, r.pts[i], r.pts[i + 1]); if (d[0] < best[0]) best = d; } return best; };
const hits = [];   // { x, z, items: [{ road, s, end }] }
for (let a = 0; a < rows.length; a++) for (let b = 0; b < rows.length; b++) { if (a === b) continue; const ra = rows[a], rb = rows[b];
  // an open end of a on b's tar
  if (!ra.closed) for (const [e, s] of [[ra.from, 0], [ra.to, ra.L]]) { const [d, sb] = nearOn(rb, e[0], e[1]); if (d < rb.w / 2 + 3) hits.push({ x: e[0], z: e[1], a: ra, sa: s, enda: true, b: rb, sb, endb: !rb.closed && (sb < rb.w / 2 + 3 || sb > rb.L - rb.w / 2 - 3) }); }
  if (a < b) for (const c of NET.crossings(ra.pts.map((q) => [q.x, q.z]), rb.pts.map((q) => [q.x, q.z]))) hits.push({ x: c.at[0], z: c.at[1], a: ra, sa: c.s, enda: !ra.closed && (c.s < ra.w / 2 + 3 || c.s > ra.L - ra.w / 2 - 3), b: rb, sb: c.t, endb: !rb.closed && (c.t < rb.w / 2 + 3 || c.t > rb.L - rb.w / 2 - 3), sin: c.sin }); }
const nodes = []; for (const h of hits) { let n = nodes.find((q) => Math.hypot(q.x - h.x, q.z - h.z) < 25); if (!n) { n = { x: h.x, z: h.z, arms: new Map() }; nodes.push(n); }
  for (const [r, s, end] of [[h.a, h.sa, h.enda], [h.b, h.sb, h.endb]]) { const o = n.arms.get(r.name); if (!o) n.arms.set(r.name, { r, s, end }); else if (end) o.end = true; } }
// heading of a road at s
const headAt = (r, s) => { const i = Math.min(r.pts.length - 2, Math.max(0, Math.round(s / r.L * (r.pts.length - 1)) - 1)), j = Math.min(r.pts.length - 1, i + 3); return Math.atan2(r.pts[j].z - r.pts[i].z, r.pts[j].x - r.pts[i].x); };
console.log('\n## JUNCTIONS');
const kinds = {}; const edgesAt = new Map();
nodes.forEach((n, k) => { let deg = 0; const names = []; for (const [name, o] of n.arms) { deg += o.end ? 1 : 2; names.push(`${name}${o.end ? ' (ends here, at ' + f(o.s) + ' m)' : ' (through, at ' + f(o.s) + ' m)'}`); if (!edgesAt.has(name)) edgesAt.set(name, []); edgesAt.get(name).push({ s: o.s, k }); }
  let kind = deg === 3 ? 'three-way' : deg === 4 ? 'four-way' : deg === 2 ? 'end to end' : deg + '-way';
  if (deg === 3) { const arms = [...n.arms.values()], thr = arms.find((o) => !o.end), end = arms.find((o) => o.end); if (thr && end) { let d = Math.abs(headAt(thr.r, thr.s) - headAt(end.r, end.s)) * D % 180; if (d > 90) d = 180 - d; kind = d > 60 ? `T (meets at ${f(d)} deg)` : `Y (meets at ${f(d)} deg)`; } }
  if ([...n.arms.values()].some((o) => o.r.closed)) kind += ', on a closed ring';
  const key = kind.replace(/ \(meets.*?\)/, ''); kinds[key] = (kinds[key] || 0) + 1;
  console.log(`J${k + 1} at (${f(n.x)}, ${f(n.z)}) r ${f(Math.hypot(n.x, n.z))}: ${kind}: ${names.join(' + ')}`); });
console.log('junction counts:', JSON.stringify(kinds), 'total', nodes.length);
// dead ends: an open end with no junction within reach
console.log('\n## DEAD ENDS (an open end that touches no other road)'); let dead = 0; const extraNodes = [];
for (const r of rows) { if (r.closed) continue; for (const [e, s] of [[r.from, 0], [r.to, r.L]]) { const at = nodes.findIndex((n) => Math.hypot(n.x - e[0], n.z - e[1]) < 30 && n.arms.has(r.name)); if (at < 0) { dead++; console.log(`${r.name}, ${s ? 'far' : 'near'} end: ${whereIs(e)}`); extraNodes.push({ name: r.name, s }); } } }
console.log('dead ends:', dead);
// loops: independent cycles = E - V + C
let V = nodes.length + extraNodes.length, E = 0; const parent = Array.from({ length: V }, (_, i) => i), find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i]))), join = (a, b) => { parent[find(a)] = find(b); };
extraNodes.forEach((d, i) => { if (!edgesAt.has(d.name)) edgesAt.set(d.name, []); edgesAt.get(d.name).push({ s: d.s, k: nodes.length + i }); });
for (const r of rows) { const list = (edgesAt.get(r.name) || []).sort((a, b) => a.s - b.s); if (!list.length) { console.log('  (stands alone: ' + r.name + ')'); V++; parent.push(V - 1); if (r.closed) E++; continue; }
  for (let i = 0; i + 1 < list.length; i++) { if (list[i].k !== list[i + 1].k) { E++; join(list[i].k, list[i + 1].k); } } if (r.closed) { E++; join(list[0].k, list[list.length - 1].k); } }
const comps = new Set(parent.map((_, i) => find(i))).size; console.log(`\n## GRAPH: nodes ${V}, edges ${E}, connected parts ${comps}, independent loops ${E - V + comps}`);

// ---- roads close to each other without joining ----
console.log('\n## THE MOUNTAIN ROAD\'S LEGS: least plan distance between two of its points more than 90 m apart along it');
{ const r = rows.find((q) => q.name === 'the mountain road'); let best = [1e9]; const gaps = []; for (let i = 0; i < r.pts.length; i += 3) { let m = [1e9]; for (let j = 0; j < r.pts.length; j += 3) { if (Math.abs(r.pts[i].s - r.pts[j].s) < 90) continue; const d = Math.hypot(r.pts[i].x - r.pts[j].x, r.pts[i].z - r.pts[j].z); if (d < m[0]) m = [d, r.pts[i].s, r.pts[j].s, Math.abs(r.y[i] - r.y[j])]; } if (m[0] < 1e9) gaps.push(m); if (m[0] < best[0]) best = m; }
  console.log(`least ${f(best[0], 1)} m (at ${f(best[1])} m and ${f(best[2])} m along, ${f(best[3], 1)} m apart in height); share of its length with another leg within 40 m: ${f(100 * gaps.filter((g) => g[0] < 40).length / gaps.length)} %, within 60 m: ${f(100 * gaps.filter((g) => g[0] < 60).length / gaps.length)} %`);
  const worst = gaps.filter((g) => g[0] < 80).map((g) => [g[3] / Math.max(0.1, g[0] - r.w), g]).sort((a, b) => b[0] - a[0])[0]; if (worst) console.log(`steepest face needed between two legs (height gap over plan distance less the road's width): ${f(worst[0], 2)} up to 1 across = ${f(Math.atan(worst[0]) * D)} deg, at ${f(worst[1][1])} m / ${f(worst[1][2])} m, ${f(worst[1][0], 1)} m apart, ${f(worst[1][3], 1)} m in height`); }

// ---- the land across a road: height against the road's own, by metres out from the tar's edge ----
console.log('\n## THE LAND BESIDE A ROAD, as baked (land.bin): ground minus the road\'s middle, by metres out from the tar\'s edge; both sides, every 10 m along, bridges and 40 m round junctions left out');
const OUTS = [-1, 0, 1, 2, 3, 4, 6, 8, 12, 16, 24, 34, 50];
const groups = { 'plain roads (no wall, no heights of their own)': (r) => !r.wall && !r.ownY && !r.join, 'the mountain road': (r) => r.wall, 'rim road': (r) => r.name === 'rim road', 'up + down the river': (r) => /the river/.test(r.name) };
for (const [label, pick] of Object.entries(groups)) { const cols = OUTS.map(() => []), slopes = OUTS.map(() => []);
  for (const r of rows.filter(pick)) { const decks = bridgesOf(r); for (let i = 5; i + 5 < r.pts.length; i += 5) { const q = r.pts[i]; if (decks.some((b) => q.s > b.from - 30 && q.s < b.to + 30)) continue; if (nodes.some((n) => Math.hypot(n.x - q.x, n.z - q.z) < 40)) continue;
    const a = r.pts[i - 1], b = r.pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l, mid = land.at(q.x, q.z);
    for (const side of [1, -1]) { let prev = null; OUTS.forEach((o, k) => { const v = side * (r.w / 2 + o), h = land.at(q.x + nx * v, q.z + nz * v) - mid; cols[k].push(h); if (prev !== null) slopes[k].push(Math.abs(h - prev) / (o - OUTS[k - 1])); prev = h; }); } } }
  console.log(label + ` (${cols[0].length} half sections)`);
  console.log('  out m      : ' + OUTS.map((o) => String(o).padStart(7)).join(''));
  console.log('  median |dh|: ' + cols.map((c) => f(pct(c.map(Math.abs), 0.5), 2).padStart(7)).join(''));
  console.log('  p90 |dh|   : ' + cols.map((c) => f(pct(c.map(Math.abs), 0.9), 2).padStart(7)).join(''));
  console.log('  p99 |dh|   : ' + cols.map((c) => f(pct(c.map(Math.abs), 0.99), 2).padStart(7)).join(''));
  console.log('  p90 slope to here (rise/run): ' + slopes.map((c) => (c.length ? f(pct(c, 0.9), 2) : '-').padStart(7)).join(''));
  console.log('  max slope to here           : ' + slopes.map((c) => (c.length ? f(Math.max(...c), 2) : '-').padStart(7)).join(''));
}
// crossfall: the land under the tar's two edges against its middle
{ const d = []; for (const r of rows.filter((q) => !q.join)) for (let i = 5; i + 5 < r.pts.length; i += 5) { const q = r.pts[i], a = r.pts[i - 1], b = r.pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l, v = r.w / 2; if (bridgesOf(r).some((bb) => q.s > bb.from - 30 && q.s < bb.to + 30)) continue; d.push(Math.abs(land.at(q.x + nx * v, q.z + nz * v) - land.at(q.x - nx * v, q.z - nz * v)) / r.w); }
  console.log(`\n## CROSSFALL of the baked bed, edge to edge over the width: median ${f(100 * pct(d, 0.5), 2)} %, p90 ${f(100 * pct(d, 0.9), 2)} %, p99 ${f(100 * pct(d, 0.99), 1)} %`); }

// ---- the tiles ----
const tc = {}; for (const t of land.tiles) tc[t.step] = (tc[t.step] || 0) + 1; console.log('\n## TILES', JSON.stringify(tc), 'total', land.tiles.length);
{ const st = {}; let tot = 0; for (const r of rows.filter((q) => !q.join)) for (const q of r.pts) { const X = q.x, Z = q.z; const t = land.tiles.find((t) => X >= t.x0 && X < t.x0 + t.size && Z >= t.z0 && Z < t.z0 + t.size); if (t) { st[t.step] = (st[t.step] || 0) + 2; tot += 2; } } console.log('metres of road centre line by the step of the tile under it:', JSON.stringify(st), 'of', tot); }
console.log('\n## BRIDGES'); for (const b of NET.BRIDGES) console.log(`${b.road}: from ${f(b.from)} to ${f(b.to)} m (${f(b.to - b.from)} m long), deck ${f(b.deck, 2)} m, at (${f(b.at[0])}, ${f(b.at[1])})`);
console.log('\n## DITCHES'); for (const d of NET.DITCHES) { const L = NET.runs(d.p.map((q) => [q[0], q[2]])); console.log(`${d.road}: ${f(L[L.length - 1])} m, w ${d.w}, y ${f(d.p[0][1], 2)} -> ${f(d.p[d.p.length - 1][1], 2)}`); }
console.log('\n## FLATS'); for (const q of NET.FLATS) console.log(`${q.name}: ${q.w} x ${q.d} m at (${f(q.x)}, ${f(q.z)}), y ${q.y}, blend ${q.blend}`);
{ const L = NET.runs(NET.RIVER.p.map((q) => [q[0], q[2]])); console.log(`\n## RIVER: ${f(L[L.length - 1])} m, level ${NET.RIVER.p[0][1]} -> ${NET.RIVER.p[NET.RIVER.p.length - 1][1]}, half width ${f(Math.min(...NET.RIVER.half), 1)}..${f(Math.max(...NET.RIVER.half), 1)}, bed ${f(Math.min(...NET.RIVER.bed), 1)}..${f(Math.max(...NET.RIVER.bed), 1)}, valley ${f(Math.min(...NET.RIVER.valley))}..${f(Math.max(...NET.RIVER.valley))}`); }
console.log('points per road in network.js:', NET.ROADS.map((r) => `${r.name} ${r.p.length}`).join('; '));

// ---- second pass: finer buckets, true straights, ends by what they stand on, the graph without the three joins ----
console.log('\n## SECOND PASS');
{ const B = [[0, 30], [30, 100], [100, 300], [300, 1000], [1000, 2000], [2000, 5000], [5000, Infinity]];
  for (const [label, pick] of [['all 32', () => true], ['all but the rim road', (n) => n !== 'rim road'], ['all but the rim road, the town grid, the ways in and the three rings', (n) => n !== 'rim road' && !/^town,|way in|fountain|round place/.test(n)]]) {
    const list = allBend.filter((b) => pick(b[2])), tot = list.reduce((s, b) => s + b[1], 0); console.log(`${label} (${f(tot)} m): ` + B.map(([lo, hi]) => `${lo}-${hi === Infinity ? 'up' : hi} m: ${f(100 * list.filter((b) => b[0] >= lo && b[0] < hi).reduce((s, b) => s + b[1], 0) / tot, 1)} %`).join('; ')); }
  const out = []; for (const r of rows) { if (r.join) continue; const d = r.L / (r.pts.length - 1); let run = 0, best = 0; for (const R of r.rad) { if (R > 5000) { run += d; if (run > best) best = run; } else run = 0; } out.push([best, r.name]); } out.sort((a, b) => b[0] - a[0]); console.log('longest true straights (R > 5000 m): ' + out.slice(0, 10).map(([l, n]) => `${n} ${f(l)} m`).join('; '));
  // corners: runs with R < 100 m, their turn in degrees
  for (const r of rows) { if (r.join || r.closed) continue; const d = r.L / (r.pts.length - 1); const cs = []; let c = null; r.rad.forEach((R, i) => { if (R < 100) { if (!c) c = { from: r.pts[i].s, turn: 0, min: R }; c.turn += d / R; c.min = Math.min(c.min, R); c.to = r.pts[i].s; } else if (c) { cs.push(c); c = null; } }); if (c) cs.push(c); if (cs.length) console.log(`  corners under R 100 on ${r.name}: ` + cs.map((q) => `${f(q.from)}-${f(q.to)} m: ${f(q.turn * D)} deg, least R ${f(q.min, 1)}`).join('; ')); } }
{ const { toLocal, outside } = PLAN; console.log('ends, by what they stand on:'); for (const r of rows) { if (r.closed) continue; for (const [e, s] of [[r.from, 0], [r.to, r.L]]) { if (nodes.some((n) => Math.hypot(n.x - e[0], n.z - e[1]) < 30 && n.arms.has(r.name))) continue;
    const flat = NET.FLATS.find((q) => outside({ x: 0, z: 0, w: q.w, d: q.d }, ...toLocal(q, e[0], e[1])) < 8), area = Object.values(A).find((p) => outside(p.footprint, ...toLocal(p, e[0], e[1])) < 30), pad = Object.values(A).find((p) => p.pads.some((g) => outside(g, ...toLocal(p, e[0], e[1])) < 8));
    console.log(`  ${r.name} ${s ? 'far' : 'near'} end: ${flat ? 'on the flat "' + flat.name + '"' : pad ? 'on a pad of ' + pad.name : area ? 'inside the footprint of ' + area.name : Math.hypot(...e) < 60 ? 'at the hub gate' : 'on open ground'}`); } } }
{ const r = rows.find((q) => q.name === 'the mountain road'); const d = r.L / (r.pts.length - 1); const hp = []; let c = null; r.rad.forEach((R, i) => { if (R < 30) { if (!c) c = { from: r.pts[i].s, y0: r.y[i] }; c.to = r.pts[i].s; c.y1 = r.y[i]; } else if (c) { hp.push(c); c = null; } }); console.log('mountain road hairpins (R < 30): ' + hp.map((q) => `${f(q.from)}-${f(q.to)} m, grade through it ${f(100 * (q.y1 - q.y0) / Math.max(1, q.to - q.from), 1)} %`).join('; '));
  let prev = 0; const legs = []; for (const q of [...hp, { from: r.L, to: r.L }]) { const i0 = Math.round(prev / d), i1 = Math.min(r.pts.length - 1, Math.round(q.from / d)); legs.push(`${f(q.from - prev)} m at ${f(100 * (r.y[i1] - r.y[i0]) / Math.max(1, q.from - prev), 1)} %`); prev = q.to; } console.log('legs between them: ' + legs.join('; ')); }
