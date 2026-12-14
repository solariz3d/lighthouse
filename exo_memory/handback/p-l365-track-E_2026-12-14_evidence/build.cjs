// L365 7b E: the technical track "Paperclip", built through the builder: the design's words -> a document -> closeLoop -> buildExport (writes
// nothing) -> with EXPORT=1, exportTrack into OUT and the document saved beside it.   node build.cjs   (BUILDER = the builder checkout)
'use strict';
const fs = require('fs'), path = require('path');
const B = process.env.BUILDER || 'C:/consonance-scratch/e-l365-trackwt', OUT = process.env.OUT || 'C:/consonance-scratch/e-l365-track/out';
const D = require(path.join(B, 'src/doc/index.js')), { closeLoop } = require(path.join(B, 'src/doc/connector.js'));
const { buildExport, exportTrack } = require(path.join(B, 'src/export/fromwords.js')), { serialize } = require(path.join(B, 'src/doc/serial.js'));
const Des = require('./design.cjs'), DEG = Math.PI / 180, t0 = Date.now(), ms = () => Date.now() - t0;
const NAME = 'Paperclip';

const { resolve } = require(path.join(B, 'src/doc/resolve.js')), { buildPath } = require(path.join(B, 'src/geom/index.js'));
/** the design's words as a document (open) */
function docOf(F) {
  const ws = Des.words(Des.SPEC, F);
  let d = D.createDoc(NAME);
  for (const w of ws) {
  if (w.word === 'jump') { d = D.appendWord(d, 'jump', { speed: w.kmh / 3.6, handles: { gap: w.gap, drop: w.drop } }); continue; }
  d = D.appendWord(d, w.word, { dir: w.dir, tempo: 'standard', font: 'bowl', speed: w.kmh / 3.6,
    handles: { length: w.length, turn: w.turnDeg * DEG, climb: w.climbDeg * DEG, roll1: w.roll1Deg * DEG, ...(w.ease ? { easeIn: w.ease, easeOut: w.ease } : {}) } });
  }
  return d;
}
/** the BUILDER's own head (resolve + buildPath, as closeLoop reads it) against the target: END_GAP m behind the start's first sample, on its line, level */
function residual(F) {
  const r = resolve(docOf(F)), P = buildPath(r.segments, { step: 1 }), a = P.samples[0], z = P.samples[P.samples.length - 1];
  const T = a.T, tgt = a.pos.map((x, j) => x - Des.END_GAP * T[j]);
  const side = [T[2], 0, -T[0]], d = z.pos.map((x, j) => x - tgt[j]);
  return [d[0] * T[0] + d[2] * T[2], d[0] * side[0] + d[2] * side[2], d[1]];
}
let F = Des.solve();   // the sketch's answer as the start
for (let it = 0; it < 25; it++) {
  const r = residual(F); console.log('closure', it, r.map((v) => +v.toFixed(3)).join(' '), JSON.stringify(Object.fromEntries(Object.entries(F).map(([k, v]) => [k, +v.toFixed(3)]))));
  if (Math.hypot(...r) < 0.01) break;
  const keys = ['A', 'B', 'Z'], J = keys.map((k) => { const h = k === 'Z' ? 0.02 : 0.5, rr = residual({ ...F, [k]: F[k] + h }); return rr.map((v, i) => (v - r[i]) / h); });
  const M = [0, 1, 2].map((i) => keys.map((_, j) => J[j][i])), dx = Des.solve3(M, r.map((v) => -v)); keys.forEach((k, j) => { F[k] += dx[j]; });
}
let d = docOf(F);
console.log('doc', d.words.length, 'words', ms(), 'ms');
const c = closeLoop(d, { speedKmh: 380, radii: [250, 500, 1000, 2000] });
if (!c.candidates.length) { console.log('NO CLOSE', c.reason); process.exit(3); }
const cand = c.candidates[0];
console.log('closed', JSON.stringify({ R: cand.R, winding: cand.winding, margin: cand.margin, maxG: cand.maxG, red: cand.red, lengthM: cand.lengthM, candidates: c.candidates.length }), ms(), 'ms');
let doc = cand.doc; for (const w of doc.words.slice(d.words.length)) doc = D.editWord(doc, w.id, { speed: 380 / 3.6 });
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, '..', 'paperclip.try.t180doc'), serialize(doc));
try {
  const r = buildExport(doc);
  const v = r.validation || {};
  console.log('BUILD OK', JSON.stringify({ length: r.path && r.path.length, warnings: (r.warnings || []).length, amber: (v.ranges || []).filter((x) => x.level === 'amber').length }), ms(), 'ms');
  for (const w of (r.warnings || []).slice(0, 25)) console.log('  warn:', String(w).slice(0, 220));
  if (process.env.EXPORT === '1') {
    const e = exportTrack(doc, { outDir: OUT });
    fs.writeFileSync(path.join(OUT, 'paperclip.t180doc'), serialize(doc));
    console.log('EXPORTED', JSON.stringify({ folders: e.folders.map((f) => ({ variant: f.variant, dir: f.dir, files: f.files.length })), kn5Sha: e.kn5Sha }), ms(), 'ms');
  }
} catch (e) {
  console.log('REFUSED', e.code, String(e.message).slice(0, 400));
  for (const x of (e.red || []).slice(0, 30)) console.log('  red:', JSON.stringify(x).slice(0, 260));
  for (const x of (e.fins || []).slice(0, 10)) console.log('  fin:', JSON.stringify(x).slice(0, 200));
  for (const x of (e.problems || []).slice(0, 10)) console.log('  problem:', JSON.stringify(x).slice(0, 200));
  process.exitCode = 4;
}
