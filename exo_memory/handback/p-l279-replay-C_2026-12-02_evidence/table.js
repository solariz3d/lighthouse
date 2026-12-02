// table.js: pane C, L279 replay read. From reader.js's frames.json and moments.json: (1) every wheel-frame's least height over the road, the apron and the
// underskin, and the body's; whether any wheel centre ever lies under any of them; (2) one row per apron moment, moments on an unbanked road (|rho| < 0.5 deg) merged
// as "level"; for each, the wheels over the apron, their least height over it, the same wheels' height over the road in the 5 frames before, and the road-side wheels'.
// Wheels: 0 FL, 1 FR, 2 RL, 3 RR (census.js's quad: 0+1 front, 0+2 left).
'use strict';
const F = require('./frames.json'), M = require('./moments.json');
const live = F.filter((f) => f.w && f.i >= 96 && f.i <= 1410);   // from the jump to the grid (frame 96) to the last frame before the end-of-replay reset (1411)
const mins = { road: [Infinity], apron: [Infinity], skin: [Infinity], body: [Infinity] };
for (const f of live) { if (f.body !== null && f.body < mins.body[0]) mins.body = [f.body, f.i];
  f.w.forEach((x, k) => { for (const key of ['road', 'apron', 'skin']) if (x[key] !== null && x.over !== 'none' && (key !== 'road' || x.over === 'road') && (key !== 'apron' || x.over === 'apron') && x[key] < mins[key][0]) mins[key] = [x[key], f.i, k]; }); }
console.log('least height, m (value, frame, wheel), frames 96-1410:', JSON.stringify(mins));
let under = 0; for (const f of live) for (const x of f.w) { if ((x.over === 'road' && x.road < 0) || (x.over === 'apron' && x.apron < 0) || (x.skin !== null && x.skin < 0)) under++; }
console.log('wheel-frames with the centre under the road, the apron or the skin:', under);
const none = live.filter((f) => f.w.some((x) => x.over === 'none')).map((f) => f.i); console.log('frames with a wheel over nothing (96-1410):', none.length ? `${none[0]}-${none[none.length - 1]} (${none.length})` : 0);
// merge
const rows = [];
for (const m of M) {
  const all = m.frames.flatMap((f) => f.wheels), rhos = all.map((x) => x.rho).filter((x) => x !== null), level = rhos.length && rhos.every((r) => Math.abs(r) < 0.5);
  const side = level ? 'level' : m.side, last = rows[rows.length - 1];
  if (last && last.side === side && m.i0 - last.i1 <= 3) { last.i1 = m.i1; last.frames.push(...m.frames); } else rows.push({ side, i0: m.i0, i1: m.i1, frames: [...m.frames] });
}
const f2 = (x) => (x === null || !Number.isFinite(x) ? '-' : x.toFixed(2)), rng = (a) => (a.length ? (Math.min(...a) === Math.max(...a) ? f2(a[0]) : `${f2(Math.min(...a))} to ${f2(Math.max(...a))}`) : '-');
console.log('\n| # | side | frames | t (s) | driven (m) | km/h | bank (deg) | wheels over the apron | apron below level (deg) | least height over the apron (m) | those wheels over the road just before (m) | the road-side wheels (m) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
rows.forEach((r, n) => {
  const all = r.frames.flatMap((f) => f.wheels), ks = [...new Set(all.map((x) => x.k))].sort();
  const before = []; for (let i = Math.max(96, r.i0 - 5); i < r.i0; i++) for (const k of ks) if (F[i].w && F[i].w[k].over === 'road') before.push(F[i].w[k].road);
  const other = []; for (let i = r.i0; i <= r.i1; i++) if (F[i].w) F[i].w.forEach((x) => { if (x.over === 'road') other.push(x.road); });
  const rolls = r.frames.map((f) => f.roll).filter((x) => x !== null), kmh = r.frames.map((f) => f.kmh);
  console.log(`| ${n + 1} | ${r.side} | ${r.i0}-${r.i1} | ${F[r.i0].t}-${F[r.i1].t} | ${F[r.i0].dist}-${F[r.i1].dist} | ${rng(kmh).replace(/\.00/g, '')} | ${rng(rolls)} | ${ks.join(',')} | ${rng(all.map((x) => x.apronLevelDeg).filter((x) => x !== null))} | ${f2(Math.min(...all.map((x) => (x.apron === null ? Infinity : x.apron))))} | ${rng(before)} | ${rng(other)} |`);
});
// the bank where the road's own section reads oddly (a spike against its neighbours): listed, not used
const B = require('./bank.json'); const spikes = []; for (let j = 1; j < B.length - 1; j++) { const a = B[j - 1].roll, b = B[j].roll, c = B[j + 1].roll; if (Math.abs(b - (a + c) / 2) > 3 && Math.abs(a - c) < 3) spikes.push([B[j].i, b, (a + c) / 2]); }
console.log('\nbank samples', B.length, 'spikes (frame, read, neighbours):', JSON.stringify(spikes.slice(0, 10)), spikes.length);
