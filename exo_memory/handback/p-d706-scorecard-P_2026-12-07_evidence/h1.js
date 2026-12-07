// h1.js <rec dir> <t>... (pane P, D706): car 0 against B's H1 (within 1.0 m of its start through the run) and, for each time given
// (a pass's touchdown). Car 1 from its every-frame A lines, car 0 from its S samples (this harness writes no A lines for car 0), car 0's distance to car 1, nearest over t-2 .. t+5 s; then car 1's first frame under 1 km/h after each time
// (when it stops). Distances only; no positions are printed.
'use strict';
const fs = require('fs'), path = require('path'); const [dir, ...ts] = process.argv.slice(2); let cols; const C = { 0: [], 1: [] }; const ev = [];
for (const f of fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const a = l.split('\t'); if (a[0] === 'H' && a[1] === 'cols_S') { cols = a[2].split(','); continue; }
  if (a[0] === 'E' && a[2] === '0' && /pad_input|no_input|collision/.test(a[3])) ev.push(a[1] + ' ' + a[3]);
  if (!((a[0] === 'A' && a[2] === '1') || (a[0] === 'S' && a[2] === '0'))) continue; const o = {}; cols.forEach((c, i) => o[c] = +a[i + 1]); C[a[2]].push(o); }
for (const k of [0, 1]) C[k].sort((p, q) => p.t - q.t);
const c0 = C[0], s = c0[0]; let mx = 0, mt = 0; for (const o of c0) { const d = Math.hypot(o.x - s.x, o.y - s.y, o.z - s.z); if (d > mx) { mx = d; mt = o.t; } }
console.log(`car 0: ${c0.length} frames, t ${c0[0].t.toFixed(2)}-${c0[c0.length - 1].t.toFixed(2)}; max distance from its first frame ${mx.toFixed(2)} m (t ${mt.toFixed(2)}); H1 ${mx <= 1 ? 'green' : 'RED'}`);
const near = (t) => { let lo = 0, hi = c0.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c0[m].t < t) lo = m + 1; else hi = m; } return c0[lo]; };
for (const tt of ts.map(Number)) {
  let dmin = Infinity; for (const o of C[1]) if (o.t >= tt - 2 && o.t <= tt + 5) { const z = near(o.t); dmin = Math.min(dmin, Math.hypot(o.x - z.x, o.y - z.y, o.z - z.z)); }
  const st = C[1].find(o => o.t > tt + 0.5 && o.kmh < 1);
  console.log(`pass at ${tt}: car 0 nearest to car 1 over -2..+5 s: ${dmin.toFixed(1)} m; car 1 first under 1 km/h at ${st ? '+' + (st.t - tt).toFixed(2) + ' s' : 'never in the record'}`);
}
console.log(`car 0 events (pad_input, no_input, collision): ${ev.length}${ev.length ? ': ' + ev.slice(0, 8).join('; ') : ''}`);
