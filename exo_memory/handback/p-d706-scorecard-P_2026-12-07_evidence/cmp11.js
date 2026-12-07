// cmp11.js (pane P, D706): per section, the mean time on each run's timed laps (lap 2 on, no pit frames), from lap11.js's JSON;
// columns label=path, the first is the reference the others are differenced against. Numbers only.
// usage: node cmp11.js label=file.json label=file.json ...
'use strict';
const fs = require('fs');
const R = process.argv.slice(2).map((a) => { const [k, f] = a.split('='); const L = JSON.parse(fs.readFileSync(f, 'utf8')).filter((p) => p.lap >= 2 && !p.flag.includes('pit frames'));
  const m = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
  return { k, L, lap: m(L.map((p) => p.s)), T: L[0].T.map((_, j) => m(L.map((p) => p.T[j]))) }; });
for (const r of R) { const s = r.L.map((p) => p.s); console.log(`${r.k}: laps ${r.L.map((p) => `${p.lap} ${p.s.toFixed(3)}`).join(', ')}; mean ${r.lap.toFixed(3)}, spread ${(Math.max(...s) - Math.min(...s)).toFixed(3)} s`); }
const ref = R[0], ROWS = ['9150-200', '200-1650', '1650-2000', '2000-2200', '2200-2700', '2700-3100', '3100-3450', '3450-3700', '3700-4050', '4050-4450', '4450-4750',
  '4750-4980', '4980-5200', '5200-5502', '5502-5700', '5700-6250', '6250-6800', '6800-7230', '7230-7700', '7700-8100', '8100-8400', '8400-9150'];
console.log(`section (rows) | ${R.map((r) => r.k).join(' | ')} | ${R.slice(1).map((r) => r.k + ' - ' + ref.k).join(' | ')}`);
ROWS.forEach((w, j) => console.log(`${j + 1} (${w}) | ${R.map((r) => r.T[j].toFixed(3)).join(' | ')} | ${R.slice(1).map((r) => (r.T[j] - ref.T[j] >= 0 ? '+' : '') + (r.T[j] - ref.T[j]).toFixed(3)).join(' | ')}`));
const grp = (js) => R.map((r) => js.reduce((s, j) => s + r.T[j], 0));
for (const [n, js] of [['the jump and run-out (14-15)', [13, 14]], ['the rest, on the ground', ROWS.map((_, j) => j).filter((j) => j !== 13 && j !== 14)]]) {
  const g = grp(js); console.log(`${n}: ${g.map((x) => x.toFixed(3)).join(' | ')} | ${g.slice(1).map((x) => (x - g[0] >= 0 ? '+' : '') + (x - g[0]).toFixed(3)).join(' | ')}`); }
