// O L365 7b REDESIGN (addendum 5): the hub circuit as a T-180 lap, built of short corpus-sized words (sweep 2°, turn 7°, tight ≤ 30°, straights
// ≤ 224 m but the grid's), stepped corners, a grade held between corners and changed only inside the tights (slow; never a crest at speed),
// a 450° spiral round the Showroom climbing past its floors and over its own entry, and the jump kept.
//   node design2.cjs [--open] [--export]
'use strict';
const fs = require('fs');
const R = 'C:/consonance-scratch/o-l365/wt/';
const D = require(R + 'src/doc/index.js'), V = require(R + 'src/doc/vocab.js'), G = require(R + 'src/doc/grammar.js');
const { closeLoop } = require(R + 'src/doc/connector.js'), { buildPath } = require(R + 'src/geom/index.js'), FW = require(R + 'src/export/fromwords.js');
const DEG = Math.PI / 180, NAME = 'Showroom Circuit', WIDTH = 33, EASE = 0.3;
const env = (k, d) => (process.env[k] != null ? +process.env[k] : d);
const RAD = { sweep: 800, turn: 296, tight: 102 };
// ── the words: each { w, dir, deg, R?, len?, dp (pitch change across it, deg) } ──
const W = [];
let grade = 0;                                          // the pitch the road holds now (deg)
const straight = (len) => W.push({ w: 'straight', dir: 'L', deg: 0, len, dp: 0 });
const corner = (dir, deg, o = {}) => {                  // o: { R (tight radius), to (grade after, deg), tail (pitch change only in the last n middle words), via + head (a grade held between) }
  const mid = [], edge = deg > 40 ? [['sweep', 2], ['turn', 7], ['turn', 7]] : [['sweep', 2]];
  const e = edge.reduce((a, x) => a + x[1], 0), rest = deg - 2 * e;
  if (deg > 40) { const n = Math.ceil(rest / 30 - 1e-9); for (let i = 0; i < n; i++) mid.push(['tight', rest / n, o.R || RAD.tight]); }
  else { const n = Math.max(1, Math.ceil(rest / 8 - 1e-9)); for (let i = 0; i < n; i++) mid.push(['turn', rest / n]); }
  const to = o.to != null ? o.to : grade, dps = mid.map(() => 0), k = Math.min(mid.length, o.tail || mid.length);
  const from = o.via != null ? o.via : grade, h = o.via != null ? Math.min(mid.length - k, o.head || 1) : 0;   // via: a grade reached over the first `head` middle words, held, then `to` over the tail
  for (let i = 0; i < h; i++) dps[i] = (from - grade) / h;
  for (let i = mid.length - k; i < mid.length; i++) dps[i] = (to - from) / k;
  edge.forEach(([w, a]) => W.push({ w, dir, deg: a, dp: 0 }));
  mid.forEach(([w, a, r], i) => W.push({ w, dir, deg: a, R: r, dp: dps[i] }));
  edge.slice().reverse().forEach(([w, a]) => W.push({ w, dir, deg: a, dp: 0 }));
  grade = to;
};
const jump = (drop) => { if (grade !== 0) throw new Error('a jump takes off level here'); W.push({ w: 'jump', drop }); grade = -2; };   // it lands at its default land, -2°
// ── the lap ──
const LA = env('LA', 164.9279), LB = env('LB', 213.1579), GZ = env('GZ', -1.1025), GY = env('GY', -0.9538);
straight(200);                                           // the grid straight (the one allowed over 224 m): the line, the grid, the pits
corner('L', 90, { to: 0 });                             // into the car park's road, starting to climb
straight(120);
corner('L', 450, { R: 110, via: env('SV', 2), head: 1, to: -3, tail: 1 });           // THE SHOWROOM SPIRAL: 450° round the building at R 110, climbing at 2.5°, over its own entry
straight(160);
corner('R', 50, { to: -3 });
straight(100);
corner('L', 80, { to: -3 });
straight(140);
corner('R', 70, { to: 0 });
straight(200); jump(env('JD', 6)); straight(200);
corner('L', 120, { to: 5 });
straight(100);
corner('R', 60, { to: 5 });
straight(120);
corner('L', 90, { to: GZ });
straight(140);
corner('L', 60, { to: GZ });
straight(80);
corner('R', 40, { to: 0 });
straight(env('LC', 120));
corner('L', env('LD', 50), { to: 0 });
straight(LB); corner('R', env('SD', 5.5), { to: 0 }); straight(env('LM', 72)); corner('L', env('SD', 5.5), { to: 0 });                                          // home: one jog south-east, down to the grid
corner('L', 54, { to: GY }); straight(LA); corner('R', 54, { to: 0 }); straight(60);
// ── build the document ──
let d = D.createDoc(NAME); const joins = [];
for (const p of W) {
  const sug = G.suggestNext(d, V.GRAMMAR, 8), share = sug.suggestions.find((s) => s.word === p.w); if (sug.after) joins.push([sug.after, p.w, share ? share.share : 0]);
  if (p.w === 'jump') { d = D.appendWord(d, 'jump', { handles: { drop: p.drop } }); continue; }
  const h = { width: WIDTH };
  if (p.w === 'straight') h.length = p.len;
  else { const r = p.R || RAD[p.w]; h.turn = (p.dir === 'L' ? 1 : -1) * p.deg * DEG; h.length = p.deg * DEG * r / (1 - EASE); }
  if (p.dp) h.climb = p.dp * DEG;
  d = D.appendWord(d, p.w, { dir: p.dir, font: 'bowl', handles: h });
}
const open = d, OPEN = process.argv.includes('--open');
{ const Pp = buildPath(D.resolve(open).segments, { step: 2, closed: false }), e = Pp.samples[Pp.samples.length - 1]; console.log('open end', e.pos.map((v) => v.toFixed(3)).join(','), 'T', e.T.map((v) => v.toFixed(5)).join(','), 'len', Pp.lengthM.toFixed(0)); }
const cl = OPEN ? null : closeLoop(open, { speedKmh: 460, radii: [250, 500, 1000, 2000] });
if (cl && !cl.candidates.length) { console.error('closeLoop:', cl.reason); process.exit(1); }
if (cl) cl.candidates.slice(0, 3).forEach((c, i) => console.log('cand', i, c.lengthM.toFixed(0), 'R', c.R, 'red', c.red, 'maxG', c.maxG.toFixed(1)));
const best = cl ? cl.candidates[0] : { doc: open, words: [], maxG: 0, red: null }, doc = best.doc;
const segs = D.resolve({ ...doc, closed: false }).segments, P = buildPath(segs, { step: 2, closed: !OPEN }), S = P.samples;
const ys = S.map((s) => s.pos[1]);
const report = { name: NAME, lengthM: +P.lengthM.toFixed(1), words: doc.words.length, connector: best.words.map((w) => `${w.word} ${(w.handles.turn / DEG).toFixed(1)}° ${w.handles.length.toFixed(0)} m`), maxG: best.maxG, red: best.red, unseen: joins.filter((j) => j[2] === 0), yRange: [Math.min(...ys), Math.max(...ys)].map((v) => +v.toFixed(1)) };
fs.writeFileSync('report.json', JSON.stringify(report, null, 1)); console.log(JSON.stringify(report));
if (!OPEN) fs.writeFileSync('hub_circuit.t180b', D.serialize(doc));
// the plan (x right, z down), shade by height, the closing connector grey, a tick every 500 m
const xs = S.map((s) => s.pos[0]), zs = S.map((s) => s.pos[2]), x0 = Math.min(...xs) - 150, z0 = Math.min(...zs) - 150, span = Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0) + 150, N = 1000, k = N / span;
const img = Buffer.alloc(N * N * 3, 255), dot = (x, z, r, g, b, rad = 1) => { const i0 = Math.round((x - x0) * k), j0 = Math.round((z - z0) * k); for (let i = i0 - rad; i <= i0 + rad; i++) for (let j = j0 - rad; j <= j0 + rad; j++) if (i >= 0 && j >= 0 && i < N && j < N) { const o = (j * N + i) * 3; img[o] = b; img[o + 1] = g; img[o + 2] = r; } };
const openL = D.resolve(open).segments.reduce((a, g) => a + g.length, 0), yl = report.yRange;
S.forEach((s, i) => { const t = (s.pos[1] - yl[0]) / Math.max(1, yl[1] - yl[0]); if (s.s > openL) dot(s.pos[0], s.pos[2], 150, 150, 150, 2); else dot(s.pos[0], s.pos[2], Math.round(230 * t), 30, Math.round(230 * (1 - t)), 2); if (i % 250 === 0) dot(s.pos[0], s.pos[2], 0, 0, 0, 4); if (i === 0) dot(s.pos[0], s.pos[2], 0, 160, 0, 8); });
const hdr = Buffer.alloc(54); hdr.write('BM'); hdr.writeUInt32LE(54 + img.length, 2); hdr.writeUInt32LE(54, 10); hdr.writeUInt32LE(40, 14); hdr.writeInt32LE(N, 18); hdr.writeInt32LE(-N, 22); hdr.writeUInt16LE(1, 26); hdr.writeUInt16LE(24, 28); hdr.writeUInt32LE(img.length, 34);
fs.writeFileSync('plan.bmp', Buffer.concat([hdr, img]));
if (process.argv.includes('--export')) {
  const out = FW.exportTrack(doc, { outDir: 'C:/consonance-scratch/o-l365-track/r2/export' });
  fs.writeFileSync('export.json', JSON.stringify({ folders: out.folders.map((f) => f.dir), lengthM: out.lengthM, kn5Sha: out.kn5Sha, warnings: out.warnings }, null, 1)); console.log('exported', out.folders.map((f) => f.dir).join(', '), out.warnings.length, 'warnings');
}
