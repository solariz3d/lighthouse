'use strict';
// falsify.js (pane C, D706 replay; registered at 3a1db511d, p-d706-replay-C §1.1-1.2): the pure rules of F1 and F3'.
// Frames in: { t, kmh, hdg, vdir (deg), clutch, brake, m (209), ld (tyres loaded), row, rec }. Nothing here reads a file.
const D = Math.PI / 180;
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const BANDS = [[20, 80], [80, 150], [150, 250], [250, 320], [320, Infinity]];
const bandName = (b) => (b[1] === Infinity ? `${b[0]}+` : `${b[0]}-${b[1]}`);
const bandOf = (kmh) => BANDS.findIndex((b) => kmh >= b[0] && kmh < b[1]);

// passes: runs of consecutive frames under `gap` s apart (keep(q) true on every frame)
function passes(F, keep, gap = 0.1) {
  const P = []; let cur = null;
  for (const q of F) {
    if (!keep(q)) { cur = null; continue; }
    if (cur && q.t - cur[cur.length - 1].t < gap && q.t > cur[cur.length - 1].t) cur.push(q); else { cur = [q]; P.push(cur); }
  }
  return P;
}
// within one pass: the frame at or before t (binary search); null outside the pass
function atT(W, t) {
  if (t < W[0].t - 1e-9 || t > W[W.length - 1].t + 1e-9) return null;
  let lo = 0, hi = W.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (W[m].t <= t + 1e-9) lo = m; else hi = m - 1; }
  return W[lo];
}
// r (rad/s, heading over +-0.05 s), rdot (rad/s^2, r at +-0.1 s), beta = vdir - hdg (rad); only where every window is inside the pass
function rates(W) {
  const yaw = (t) => { const a = atT(W, t - 0.05), b = atT(W, t + 0.05); return a && b && b.t > a.t ? wrap(b.hdg - a.hdg) * D / (b.t - a.t) : NaN; };
  const out = [];
  for (const q of W) {
    const r = yaw(q.t), r0 = yaw(q.t - 0.1), r1 = yaw(q.t + 0.1);
    if (![r, r0, r1].every(Number.isFinite)) continue;
    out.push({ ...q, r, rdot: (r1 - r0) / 0.2, beta: wrap(q.vdir - q.hdg) * D });
  }
  return out;
}
const pct = (a, p) => { if (!a.length) return NaN; const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
const readable = (S) => S.length >= 200 && S.filter((q) => Math.abs(q.r) >= 0.2).length >= 50;
const tauOf = (S) => { let sbr = 0, srr = 0; for (const q of S) { sbr += q.beta * q.r; srr += q.r * q.r; } return srr > 0 ? -sbr / srr : NaN; };

// F1 frame rule (section 1.1): on the line, four loaded, >= 20 km/h, press 0, |rdot| <= 0.5
const f1Keep = (q) => q.m === 1 && q.ld === 4 && q.kmh >= 20 && q.clutch >= 0.95;
const f1Use = (q) => Math.abs(q.rdot) <= 0.5;

// F1 verdict over frames already through rates() and f1Use: per band pooled tau, residual p90, explained share, per-record taus
function f1(S) {
  const bands = BANDS.map((b, k) => {
    const B = S.filter((q) => bandOf(q.kmh) === k);
    const row = { band: bandName(b), n: B.length, readable: readable(B) };
    if (!row.readable) return row;
    const tau = tauOf(B);
    const e = B.map((q) => Math.abs(q.beta + tau * q.r) / D);
    let se = 0, sb = 0; for (const q of B) { se += (q.beta + tau * q.r) ** 2; sb += q.beta ** 2; }
    const recs = {};
    for (const q of B) (recs[q.rec] = recs[q.rec] || []).push(q);
    const per = Object.entries(recs).filter(([, R]) => readable(R)).map(([rec, R]) => ({ rec, n: R.length, tau: tauOf(R) }));
    Object.assign(row, { tau, p90: pct(e, 0.9), p99: pct(e, 0.99), max: Math.max(...e), share: sb > 0 ? 1 - se / sb : NaN, per });
    row.broken = [];
    if (row.p90 > 3) row.broken.push('a');
    if (!(tau > 0)) row.broken.push('b');
    if (!(row.share >= 0.5)) row.broken.push('c');
    if (per.some((x) => !(Math.abs(x.tau - tau) <= 0.25 * Math.abs(tau)))) row.broken.push('d');
    return row;
  });
  const R = bands.filter((b) => b.readable);
  let verdict;
  if (R.some((b) => b.broken.length)) verdict = 'BROKEN';
  else if (bands[2].readable && bands[3].readable) verdict = 'HOLDS';
  else verdict = 'UNREAD';
  return { verdict, bands };
}

// F3' frame rule (section 1.2): four loaded, >= 20 km/h, brake <= 0.05; groups by clutch; |rdot| <= 0.5
const f3Keep = (q) => q.ld === 4 && q.kmh >= 20 && q.brake <= 0.05;
const f3Group = (q) => (q.clutch <= 0.5 ? 'pressed' : q.clutch >= 0.95 ? 'free' : null);
const med = (a) => pct(a, 0.5);
function wmedian(xs, ws) {
  const o = xs.map((x, i) => [x, ws[i]]).sort((a, b) => a[0] - b[0]);
  const tot = ws.reduce((a, b) => a + b, 0); let c = 0;
  for (const [x, w] of o) { c += w; if (c >= tot / 2) return x; }
  return NaN;
}
function f3(S) {
  const cells = {};
  for (const q of S) {
    if (!(Math.abs(q.rdot) <= 0.5)) continue;
    const g = f3Group(q), k = bandOf(q.kmh), ar = Math.abs(q.r);
    if (!g || k < 0 || ar < 0.1) continue;
    const key = `${bandName(BANDS[k])}|${(Math.floor(ar / 0.1) / 10).toFixed(1)}`;
    const c = (cells[key] = cells[key] || { key, pressed: [], free: [], gasP: [], gasF: [] });
    c[g].push(q.beta * Math.sign(q.r) / D);
    (g === 'pressed' ? c.gasP : c.gasF).push(q.gas);
  }
  const rows = Object.values(cells).map((c) => ({ key: c.key, nP: c.pressed.length, nF: c.free.length, readable: c.pressed.length >= 20 && c.free.length >= 20,
    delta: med(c.pressed) - med(c.free), gasP: med(c.gasP), gasF: med(c.gasF) }));
  const R = rows.filter((c) => c.readable);
  if (R.length < 3) return { verdict: 'NOT DECIDED', why: `${R.length} readable cells`, rows };
  const w = R.map((c) => Math.min(c.nP, c.nF)), dm = wmedian(R.map((c) => c.delta), w);
  const same = R.filter((c) => Math.sign(c.delta) === Math.sign(dm)).length;
  let verdict = 'NOT DECIDED';
  if (Math.abs(dm) >= 2 && same >= (2 / 3) * R.length) verdict = 'MOVES';
  else if (Math.abs(dm) < 1) verdict = 'DOES NOT MOVE';
  return { verdict, delta: dm, same, readableCells: R.length, rows };
}
module.exports = { wrap, BANDS, bandOf, passes, rates, f1Keep, f1Use, f1, f3Keep, f3Group, f3, tauOf, wmedian };
