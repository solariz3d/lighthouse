// the redesign's shape against the librarian's five readings: class share by length, straight runs, height range, wrap round the Showroom, floors passed
'use strict';
const D = require('C:/consonance-scratch/o-l365/wt/src/doc/index.js'), FW = require('C:/consonance-scratch/o-l365/wt/src/export/fromwords.js');
const doc = D.parse(require('fs').readFileSync(process.argv[2] || 'hub_circuit.t180b', 'utf8'));
const out = FW.buildExport(doc), segs = out.segments;   // buildExport resolves the closed lap (it writes nothing)
const by = {}; let tot = 0; const runs = []; let run = 0;
for (const s of segs) { const c = s.word || s.w || s.kind; const L = s.length ?? s.len; by[c] = (by[c] || 0) + L; tot += L;
  if (c === 'straight') run += L; else { if (run) runs.push(+run.toFixed(1)); run = 0; } }
if (run) runs[0] = +(runs[0] + run).toFixed(1);   // the lap closes: the last run joins the first
const p = out.path, ys = p.samples.map((q) => q.pos[1]);
let up = 0, dn = 0; for (let i = 1; i < p.samples.length; i++) { const d = ys[i] - ys[i - 1], ds = p.samples[i].s - p.samples[i - 1].s; if (d / ds > 0.005) up += ds; else if (d / ds < -0.005) dn += ds; }
console.log(JSON.stringify({ lengthM: +tot.toFixed(1), share: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, +(100 * v / tot).toFixed(1)])),
  straightRunsOver224: runs.filter((r) => r > 224), longestRun: Math.max(...runs), runsMedian: runs.slice().sort((a, b) => a - b)[runs.length >> 1],
  yRange: [+Math.min(...ys).toFixed(1), +Math.max(...ys).toFixed(1)], climbingPct: +(100 * up / tot).toFixed(1), droppingPct: +(100 * dn / tot).toFixed(1) }));
// geometric straight runs (|k| under 1/3000 m), as a reader of the mesh sees them, the closed lap's wrap joined
{ const S = p.samples, k = S.map((q) => Math.hypot(...q.kvec)), geo = []; let r = 0, first = null;
  for (let i = 1; i < S.length; i++) { const ds = S[i].s - S[i - 1].s; if (k[i] < 1 / 3000) r += ds; else if (r) { if (first === null) first = geo.length; geo.push(r); r = 0; } }
  if (r && k[0] < 1 / 3000 && geo.length) geo[0] += r; else if (r) geo.push(r);
  console.log(JSON.stringify({ geoRuns: geo.map((v) => Math.round(v)), over224: geo.filter((v) => v > 224).map(Math.round) })); }
