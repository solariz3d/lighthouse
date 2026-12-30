'use strict';
/* compare.js: how far apart two runs of one driver are, where two drivers met, and what it says about the third line. Plain sums. */
const { BIN } = require('./read.js');
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), at = (a, q) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
const LONG = 5.5, WIDE = 2.7;   // m, a car's length and width: nearer than that along the road two cars are beside each other

/** the same laps of two runs, row by row: { mean, p95, wide: m of road a lap where more than 1 m, laps } or null. A lap in which the car left the road is no line and stays out */
function apart(a, b, { cross = false } = {}) {
  const d = []; let laps = 0; for (const [l, x] of a.laps) for (const [m, y] of b.laps) { if (cross ? a === b && l >= m : l !== m) continue; if (l < 1 || m < 1 || !x.clean || !y.clean || !x.whole || !y.whole) continue; laps++; for (const [bin, o] of x.bins) { const q = y.bins.get(bin); if (q !== undefined) d.push(Math.abs(o - q)); } }
  return laps ? { mean: mean(d), p95: at(d, 0.95), wide: d.filter((v) => v > 1).length * BIN / laps, laps } : null;
}
/** the mean over every pair of runs of two lots; the same lot twice: each against each other one */
function between(A, B) {
  const r = []; A.forEach((a, i) => B.forEach((b, j) => { if (A === B && i >= j) return; const q = apart(a, b); if (q) r.push(q); }));
  return r.length ? { mean: mean(r.map((x) => x.mean)), p95: mean(r.map((x) => x.p95)), wide: mean(r.map((x) => x.wide)), pairs: r.length } : null;
}
/** the way a driver drives alone: at every bin the middle of its clean laps */
function ownWay(runs) {
  const by = new Map(), take = (first) => { for (const r of runs) for (const [l, g] of r.laps) if (l >= (first ? 0 : 1) && g.clean && (first || g.whole)) for (const [b, o] of g.bins) { if (!by.has(b)) by.set(b, []); by.get(b).push(o); } }; take(false); if (!by.size) take(true);
  return new Map([...by].map(([b, l]) => [b, at(l, 0.5)]));
}

/** where two cars of one run were within `near` metres of road: each meeting with its nearest moment, who came by whom, and touches */
function meetings(a, b, L, near = 40) {
  const T = new Map(b.track.map((x) => [Math.round(x.t * 50), x])), out = []; let m = null;
  for (const x of a.track) { let y = null; for (const k of [0, 1, -1, 2, -2]) if ((y = T.get(Math.round(x.t * 50) + k))) break; if (!y || !x.on || !y.on) continue;
    const gap = ((x.row - y.row) % L.n + 1.5 * L.n) % L.n - L.n / 2; if (Math.abs(gap) > near) continue; const d = Math.hypot(x.p[0] - y.p[0], x.p[1] - y.p[1], x.p[2] - y.p[2]);
    if (!m || x.t - m.to > 2.5) out.push(m = { from: x.t, to: x.t, least: Infinity, passes: [], side: null, beside: 0, touches: 0 }); if (m.ahead === undefined && Math.abs(gap) > 2) m.ahead = Math.sign(gap);
    if (Math.abs(gap) > 2 && m.ahead && Math.sign(gap) !== m.ahead) { m.ahead = Math.sign(gap); const by = gap > 0 ? [x, y] : [y, x]; m.passes.push({ t: x.t, who: gap > 0 ? 0 : 1, row: x.row, lap: x.lap, side: by[0].off > by[1].off ? 'left' : 'right', across: Math.abs(x.off - y.off) }); }
    if (Math.abs(gap) < LONG) m.beside += (x.t - m.to > 0 ? x.t - m.to : 0) * x.kmh / 3.6; m.to = x.t; if (d < m.least) Object.assign(m, { least: d, gap, t: x.t, a: x, b: y, across: Math.abs(x.off - y.off) }); }
  for (const g of out) { let last = -9; for (const t of a.hits) if (t >= g.from - 0.2 && t <= g.to + 0.2 && t - last > 1 && b.hits.some((q) => Math.abs(q - t) < 0.15)) { const x = a.track.reduce((p, q) => (Math.abs(q.t - t) < Math.abs(p.t - t) ? q : p)), y = b.track.reduce((p, q) => (Math.abs(q.t - t) < Math.abs(p.t - t) ? q : p)); if (Math.hypot(x.p[0] - y.p[0], x.p[1] - y.p[1], x.p[2] - y.p[2]) < 9) { g.touches++; last = t; } } }
  return out;
}

