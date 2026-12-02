// align.js: pane C, L279 replay read. The telemetry (act.json) against the replay: the replay's speed taken from its positions (frames.json dist, 3-frame
// differences, frames 100-1400), the telemetry's SPEED (m/s x 3.6) at the same instants for a trial offset (telemetry t = replay t + off), the offset with the least
// mean |diff|; then each apron moment's suspension travel (SUS_TRAVEL_*, 200 Hz, the dump's own unit, mm inferred), for the wheels over the apron and the others,
// against the same wheels' travel over the second before.
'use strict';
const A = require('./act.json'), F = require('./frames.json');
const at = (ch, t) => { const c = A[ch], x = t * c.rate, i = Math.floor(x); if (i < 0 || i + 1 >= c.v.length) return NaN; return c.v[i] + (c.v[i + 1] - c.v[i]) * (x - i); };
const rs = []; for (let i = 100; i <= 1400; i++) rs.push([F[i].t, ((F[i + 1].dist - F[i - 2].dist) / (3 * 0.03)) * 3.6, F[i].kmh]);
let best = null; for (let off = 0; off <= 40; off += 0.01) { let e = 0, n = 0; for (const [t, v] of rs) { const w = at('SPEED', t + off) * 3.6; if (Number.isFinite(w)) { e += Math.abs(w - v); n++; } } if (n > rs.length * 0.9 && (!best || e / n < best.e)) best = { off: +off.toFixed(2), e: e / n, n }; }
console.log('offset (telemetry t = replay t + off):', JSON.stringify(best));
let e2 = 0, n2 = 0; for (const [t, , v] of rs) if (v > 0) { e2 += Math.abs(at('SPEED', t + best.off) * 3.6 - v); n2++; } console.log('mean |telemetry SPEED - replay speed channel| at that offset, km/h:', (e2 / n2).toFixed(2), 'over', n2, 'frames');
const SUS = ['SUS_TRAVEL_LF', 'SUS_TRAVEL_RF', 'SUS_TRAVEL_LR', 'SUS_TRAVEL_RR'];   // wheel k = 0 FL, 1 FR, 2 RL, 3 RR
const all = SUS.map((c) => A[c].v), q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const lo = Math.round((F[100].t + best.off) * 200), hi = Math.round((F[1400].t + best.off) * 200);
console.log('travel over the run (frames 100-1400), per wheel FL FR RL RR: min', SUS.map((c) => Math.min(...A[c].v.slice(lo, hi)).toFixed(1)).join(' '), '| p01', SUS.map((c) => q(A[c].v.slice(lo, hi), 0.01).toFixed(1)).join(' '), '| p50', SUS.map((c) => q(A[c].v.slice(lo, hi), 0.5).toFixed(1)).join(' '), '| p99', SUS.map((c) => q(A[c].v.slice(lo, hi), 0.99).toFixed(1)).join(' '), '| max', SUS.map((c) => Math.max(...A[c].v.slice(lo, hi)).toFixed(1)).join(' '));
console.log('whole dump min/max per wheel:', SUS.map((c) => `${Math.min(...A[c].v).toFixed(1)}/${Math.max(...A[c].v).toFixed(1)}`).join(' '));
const span = (t0, t1, c) => { const a = A[c].v.slice(Math.round((t0 + best.off) * 200), Math.round((t1 + best.off) * 200) + 1); return a.length ? [Math.min(...a), Math.max(...a)] : [NaN, NaN]; };
for (const [n, i0, i1] of [[1, 271, 302], [2, 303, 368], [3, 381, 414], [4, 439, 462], [5, 538, 556], [6, 630, 657], [7, 870, 893], [8, 1398, 1405]]) {
  const t0 = F[i0].t, t1 = F[i1].t; console.log(`moment ${n} (t ${t0}-${t1}): travel min/max FL FR RL RR ${SUS.map((c) => span(t0, t1, c).map((x) => x.toFixed(1)).join('/')).join('  ')} | the second before ${SUS.map((c) => span(t0 - 1, t0, c).map((x) => x.toFixed(1)).join('/')).join('  ')}`);
}
// where the run's extremes are
for (const c of SUS) { const v = A[c].v; let mi = lo, ma = lo; for (let j = lo; j < hi; j++) { if (v[j] < v[mi]) mi = j; if (v[j] > v[ma]) ma = j; } console.log(c, 'least', v[mi].toFixed(1), 'at replay t', (mi / 200 - best.off).toFixed(2), '| most', v[ma].toFixed(1), 'at replay t', (ma / 200 - best.off).toFixed(2)); }
