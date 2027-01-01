// flights.js <drive.tsv..>: every stretch with no wheel loaded for 0.15 s or more: its rows, how high, and the push down beside gravity, square to its way, by height
const fs = require('fs'); const bins = new Map();
for (const f of process.argv.slice(2)) {
  const L = fs.readFileSync(f, 'latin1').trim().split('\n').map((l) => l.split('\t')), h = L[0], ix = (k) => h.indexOf(k), R = L.slice(1), g = (r, k) => +r[ix(k)];
  const name = f.split(/[\\/]/).pop().replace('.tsv', ''), up = (r) => g(r, 'load0') + g(r, 'load1') + g(r, 'load2') + g(r, 'load3') <= 0;
  for (let i = 0; i < R.length; i++) { if (!up(R[i])) continue; let j = i; while (j + 1 < R.length && up(R[j + 1])) j++; const T = g(R[j], 't') - g(R[i], 't');
    if (T >= 0.15) { const out = []; let top = 0;
      for (let k = i; k <= j; k++) top = Math.max(top, g(R[k], 'h'));
      // a parabola over 9 decisions through x, y, z
      for (let k = i + 4; k + 4 <= j; k += 3) { const S = R.slice(k - 4, k + 5), t0 = g(R[k], 't'), a = ['x', 'y', 'z'].map((c) => fit(S.map((r) => g(r, 't') - t0), S.map((r) => g(r, c)))), v = a.map((q) => q[1]), V = Math.hypot(...v), acc = a.map((q) => 2 * q[2]); acc[1] += 9.81;
        const on = acc.reduce((s, x, n) => s + x * v[n], 0) / V, sq = acc.map((x, n) => x - on * v[n] / V), H = g(R[k], 'h'); out.push([H, -sq[1], on, V, g(R[k], 'nose'), g(R[k], 'pitch')]); }
      if (out.length) console.log(`${name} rows ${g(R[i], 'row').toFixed(0)}-${g(R[j], 'row').toFixed(0)} ${T.toFixed(2)} s, ${(g(R[i], 'v') * 3.6).toFixed(0)} to ${(g(R[j], 'v') * 3.6).toFixed(0)} km/h, top h ${top.toFixed(2)} | h:down/v2*1000 (nose rad) ` + out.filter((_, n) => n % Math.ceil(out.length / 9) === 0).map((o) => `${o[0].toFixed(1)}:${(o[1] / o[3] / o[3] * 1000).toFixed(2)}(${o[4].toFixed(2)})`).join(' '));
      for (const o of out) { if (Math.abs(o[4]) > 0.35) continue; const b = [0.5, 0.7, 0.9, 1.1, 1.3, 1.6, 2, 3, 4, 9].find((x) => o[0] < x); if (!bins.has(b)) bins.set(b, []); bins.get(b).push(o); } }
    i = j; } }
function fit(t, y) { const n = t.length, s = (p) => t.reduce((a, x) => a + x ** p, 0), q = (p) => t.reduce((a, x, i) => a + x ** p * y[i], 0); const M = [[n, s(1), s(2), q(0)], [s(1), s(2), s(3), q(1)], [s(2), s(3), s(4), q(2)]];
  for (let c = 0; c < 3; c++) { for (let r = 0; r < 3; r++) if (r !== c) { const m = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= m * M[c][k]; } } return M.map((r, i) => r[3] / r[i]); }
const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1]; console.log('height under | n | down m/s2 | down/v2*1000 | onward m/s2 | v');
for (const [b, o] of [...bins].sort((a, c) => a[0] - c[0])) console.log(b, o.length, mid(o.map((x) => x[1])).toFixed(1), mid(o.map((x) => x[1] / x[3] / x[3] * 1000)).toFixed(2), mid(o.map((x) => x[2])).toFixed(1), mid(o.map((x) => x[3])).toFixed(0));
