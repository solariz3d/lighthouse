// O L365 7b (scratch): THE HUB CIRCUIT, a word document built with the builder's own vocabulary, closed by closeLoop, exported by fromwords.
//   node design.cjs [--export]   -> hub_circuit.t180b (the document), plan.bmp (the plan, the Showroom marked), report.json; --export writes the folder
'use strict';
const fs = require('fs'), path = require('path');
const R = 'C:/consonance-scratch/o-l365/wt/';
const D = require(R + 'src/doc/index.js'), V = require(R + 'src/doc/vocab.js'), G = require(R + 'src/doc/grammar.js');
const { closeLoop } = require(R + 'src/doc/connector.js'), { buildPath } = require(R + 'src/geom/index.js'), FW = require(R + 'src/export/fromwords.js');
const DEG = Math.PI / 180, NAME = 'Showroom Circuit';
// a road word: its class, direction, angle (deg) at a radius (m; the class median when left out), climb (deg of pitch change across it)
const word = (w, dir, deg, o = {}) => ({ w, dir, deg, ...o });
const STEP = (dir, deg, tightR, o = {}) => [word('sweep', dir, o.sw || 8), word('turn', dir, o.tu || 25, { climb: o.c1 }), word('tight', dir, deg, { R: tightR }), word('turn', dir, o.tu || 25, { climb: o.c2 }), word('sweep', dir, o.sw || 8)];
const LA = +(process.env.LA || 65.7053), LB = +(process.env.LB || 288.0518), LC = +(process.env.LC || -0.1101);
const WIDTH = 33;   // the real median width (research §brief: 33 m, 28-46); the builder's bowl family median is narrower
const JD = +(process.env.JD || 6);   // the jump's drop (m): its 3.2 g fall must land inside the 150 m landing search at the lap's take-off speed
const PLAN = [
  word('straight', 'L', 0, { len: 500 }),                                        // the main straight: the grid, the pits, the line; past the Showroom's open side
  ...STEP('L', 60, 110, { tu: 20, sw: 8, c1: 2.5, c2: -2.5 }),                   // THE SHOWROOM CORNER: the car park in its infield, climbing past the floors
  word('straight', 'L', 0, { len: 300 }), word('jump', 'L', 0, { drop: JD }), word('straight', 'L', 0, { len: 300, climb: 2 }),
  ...STEP('R', 30, 102, { tu: 15, sw: 6 }), word('straight', 'L', 0, { len: 120 }), ...STEP('L', 30, 102, { tu: 15, sw: 6 }),
  word('straight', 'L', 0, { len: 400 }),
  ...STEP('L', 40, 102, { tu: 25, c2: LC }),                                     // out of it onto the long grade
  word('straight', 'L', 0, { len: 2 * LB }),
  ...STEP('L', 30, 102, { tu: 20, c1: -LC }),
  word('straight', 'L', 0, { len: 400 }),
  ...STEP('R', 45, 102, { tu: 15, sw: 6 }), word('straight', 'L', 0, { len: 150 }), ...STEP('L', 15, 102, { tu: 10, sw: 5 }),
  word('straight', 'L', 0, { len: LA }),
  ...STEP('L', 46.3, 102, { tu: 20, sw: 4 }),                                     // the last corner onto the main straight
  word('straight', 'L', 0, { len: 150 }),
];
function build(plan) {
  let d = D.createDoc(NAME); const joins = [];
  for (const p of plan) {
    const sug = G.suggestNext(d, V.GRAMMAR, 8), share = sug.suggestions.find((s) => s.word === p.w); if (sug.after) joins.push([sug.after, p.w, share ? +share.share.toFixed(3) : 0]);
    if (p.w === 'jump') { d = D.appendWord(d, 'jump', { handles: { drop: p.drop } }); continue; }
    const body = D.defaultWord(p.w, { dir: p.dir, tempo: 'standard', font: 'bowl' }), h = { width: WIDTH };
    if (p.w === 'straight') { if (p.len) h.length = p.len; }
    else { const r = p.R || V.radiusOf(p.w, 'standard'), ease = body.handles.easeIn; h.turn = (p.dir === 'L' ? 1 : -1) * p.deg * DEG; h.length = Math.max(body.handles.length * 0 + (p.deg * DEG * r) / (1 - ease), 1); }
    if (p.climb) h.climb = p.climb * DEG;
    d = D.appendWord(d, p.w, { dir: p.dir, font: 'bowl', handles: h });
  }
  return { d, joins };
}
const { d: open, joins } = build(PLAN);
{ const r = D.resolve(open).segments, Pp = buildPath(r, { step: 2, closed: false }), e = Pp.samples[Pp.samples.length - 1]; console.log('open end', e.pos.map((v) => v.toFixed(3)).join(','), 'T', e.T.map((v) => v.toFixed(5)).join(','), 'len', Pp.lengthM.toFixed(0)); }
const OPEN = process.argv.includes('--open'), cl = OPEN ? null : closeLoop(open, { speedKmh: 460, radii: [250, 500, 1000, 2000] });
if (cl && !cl.candidates.length) { console.error('closeLoop:', cl.reason); process.exit(1); }
if (cl) cl.candidates.slice(0, 6).forEach((c, i) => console.log('cand', i, c.lengthM.toFixed(0), 'R', c.R, 'red', c.red, 'maxG', c.maxG.toFixed(1), c.words.map((w) => w.word + ' ' + (w.handles.turn / DEG).toFixed(0) + '/' + w.handles.length.toFixed(0)).join(' | ')));
const best = cl ? cl.candidates[0] : { doc: open, words: [], maxG: 0, red: null }, doc = best.doc;
const segs = D.resolve({ ...doc, closed: false }).segments, P = buildPath(segs, { step: 2, closed: !OPEN });
// the plan and the Showroom's place: the centre of the wrap's tight (its middle sample, along the normal by its radius)
const S = P.samples, tightId = open.words[3].id;
const tl = S.filter((s, i) => { const g = segs[s.seg]; return g && g.id === tightId; });
const mid = tl[Math.floor(tl.length / 2)] || null;
const report = { name: NAME, lengthM: +P.lengthM.toFixed(1), words: doc.words.length, connector: best.words.map((w) => `${w.word} ${(w.handles.turn / DEG).toFixed(1)}° ${w.handles.length.toFixed(0)} m`), maxG: +best.maxG.toFixed(1), red: best.red, joins: joins.filter((j) => j[2] < 0.05),
  yRange: [Math.min(...S.map((s) => s.pos[1])), Math.max(...S.map((s) => s.pos[1]))].map((v) => +v.toFixed(1)) };
