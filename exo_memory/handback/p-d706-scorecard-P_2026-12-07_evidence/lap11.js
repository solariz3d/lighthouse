// lap11.js (pane P, D706): one car's lap times from E's record (the 'lap' events, lap=N;ms=M) and, per lap, the time spent in each
// of C's 22 sections (B section 11.5's rows; a frame's time, to the next frame, goes to the section of its row 205). Laps 1 and any
// lap with a position step over 5 m (a put-back) or a pit mode (209 = 6) are flagged. Numbers and rows only; no position printed.
// usage: CAR=1 node lap11.js <rec dir> [json out]
'use strict';
const fs = require('fs'), path = require('path');
const S = [[9150, 200], [200, 1650], [1650, 2000], [2000, 2200], [2200, 2700], [2700, 3100], [3100, 3450], [3450, 3700], [3700, 4050], [4050, 4450], [4450, 4750],
  [4750, 4980], [4980, 5200], [5200, 5502], [5502, 5700], [5700, 6250], [6250, 6800], [6800, 7230], [7230, 7700], [7700, 8100], [8100, 8400], [8400, 9150]];
const sec = (r) => S.findIndex(([a, b]) => (a < b ? r >= a && r < b : r >= a || r < b));
const dir = process.argv[2], CAR = process.env.CAR || '1';
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === CAR && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue;
  const g = (k) => +c[ix[k]]; F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), r: g('p205'), m: g('p209'), kmh: g('kmh') });
}
F.sort((a, b) => a.t - b.t);
console.log(`car ${CAR}: ${F.length} A frames, t ${F.length ? F[0].t.toFixed(3) + '-' + F[F.length - 1].t.toFixed(3) : 'none'}; ${L.length} lap events`);
const out = [];
for (const p of L) {
  const t0 = p.t1 - p.ms / 1000, W = F.filter((q) => q.t >= t0 && q.t < p.t1), T = S.map(() => 0), V = S.map(() => 0);
  let put = 0, pit = 0, off = 0;
  for (let j = 0; j < W.length - 1; j++) { const a = W[j], b = W[j + 1], dt = b.t - a.t;
    if (Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) > 5) put++; if (a.m === 6) pit++;
    const s = Number.isFinite(a.r) && a.r > 0 ? sec(a.r) : -1; if (s < 0) { off += dt; continue; } T[s] += dt; V[s] = Math.max(V[s], a.kmh); }
  const flag = [p.lap === 1 ? 'out-lap' : null, put ? `${put} put-back step(s)` : null, pit ? 'pit frames' : null, off > 0.05 ? `${off.toFixed(2)} s with no row` : null].filter(Boolean);
  out.push({ lap: p.lap, s: p.ms / 1000, T, V, flag });
  console.log(`lap ${p.lap}: ${(p.ms / 1000).toFixed(3)} s; frames ${W.length}; sections sum ${T.reduce((x, y) => x + y, 0).toFixed(3)} s${flag.length ? '; ' + flag.join(', ') : ''}`);
  console.log('  per section (s): ' + T.map((x, k) => `${k + 1} ${x.toFixed(2)}`).join(' | '));
}
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out));
