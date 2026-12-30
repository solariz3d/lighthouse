'use strict';
/* passes.js: how one car came by another. The time a pass takes back is laid out, row by row and with nothing left over, over three causes:
 *   usual   what the passer is quicker by at those rows anyway, each driving for itself
 *   line    what the passer was quicker than its own usual, from where it took another line than the other car (before that: own)
 *   other   what the other car was slower than its own usual
 * The largest of three names the kind. BY LINE: line, and 50 m or more of it lie in a bend, from the braking to the slowest place, not on the straight alone. GIVEN: other. A STEP ASIDE: usual and own together, so it came by with the speed it had anyway
 * and only needed the room (own is mostly below nothing: the time it waited behind).
 *   usualOf(tracks of lone runs, its own track, others' tracks, line) -> speed at a bin and lap;   passes(cars, line) -> [{ who, by, kind, ... }];   straights(a, b, line) -> [...] */
const { BIN } = require('./read.js');
const { LONG, WIDE, at } = require('./compare.js');
const FREE = 60;      // m of clear road ahead: that car drives for itself
const BACK = 2000;    // m before being level in which a pass is looked for
const DIP = 0.12;     // a bend: slower by this share than the road before and after it
const START = 20;     // s after setting off that are no sample of a usual speed
const UP = 0.9;       // once a car has reached this share of its usual speed its start is over
const med = (a) => at(a, 0.5), mod = (a, n) => ((a % n) + n) % n, half = (a, n) => mod(a + n / 2, n) - n / 2;

/** a track by metres of road, not by time: Map bin (counted on over the laps) -> { t, v, off, p, on }. The first time a place is reached counts */
function byRoad(track) {
  const m = new Map(); let top = -Infinity;
  for (let i = 1; i < track.length; i++) { const a = track[i - 1], b = track[i]; if (b.u - a.u > 60 || b.t - a.t > 1) { top = Math.ceil(b.u / BIN) - 1; continue; } if (b.u <= a.u) continue;
    for (let k = Math.max(top + 1, Math.ceil(a.u / BIN)); k * BIN <= b.u; k++) { const q = (k * BIN - a.u) / (b.u - a.u), mix = (x, y) => x + (y - x) * q; m.set(k, { t: mix(a.t, b.t), v: Math.max(5, mix(a.kmh, b.kmh)) / 3.6, off: mix(a.off, b.off), gas: mix(a.gas, b.gas), p: a.p.map((x, j) => mix(x, b.p[j])), on: a.on && b.on }); top = k; } }
  return m;
}

/** what a driver does at a bin when nobody is in its way: its lone laps if there are any, else its own race wherever the road ahead is clear, never the lap that is asked about */
function usualOf(lone, own, others, L) {
  const N = Math.round(L.n / BIN), got = new Map(), put = (k, lap, v, alone) => { const b = mod(k, N); if (!got.has(b)) got.set(b, []); got.get(b).push({ lap, v, alone }); };
  for (const r of lone) { const t0 = r.track[0].t, base = r.track[0].base; for (const [k, x] of r.road) if (x.on) put(k, Math.floor(k / N) + base, x.v, true, t0); }
  const moved = own.track.find((x) => x.kmh > 20), t0 = moved ? moved.t : own.track[0].t, near = others.map((o) => new Map(o.track.map((x) => [Math.round(x.t * 10), x.row])));
  for (const [k, x] of own.road) { if (!x.on || x.t < t0 + START) continue; const row = k * BIN; if (near.some((m) => { const r = m.get(Math.round(x.t * 10)); if (r === undefined) return false; const g = half(r - row, L.n); return g > -LONG && g < FREE; })) continue; put(k, Math.floor(k / N) + own.track[0].base, x.v, false); }
  return (k, lap) => { const g = got.get(mod(k, N)); if (!g) return null; const l = g.filter((x) => x.alone); if (l.length) { const s = l.filter((x) => (lap <= 1) === (x.lap <= 1)); return med((s.length ? s : l).map((x) => x.v)); } const f = g.filter((x) => x.lap !== lap); return f.length ? med(f.map((x) => x.v)) : null; };
}