const HOLDS = 2, SAME = 1.25;   // clearly more: twice as far; the same: within a quarter,
const SEEN = 100;   // and a change counts only when the path lies more than 1 m aside on this many metres of a lap: a driver alone repeats itself to 2 cm, and 5 cm is no new line
/** the map's own words, for each car: lots = { alone, two, three, start2 } of runs, by start for the races. -> { word, why: [...], rows: [...] } */
function verdict(cars) {
  const rows = [], why = []; let holds = true, fails = 0, known = 0;
  for (const c of cars) {
    const first = [...c.three.keys()][0] || [...c.two.keys()][0], t2 = c.two.get(first) || [], t3 = c.three.get(first) || [], other = [...c.three.keys()].find((k) => k !== first), rep = (m) => [...m.values()].map((l) => between(l, l)).filter(Boolean), worst = (l) => l.reduce((a, b) => (!a || b.mean > a.mean ? b : a), null);
    const alone = c.alone.length > 1 ? between(c.alone, c.alone) : c.alone.length ? apart(c.alone[0], c.alone[0], { cross: true }) : null;
    const v = { alone, two: worst(rep(c.two)), three: worst(rep(c.three)), own2: between(t2, c.alone), own3: between(t3, c.alone), diff: between(t3, t2), start: other !== undefined ? between(t3, c.three.get(other)) : null };
    const said = [['alone and alone again', v.alone, 'noise'], ['race 2 and its repeat', v.two, 'noise'], ['race 3 and its repeat', v.three, 'noise'], ['race 2 and alone', v.own2], ['race 3 and alone', v.own3], ['RACE 3 AND RACE 2', v.diff], ['race 3, start one and start two', v.start]];
    for (const [what, q, kind] of said) rows.push({ car: c.name, what, kind: kind || 'signal', q });
    const lack = said.filter(([, q]) => !q).map(([w]) => w.toLowerCase()); if (lack.length) why.push(`${c.name}: nothing to read for ${lack.join('; ')}`);
    const noise = Math.max(...[v.alone, v.two, v.three].filter(Boolean).map((q) => q.mean), 0); if (lack.length) holds = false;
    if (v.diff && v.alone) { known++; if (v.diff.mean <= SAME * v.alone.mean || v.diff.wide < SEEN) { fails++; why.push(`${c.name}: race 3 is ${v.diff.mean.toFixed(2)} m from race 2 and more than 1 m on ${Math.round(v.diff.wide)} m of a lap (alone from alone: ${v.alone.mean.toFixed(2)} m)`); } }
    for (const [w, q, base] of [['race 3 and alone', v.own3, v.alone], ['race 3 and race 2', v.diff, { mean: noise }], ['the two starts', v.start, { mean: Math.max(...[v.three, v.alone].filter(Boolean).map((x) => x.mean), 0) }]]) if (q && base && !(q.mean >= HOLDS * base.mean && q.wide >= SEEN)) { holds = false; why.push(q.wide < SEEN ? `${c.name}: ${w} are more than 1 m apart on only ${Math.round(q.wide)} m of a lap; ${SEEN} m would count` : `${c.name}: ${w} are ${q.mean.toFixed(2)} m apart; ${(HOLDS * base.mean).toFixed(2)} m would be clearly more than the ${base.mean.toFixed(2)} m between repeats`); } }
  const word = !cars.length ? 'CANNOT TELL' : holds ? 'HOLDS' : known === cars.length && fails === cars.length ? 'FAILS' : 'CANNOT TELL';
  if (word === 'HOLDS') why.push('both drivers left the way they drive alone and the way of race 2 by at least twice what any repeat differs by, and the other start gave another line'); return { word, why, rows };
}
module.exports = { apart, between, ownWay, meetings, verdict, mean, at, LONG, WIDE, HOLDS, SAME, SEEN };