console.log(Object.keys(S[0]), mid && Object.keys(mid));

fs.writeFileSync('hub_circuit.t180b', D.serialize(doc));
// the plan as a bitmap: the road's centre (height by shade), the Showroom's slab (79.5 m) at the wrap's centre
const xs = S.map((s) => s.pos[0]), zs = S.map((s) => s.pos[2]), x0 = Math.min(...xs) - 200, z0 = Math.min(...zs) - 200, span = Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0) + 200, N = 1000, k = N / span;
const img = Buffer.alloc(N * N * 3, 255), dot = (x, z, r, g, b, rad = 1) => { const i0 = Math.round((x - x0) * k), j0 = Math.round((z - z0) * k); for (let i = i0 - rad; i <= i0 + rad; i++) for (let j = j0 - rad; j <= j0 + rad; j++) if (i >= 0 && j >= 0 && i < N && j < N) { const o = (j * N + i) * 3; img[o] = b; img[o + 1] = g; img[o + 2] = r; } };
const yl = report.yRange; const openL = D.resolve(open).segments.reduce((a, g) => a + g.length, 0); S.forEach((s, i) => { const t = (s.pos[1] - yl[0]) / Math.max(1, yl[1] - yl[0]); if (s.s > openL) dot(s.pos[0], s.pos[2], 150, 150, 150, 2); else dot(s.pos[0], s.pos[2], Math.round(220 * t), 40, Math.round(220 * (1 - t)), 2); if (i % 250 === 0) dot(s.pos[0], s.pos[2], 0, 0, 0, 4); if (i === 0) dot(s.pos[0], s.pos[2], 0, 160, 0, 8); });
if (mid) { const c = [mid.pos[0] + 140 * mid.L[0] / Math.hypot(mid.L[0], mid.L[2]), mid.pos[2] + 140 * mid.L[2] / Math.hypot(mid.L[0], mid.L[2])]; report.showroom = c; for (let u = -39.75; u <= 39.75; u += 1) for (const v of [-39.75, 39.75]) { dot(c[0] + u, c[1] + v, 0, 0, 0, 1); dot(c[0] + v, c[1] + u, 0, 0, 0, 1); } }
fs.writeFileSync('report.json', JSON.stringify(report, null, 1)); console.log(JSON.stringify(report));
const hdr = Buffer.alloc(54); hdr.write('BM'); hdr.writeUInt32LE(54 + img.length, 2); hdr.writeUInt32LE(54, 10); hdr.writeUInt32LE(40, 14); hdr.writeInt32LE(N, 18); hdr.writeInt32LE(-N, 22); hdr.writeUInt16LE(1, 26); hdr.writeUInt16LE(24, 28); hdr.writeUInt32LE(img.length, 34);
fs.writeFileSync('plan.bmp', Buffer.concat([hdr, img]));
if (process.argv.includes('--export')) {
  const out = FW.exportTrack(doc, { outDir: 'C:/consonance-scratch/o-l365-track/export' });
  fs.writeFileSync('export.json', JSON.stringify({ folders: out.folders.map((f) => f.dir), lengthM: out.lengthM, kn5Sha: out.kn5Sha, warnings: out.warnings }, null, 1)); console.log('exported', out.folders.map((f) => f.dir).join(', '), out.warnings.length, 'warnings');
}