/** the slowest place of every bend and the fastest between, off a speed by bin round the whole road */
function bendsOf(speed) {
  const N = speed.length, s = speed.map((_, i) => { let q = 0, c = 0; for (let j = -8; j <= 8; j++) { const v = speed[mod(i + j, N)]; if (v) { q += v; c++; } } return c ? q / c : NaN; }), from = s.indexOf(Math.max(...s.filter(Number.isFinite))); if (from < 0) return [];
  const out = []; let hi = from, lo = from, down = false; for (let i = 1; i <= N; i++) { const k = from + i, v = s[mod(k, N)]; if (!Number.isFinite(v)) continue; if (!down) { if (v > s[mod(hi, N)]) hi = k; else if (v < s[mod(hi, N)] * (1 - DIP)) { down = true; lo = k; } } else if (v < s[mod(lo, N)]) lo = k; else if (v > s[mod(lo, N)] / (1 - DIP)) { out.push({ top: mod(hi, N), slow: mod(lo, N) }); down = false; hi = k; } }
  if (down) out.push({ top: mod(hi, N), slow: mod(lo, N) }); return out.map((b, i) => ({ ...b, next: out[(i + 1) % out.length].top }));
}

/** every time one car came from a length behind another to a length ahead of it */
function passes(cars, L) {
  const N = Math.round(L.n / BIN), out = [];
  for (const c of cars) { c.usual = usualOf(c.lone || [], c, cars.filter((x) => x !== c), L); c.up = Infinity; for (const [k, x] of c.road) { const v = c.usual(k, 99); if (v && x.v >= UP * v && x.v > 20) { c.up = k; break; } } }
  const mean = Array.from({ length: N }, (_, k) => { const v = cars.map((c) => c.usual(k, 99)).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; }), bends = bendsOf(mean);
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
    const A = cars[i], B = cars[j], when = new Map(B.track.map((x) => [Math.round(x.t * 50), x])); let was = 0, last = null;
    for (const x of A.track) { let y = null; for (const k of [0, 1, -1, 2, -2]) if ((y = when.get(Math.round(x.t * 50) + k))) break; if (!y) continue; const g = half(x.row - y.row, L.n); if (Math.abs(g) > L.n / 4) { was = 0; continue; } if (Math.abs(g) < LONG) { if (Math.sign(g) !== -was || !last) last = null; if (!last && Math.sign(g) === -was) last = x.t; continue; }
      const s = Math.sign(g); if (was && s !== was && x.kmh > 20) out.push(one(s > 0 ? i : j, s > 0 ? j : i, x.t)); was = s; } }
  function one(p, q, t) {
    const P = cars[p], Q = cars[q], uOf = (c) => { let b = c.track[0]; for (const x of c.track) { if (x.t > t) break; b = x; } return b; }, a = uOf(P), b = uOf(Q), turn = Math.round((a.u - b.u) / L.n) * N, get = (k) => { const x = P.road.get(k), y = Q.road.get(k - turn); return x && y ? { k, x, y, gap: x.t - y.t, apart: x.off - y.off } : null; };
    // level: the last place that the passer reached no sooner than the other
    let end = Math.floor(a.u / BIN); while (end > a.u / BIN - 400 && !(get(end) && get(end).gap >= 0)) end--; const lv = get(end), row = mod(end * BIN, L.n), r = { who: p, by: q, t: lv ? lv.x.t : t, k: end, row, lap: a.lap, turn, bends }; if (!lv || Math.abs(end * BIN - a.u) > 300) return { ...r, kind: 'cannot tell', why: 'one of them had left the road and came back further along' };
    const lost = (c) => c.left.find((z) => z.t <= t + 0.5 && z.t >= t - 9 && (z.why === 'put back' || z.why === 'left the road')); if (lost(P)) return { ...r, kind: 'cannot tell', why: `it had ${lost(P).why === 'put back' ? 'been put back' : 'left the road'}` };
    const span = []; for (let k = end; k > end - BACK / BIN; k--) { const g = get(k); if (!g || k < P.up || k - turn < Q.up || g.gap < -0.05 && end - k > 4 || !g.x.on && !g.y.on) break; span.unshift(g); } let from = 0; span.forEach((g, i) => { if (g.gap > span[from].gap) from = i; }); const win = span.slice(from);
    // where it took another line and kept it: a car's width across, for 50 m, and never back in the other's lane for as long until they are level
    let out0 = -1; for (let i = win.length - 1, same = 0; i >= 0; i--) { if (Math.abs(win[i].apart) >= WIDE) { out0 = i; same = 0; } else if (++same * BIN >= 50 && out0 >= 0) break; }
    const part = { usual: 0, line: 0, own: 0, other: 0 }; let blind = 0; win.slice(0, -1).forEach((g, i) => { const vp = P.usual(g.k, a.lap - Math.floor(mod(end, N) < mod(g.k, N) ? 1 : 0)), vq = Q.usual(g.k - turn, b.lap - (mod(end, N) < mod(g.k, N) ? 1 : 0)), n = win[i + 1], tp = n.x.t - g.x.t, tq = n.y.t - g.y.t; if (!vp || !vq) { blind += BIN; part.own += tq - tp; return; } part.usual += BIN / vq - BIN / vp; part[out0 >= 0 && i >= out0 ? 'line' : 'own'] += BIN / vp - tp; part.other += tq - BIN / vq; });
    const won = win[0].gap - win[win.length - 1].gap, bend = bends.filter((z) => out0 >= 0 && win.filter((g, i) => i >= out0 && mod(g.k - z.top, N) <= mod(z.slow - z.top, N)).length * BIN >= 50).pop() || null, length = (win.length - 1) * BIN, share = Object.fromEntries(Object.entries(part).map(([k, v]) => [k, v / won]));
    const q0 = lost(Q) || Q.left.find((z) => z.t <= t + 0.5 && z.t >= t - 9), kind = q0 ? 'given' : !(won > 0.02) || blind > length / 2 ? 'cannot tell' : share.line > share.other && share.line > share.usual + share.own && bend ? 'by line' : share.other > share.line && share.other > share.usual + share.own ? 'given' : 'a step aside';
    return { ...r, kind, why: q0 ? `the other ${q0.why}` : kind === 'cannot tell' ? 'too little of the road before it is known' : '', won, part, share, blind, setup: win[0].k, out: out0 >= 0 ? win[out0].k : null, outBehind: out0 >= 0 ? win[out0].gap * win[out0].x.v : null, behind: win[0].gap * win[0].x.v, metres: won * lv.x.v, wide: Math.max(...win.map((g) => Math.abs(g.apart))), side: lv.apart > 0 ? 'left' : 'right', across: Math.abs(lv.apart), bend, win };
  }
  return out.sort((x, y) => x.t - y.t);
}

