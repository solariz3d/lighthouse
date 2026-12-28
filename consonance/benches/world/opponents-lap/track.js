'use strict';
/* One track, in a process of its own: the road's cross-sections as the exporter reads them, the driving line as it writes it, and the opponent's rule over both (the checkout's src/export/opponentlap.js). */
const fs = require('fs');
const path = require('path');
const STEEPEST = 70 * Math.PI / 180, STEP = 2;   // steeper across than this the stand-in, which looks down from above, cannot judge; the exporter's own step along the road, m

/** The road as the stand-in wants it, from cross-sections right to left ({ P: [[x, y, z]] }): its middle seen from above, its width there, and how high it is so far to the right of that middle. */
function roadOf(secs) {
  const n = secs.length, mid = (P) => P[(P.length - 1) / 2], rows = secs.map(({ P }, i) => {
    const a = mid(secs[(i - 1 + n) % n].P), b = mid(secs[(i + 1) % n].P), l = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l, c = mid(P);
    const row = P.map((q) => [(q[0] - c[0]) * -uz + (q[2] - c[2]) * ux, q[1]]).reverse(), k = (row.length - 1) / 2; let lo = k, hi = k;
    while (lo > 0 && row[lo - 1][0] < row[lo][0] && Math.abs(row[lo - 1][1] - row[lo][1]) < Math.tan(STEEPEST) * (row[lo][0] - row[lo - 1][0])) lo--;
    while (hi < row.length - 1 && row[hi + 1][0] > row[hi][0] && Math.abs(row[hi + 1][1] - row[hi][1]) < Math.tan(STEEPEST) * (row[hi + 1][0] - row[hi][0])) hi++;
    const at = (row[lo][0] + row[hi][0]) / 2; return { p: [c[0] - uz * at, c[2] + ux * at], w: row[hi][0] - row[lo][0], row: row.slice(lo, hi + 1).map(([v, y]) => [v - at, y]), cut: lo > 0 || hi < row.length - 1 };
  });
  const tar = (i, v) => { const r = rows[i].row; let a = 0, b = r.length - 1; if (v <= r[0][0]) return r[0][1]; if (v >= r[b][0]) return r[b][1]; while (b - a > 1) { const m = (a + b) >> 1; if (r[m][0] <= v) a = m; else b = m; } return r[a][1] + (r[b][1] - r[a][1]) * (v - r[a][0]) / (r[b][0] - r[a][0]); };
  return { road: { p: rows.map((r) => r.p), w: rows.map((r) => r.w), tar }, cut: rows.filter((r) => r.cut).length / n };
}
/** how far the line is from the road's face at worst, up or down */
function apart(road, line) {
  let worst = 0, i = 0; const n = road.p.length;
  for (let k = 0; k < line.x.length; k++) { let d = Infinity, at = 0; for (let q = k ? i - 5 : 0; q < (k ? i + 25 : n); q++) { const j = ((q % n) + n) % n, e = Math.hypot(road.p[j][0] - line.x[k], road.p[j][1] - line.z[k]); if (e < d) { d = e; at = j; } } i = at; const a = road.p[(i - 1 + n) % n], b = road.p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = ((line.x[k] - road.p[i][0]) * -(b[1] - a[1]) + (line.z[k] - road.p[i][1]) * (b[0] - a[0])) / l; worst = Math.max(worst, Math.abs(v) > road.w[i] / 2 ? Infinity : Math.abs(road.tar(i, v) - line.y[k])); }
  return worst;
}
/** The same lap begun `share` of the way round. */
function begunAt(share, road, line) {
  const turn = (l) => { const k = Math.round(l.length * share) % l.length; return [...l.slice(k), ...l.slice(0, k)]; }, n = road.p.length, k = Math.round(n * share) % n;
  return { road: { p: turn(road.p), w: turn(road.w), tar: (i, v) => road.tar((i + k) % n, v) }, line: Object.fromEntries(Object.entries(line).map(([q, l]) => [q, turn(l)])) };
}
/** every driver, seed, pressing and beginning: one lap each, its places told in metres from the line's first point */
function laps(lapOf, road, line, { skill, luck, hold, starts }) {
  const n = line.x.length, s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(line.x[i] - line.x[i - 1], line.y[i] - line.y[i - 1], line.z[i] - line.z[i - 1])); const all = s[n - 1] + Math.hypot(line.x[0] - line.x[n - 1], line.y[0] - line.y[n - 1], line.z[0] - line.z[n - 1]), rows = [];
  for (let b = 0; b < starts; b++) { const share = b / starts, g = begunAt(share, road, line), from = s[Math.round(n * share) % n], home = (q) => ({ ...q, at: Math.round((q.at + from) % all) });
    for (const h of hold) for (const k of skill) for (const u of luck) { const l = lapOf(g.road, g.line, { skill: k, hold: h, luck: u }); rows.push({ skill: k, luck: u, hold: h, begun: Math.round(from), round: l.round, stood: l.stood, time: l.time, top: l.top, off: l.off.map(home), flights: l.flights.filter((f) => f.high > 0.6).map(home) }); } }
  return { rows, length: all };
}
const roomFor = (layout, cars) => (cars ? { ...layout, grid: { ...layout.grid, count: cars }, pits: { ...layout.pits, count: cars } } : layout);
function work({ checkout, file, folder, set, cars }) {
  const T = (f) => require(path.join(checkout, f)), D = T('src/core/document.js'), AD = T('src/core/adapter.js'), FW = T('src/export/fromwords.js'), AI = T('src/export/ailine.js'), { lapOf } = T('src/export/opponentlap.js');
  const doc = D.parse(fs.readFileSync(file, 'utf8')); if (!doc.closed) return { why: 'it does not close into a lap' };
  const segs = AD.toSegments(doc), { path: p } = AD.toPath(doc, { step: STEP }), { dsn, secs } = FW._internal.aiInput(segs, p); if (dsn.stations.some((q) => q.gapNext)) return { why: 'its road has a gap, which the stand-in does not judge' };
  const steep = Math.acos(Math.min(...secs.map((q) => q.N[(q.N.length - 1) / 2][1]))); if (steep > STEEPEST) return { why: `it leans ${(steep * 180 / Math.PI).toFixed(0)} degrees, steeper than the stand-in can judge` };
  let bytes = null, refused = null, dir = null;
  if (folder) {
    const start = { pos: doc.start.pos.slice(), theta: doc.start.heading, p: doc.start.pitch }, lift = (q) => AD.offsetPath(doc, segs, q), name = path.basename(file).replace(/\..*$/, '').replace(/[^a-z0-9]+/gi, ' ').trim();
    try { const r = FW.exportSegments(segs, { name, via: 'opponents-lap', liftPath: lift, start }, { outDir: folder, markers: roomFor(T('app/core/coreshell.js').startLayout(segs, lift, start), cars) }); dir = r.folders[0].dir; const at = path.join(dir, 'ai', 'fast_lane.ai'); if (!fs.existsSync(at)) return { dir, why: 'it is written without a driving line: the road goes vertical' }; bytes = fs.readFileSync(at); }
    catch (e) { if (!e.code) throw e; refused = `${e.code}: ${String(e.message).slice(0, 300)}`; }
  }
  if (!bytes) { try { bytes = AI.encodeAiLine(AI.generateAiLine(dsn, secs, { mode: 'floor', DS: STEP })); } catch (e) { if (e.code !== 'VERTICAL_TANGENT') throw e; return { why: 'it has no driving line: the road goes vertical' }; } }
  const l = AI.readAiLine(bytes), of = (f) => l.extra.map((e) => e[f]), line = { x: l.points.map((q) => q.pos[0]), y: l.points.map((q) => q.pos[1]), z: l.points.map((q) => q.pos[2]), left: of('sideLeft'), right: of('sideRight'), up: l.extra.map((e) => [e.nx, e.ny, e.nz]) };
  const { road, cut } = roadOf(secs), lies = apart(road, line); if (lies > 0.6) throw new Error(`the line lies ${lies.toFixed(2)} m from the road it is judged over`); const r = laps(lapOf, road, line, set);
  return { ...r, dir, refused, steep: steep * 180 / Math.PI, cut, wide: [Math.min(...road.w), Math.max(...road.w)] };
}
module.exports = { roadOf, apart, begunAt, laps, work };
if (require.main === module) { const j = JSON.parse(process.argv[2]); let r; try { r = work(j); } catch (e) { r = { broke: String((e && e.stack) || e) }; } fs.writeFileSync(j.answer, JSON.stringify(r)); }
