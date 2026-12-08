// apex21.js (pane P, D706): car21's slow points against its own target. A slow point is a ground row where the target is its lowest
// within +-150 rows and at least 30 km/h under its highest in the 400 rows before. Per slow point, on each timed lap (E's record, car 1):
// the target's minimum and its row, the driver's own 204 there, the car's lowest speed within -150..+60 rows and its row, and the row
// where the car's brake input first passes 0.05 on the way in against the row where the target starts to fall (its last row at its
// pre-braking value, from 400 rows before). The exit's cost of a lower minimum: a forward pass at the car's own full-gas acceleration
// (accel21.js's bands, passed as a table here) from the car's minimum at its row, and from the target's minimum at its row, each capped
// by the target, summed as 1 / v until the two meet (600 rows at most). Numbers and rows only; no position, no value of his.
// usage: node apex21.js <rec dir> <target dump> <accel21.out>
'use strict';
const fs = require('fs'), path = require('path');
const [dir, dump, accOut] = process.argv.slice(2);
const TG = []; let N = 0;
for (const l of fs.readFileSync(dump, 'utf8').split(/\r?\n/)) { const c = l.split('\t'); if (c[0] === 'ROW') { TG[+c[1]] = { t: +c[2], air: +c[7] }; N = Math.max(N, +c[1]); } }
const band = /median per 20 km\/h band[^:]*: (.*)$/m.exec(fs.readFileSync(accOut, 'utf8'));
const good = band[1].split('; ').map((s) => { const m = /^(\d+) ([-0-9.]+) \((\d+)\)$/.exec(s); return { k: +m[1], a: +m[2], n: +m[3] }; });
const accAt = (kmh) => { if (kmh <= good[0].k + 10) return good[0].a; for (let j = 1; j < good.length; j++) if (kmh <= good[j].k + 10) { const p = good[j - 1], q = good[j]; return p.a + (q.a - p.a) * (kmh - p.k - 10) / (q.k - p.k); } return good[good.length - 1].a; };
const W = (i) => ((i - 1 + N * 4) % N) + 1;
const t = (i) => TG[W(i)].t;
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), r: g('p205'), m: g('p209'), kmh: g('kmh'), g204: g('p204'), brk: g('brake') });
}
F.sort((a, b) => a.t - b.t);
// slow points
const SP = [];
for (let i = 1; i <= N; i++) { if (TG[i].air === 1) continue; let isMin = true; for (let k = -150; k <= 150 && isMin; k++) if (k && t(i + k) < t(i) - 1e-9) isMin = false; if (!isMin) continue;
  if (SP.length && Math.abs(SP[SP.length - 1].r - i) < 150) continue;
  let hi = 0, hiR = i; for (let k = 1; k <= 400; k++) if (t(i - k) > hi) { hi = t(i - k); hiR = i - k; }
  if (hi < t(i) + 30) continue;
  let fall = i; for (let k = 1; k <= 400; k++) { if (t(i - k) >= hi - 0.5) { fall = i - k + 1; break; } }
  SP.push({ r: i, tmin: t(i), fall: W(fall) }); }
const exitCost = (r0, v0, r1, v1) => { // from (r0,v0) and (r1,v1), forward to where they meet
  const run = (r, v) => { const out = new Map(); out.set(r, v); for (let k = 1; k <= 700; k++) { const ms = v / 3.6; v = Math.min(t(r + k), Math.sqrt(ms * ms + 2 * Math.max(accAt(v), 0)) * 3.6); out.set(r + k, v); } return out; };
  const A = run(r0, v0), B = run(r1, v1); const s = Math.max(r0, r1); let c = 0;
  for (let r = s; r < s + 600; r++) { const a = A.get(r), b = B.get(r); if (a === undefined || b === undefined) break; c += 3.6 / Math.max(a, 3.6) - 3.6 / Math.max(b, 3.6); if (Math.abs(a - b) < 0.1 && r > s + 5) break; }
  return c; };
const tot = {}; const rows = [];
for (const p of L.filter((q) => q.lap >= 2)) {
  const Wf = F.filter((q) => q.t >= p.t1 - p.ms / 1000 && q.t < p.t1 && q.m === 1);
  const byRow = new Map(); for (const q of Wf) { if (!byRow.has(q.r)) byRow.set(q.r, []); byRow.get(q.r).push(q); }
  const at = (r, k) => { const a = byRow.get(W(r)); if (!a) return NaN; const s = a.map((q) => q[k]).sort((x, y) => x - y); return s[s.length >> 1]; };
  let sum = 0;
  for (const s of SP) {
    let cm = Infinity, cr = null; for (let k = -150; k <= 60; k++) { const v = at(s.r + k, 'kmh'); if (v < cm) { cm = v; cr = s.r + k; } }
    let br = null; for (let k = -400; k <= 0; k++) { const a = byRow.get(W(s.r + k)); if (a && a.some((q) => q.brk > 0.05)) { br = s.r + k; break; } }
    const g = at(s.r, 'g204'), cost = Number.isFinite(cm) ? exitCost(cr, cm, s.r, s.tmin) : NaN; sum += cost || 0;
    rows.push({ lap: p.lap, r: s.r, tmin: s.tmin, g, cm, cr: W(cr), fall: s.fall, br: br === null ? null : W(br), cost });
  }
  tot[p.lap] = sum;
}
console.log(`${SP.length} slow points (target 30 km/h or more under its highest in the 400 rows before, lowest within +-150 rows)`);
console.log('lap | target min row | target min km/h | 204 there | car min km/h (row) | car - target at the min | target starts to fall at row | car first brakes at row | rows early | exit cost of the lower min (s)');
for (const x of rows) console.log(`${x.lap} | ${x.r} | ${x.tmin.toFixed(1)} | ${x.g.toFixed(1)} | ${x.cm.toFixed(1)} (${x.cr}) | ${(x.cm - x.tmin).toFixed(1)} | ${x.fall} | ${x.br === null ? '-' : x.br} | ${x.br === null ? '-' : ((x.fall - x.br + N) % N > N / 2 ? (x.fall - x.br + N) % N - N : (x.fall - x.br + N) % N)} | ${x.cost >= 0 ? '+' : ''}${x.cost.toFixed(3)}`);
console.log('exit cost of the lower minimums, per lap (s): ' + Object.entries(tot).map(([k, v]) => `lap ${k} ${v >= 0 ? '+' : ''}${v.toFixed(3)}`).join('; '));