/** two lone drivers on every fast piece: is one quicker at its end than what it brought out of the bend can explain? The same push makes a lead shrink (in speed squared), never grow */
function straights(A, B, L) {
  const a = A.usual, b = B.usual, push = (c, s, e) => { const l = []; for (const r of c.lone || []) for (const [k, x] of r.road) if (Math.floor(k / Math.round(L.n / BIN)) >= 1 && mod(k - s, Math.round(L.n / BIN)) <= mod(e - s, Math.round(L.n / BIN)) && Number.isFinite(x.gas)) l.push(x.gas); return l.length ? l.reduce((x, y) => x + y, 0) / l.length : NaN; };
  const N = Math.round(L.n / BIN), mean = Array.from({ length: N }, (_, k) => { const v = [a(k, 99), b(k, 99)].filter(Boolean); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN; });
  return bendsOf(mean).map((z) => { const len = mod(z.next - z.slow, N), s = z.slow + Math.round(len / 3), e = z.slow + Math.round(len * 0.95), V = (f, k) => { const l = []; for (let j = -3; j <= 3; j++) { const v = f(k + j, 99); if (v) l.push(v); } return med(l); }, a0 = V(a, s), b0 = V(b, s), a1 = V(a, e), b1 = V(b, e), first = a1 >= b1 ? 0 : 1, lead = Math.abs(a1 - b1), can = Math.sqrt(Math.max(0, Math.min(a1, b1) ** 2 + Math.max(0, first ? b0 * b0 - a0 * a0 : a0 * a0 - b0 * b0))) - Math.min(a1, b1);
    return { slow: mod(z.slow, N) * BIN, from: mod(s, N) * BIN, to: mod(e, N) * BIN, length: len * BIN, first, out: [a0, b0].map((v) => v * 3.6), end: [a1, b1].map((v) => v * 3.6), lead: lead * 3.6, more: (lead - can) * 3.6, push: [push(A, mod(s, N), mod(e, N)), push(B, mod(s, N), mod(e, N))] }; }).filter((x) => x.length >= 250);
}
module.exports = { byRoad, usualOf, bendsOf, passes, straights };
