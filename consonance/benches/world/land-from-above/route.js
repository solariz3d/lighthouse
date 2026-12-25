'use strict';
/* route.js: FROM A LINE DRAWN BY HAND TO ONE A CAR CAN DRIVE. Three steps:
 *   1. the shake of the pen goes out and every bend eases in and out (the line with the least change of bend that still lies near the drawn one);
 *   2. inside a corridor to both sides of it, the way and the heights together that move the least rock without ever being steeper than the grade allows. Every place, offset and
 *      height is looked at, so there is no better one in that corridor for this price;
 *   3. eased once more, and the heights laid again on the line as it then lies.
 *
 *   route({ at, line, through, wide, grade, bend, loose, keep, clear }) -> { p: [[x, z, y], ...] every 10 m, drawn: how far off the drawn line each point lies }
 *     through  [[x, z, y?], ...]  places it goes through, at that height when one is given; a first or last point of the line without one takes the ground's
 *     wide     (metres along) => metres to each side it may go      grade  up to 1     bend  m, the least radius it tries for
 *     loose    m: bends shorter than about six times this are taken for shake      keep  m off the drawn line that cost as much as a ten metre cut
 *     clear    [(x, z) => { d, y } | null]   built roads it leaves room for: rock between two beds stands no steeper than 3.2 up to 1 */
const { refuse } = require('../../lib/tree.js');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const HELD = 3.2, BED = 14;   // up to 1, and m between the middles of two beds that lie side by side at one height

const runOf = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += dist(p[i], p[i - 1]); return s; };
function evenly(p, step) {
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + dist(p[i], p[i - 1])); const L = s[s.length - 1], n = Math.max(6, Math.round(L / step)), out = []; let i = 0;
  for (let k = 0; k <= n; k++) { const u = L * k / n; while (i < p.length - 2 && s[i + 1] < u) i++; const t = clamp((u - s[i]) / (s[i + 1] - s[i] || 1), 0, 1); out.push([p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]); } return out;
}
/** The points nearest to q, each counting w, whose bend changes least: (W + m D'D) p = W q, D the third difference. Seven diagonals, solved straight through. */
function eased(q, w, m) {
  const n = q.length, A = [0, 1, 2, 3].map(() => new Float64Array(n)), D = [-1, 3, -3, 1]; for (let i = 0; i < n; i++) A[0][i] = w[i];
  for (let r = 0; r + 3 < n; r++) for (let a = 0; a < 4; a++) for (let b = a; b < 4; b++) A[b - a][r + a] += m * D[a] * D[b];
  const L = [0, 1, 2, 3].map(() => new Float64Array(n)), d = L[0];   // L[k][i]: row i + k, column i
  for (let i = 0; i < n; i++) { let v = A[0][i]; for (let k = 1; k <= 3 && k <= i; k++) v -= L[k][i - k] ** 2 * d[i - k]; d[i] = v;
    for (let k = 1; k <= 3 && i + k < n; k++) { let u = A[k][i]; for (let j = 1; j + k <= 3 && j <= i; j++) u -= L[j][i - j] * L[j + k][i - j] * d[i - j]; L[k][i] = u / v; } }
  const solve = (c) => { const y = q.map((v, i) => w[i] * v[c]); for (let i = 0; i < n; i++) for (let k = 1; k <= 3 && k <= i; k++) y[i] -= L[k][i - k] * y[i - k]; for (let i = 0; i < n; i++) y[i] /= d[i]; for (let i = n - 1; i >= 0; i--) for (let k = 1; k <= 3 && i + k < n; k++) y[i] -= L[k][i] * y[i + k]; return y; };
  const x = solve(0), z = solve(1); return x.map((v, i) => [v, z[i]]);
}
const radius = (p, i, r = 2) => { const a = p[Math.max(0, i - r)], b = p[i], c = p[Math.min(p.length - 1, i + r)], area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; return area < 1e-6 ? 1e9 : dist(a, b) * dist(b, c) * dist(c, a) / (4 * area); };
const nearest = (p, q, from = 0) => { let b = from; for (let i = from; i < p.length; i++) if (dist(p[i], q) < dist(p[b], q)) b = i; return b; };
/** Eased, through the places that hold; where a bend is tighter than asked, the line is let go of a little at a time until it is not. */
function flow(q, step, { loose, bend, holds }) {
  let p = evenly(q, step); const w = p.map(() => 1); w[0] = w[p.length - 1] = 1e5;
  for (const h of holds) { const i = nearest(p, h); p[i] = [h[0], h[1]]; w[i] = 1e5; }
  const m = (loose / step) ** 6, reach = Math.ceil(loose / step); let got = eased(p, w, m), best = [got, 0];
  for (let pass = 0; pass < 40; pass++) { const tight = []; for (let i = 2; i < got.length - 2; i++) if (radius(got, i) < bend) tight.push(i); if (!tight.length) return got; const least = Math.min(...tight.map((i) => radius(got, i))); if (least > best[1]) best = [got, least]; const near = new Set(tight.flatMap((i) => Array.from({ length: 2 * reach + 1 }, (_, k) => i - reach + k))); for (const i of near) if (w[i] < 1e4 && w[i] > 1e-4) w[i] *= 0.7; got = eased(p, w, m); }
  return best[0];   // a hairpin let go of draws together: the roundest try is kept
}
// what a metre of road costs, y over or under the ground: a few deep places cost more than many shallow, and rock put there a little more than rock taken away
const price = (up) => (up > 0 ? 1.25 * up + up * up / 30 : -up + up * up / 40);

/** the least of a[j] for j within k of each i, and where: a queue that only rises */
function lowest(a, off, n, k, out, at, queue) { let head = 0, tail = 0, next = 0; for (let i = 0; i < n; i++) { while (next < n && next <= i + k) { const v = a[off + next]; while (tail > head && a[off + queue[tail - 1]] >= v) tail--; queue[tail++] = next++; } while (queue[head] < i - k) head++; at[i] = queue[head]; out[i] = a[off + queue[head]]; } }

/** The way through the corridor and its heights, both at once. P(i, o): the place o cells off the line at its point i. -> [{ o, y }] */
function search({ at, base, wide, grade, long = 1, bend, keep, clear, fixed, Q, ACROSS, DS }) {
  const n = base.length, way = base.map((_, i) => { const a = base[Math.max(0, i - 1)], b = base[Math.min(n - 1, i + 1)], l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), most = Math.max(...base.map((_, i) => wide(i * DS))), O = Math.round(most / ACROSS), W = 2 * O + 1;
  // toward the middle of a bend the corridor ends where the way would turn tighter than asked: past the middle it would fold back on itself
  const inside = base.map((_, i) => { let left = 1e9, right = 1e9; for (let j = Math.max(1, i - 1); j <= Math.min(n - 2, i + 1); j++) { const a = base[j - 1], b = base[j], c = base[j + 1], t = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), r = Math.max(0, radius(base, j) - bend); if (t > 0) left = Math.min(left, r); else right = Math.min(right, r); } return [left, right]; }), open = (i, o) => (o > 0 ? o * ACROSS <= inside[i][0] : -o * ACROSS <= inside[i][1]);
  const place = (i, o) => [base[i][0] - way[i][1] * o * ACROSS, base[i][1] + way[i][0] * o * ACROSS], ground = new Float32Array(n * W); let lo = 1e9, hi = -1e9;
  for (let i = 0; i < n; i++) for (let o = -O; o <= O; o++) { const [x, z] = place(i, o), h = at(x, z); ground[i * W + o + O] = h; if (h < lo) lo = h; if (h > hi) hi = h; }
  for (const f of fixed) if (f.y !== undefined) { lo = Math.min(lo, f.y); hi = Math.max(hi, f.y); } lo -= 10; hi += 10; const N = Math.ceil((hi - lo) / Q) + 1; if (n * W * N > 1.2e8) throw refuse('that corridor is too much at once (' + n * W * N + ' places): a shorter line, or a narrower one');
  let was = new Float32Array(W * N).fill(1e12), now = new Float32Array(W * N); const backO = new Int8Array(n * W * N), backL = new Int8Array(n * W * N), out = new Float32Array(N), from = new Int32Array(N), queue = new Int32Array(2 * N), pin = new Map(fixed.map((f) => [f.i, f]));
  const own = (i, o, cost) => { const f = pin.get(i), g = ground[i * W + o + O], [x, z] = place(i, o), off = 10 * (o * ACROSS / keep) ** 2, side = [-12, 12].map((m) => at(x - way[i][1] * m, z + way[i][0] * m)), near = clear.map((c) => c(x, z)).filter((c) => c && c.y !== null);
    for (let l = 0; l < N; l++) { const y = lo + l * Q; if (f && ((f.y !== undefined && Math.abs(y - f.y) > Q / 2 + 1e-9))) { cost[l] = 1e12; continue; } let c = (2 * price(y - g) + price(y - side[0]) + price(y - side[1])) / 4 + off; for (const r of near) if (Math.abs(y - r.y) > HELD * Math.max(0, r.d - BED)) c += 400; cost[l] = c * DS; } };
  const cost = new Float32Array(N); own(0, 0, cost); for (let l = 0; l < N; l++) was[O * N + l] = cost[l];
  for (let i = 1; i < n; i++) {
    now.fill(1e12); const steep = grade(i * DS * long), room = pin.has(i) || i === n - 1 ? 0 : Math.min(O, Math.round(wide(i * DS) / ACROSS));
    for (let o = -room; o <= room; o++) { if (o && !open(i, o)) continue; const to = place(i, o), T = (o + O) * N, B = i * W * N + T;
      for (let d = -2; d <= 2; d++) { const f = o + d; if (f < -O || f > O) continue; const a = place(i - 1, f), v = [to[0] - a[0], to[1] - a[1]], l = Math.hypot(v[0], v[1]); if (O && v[0] * way[i][0] + v[1] * way[i][1] < 0.35 * DS) continue;
        const k = Math.max(1, Math.floor(steep * l / Q)), turn = 40 * (d * ACROSS / DS) ** 2 * DS; lowest(was, (f + O) * N, N, k, out, from, queue);
        for (let j = 0; j < N; j++) { const c = out[j] + turn; if (c < now[T + j]) { now[T + j] = c; backO[B + j] = d; backL[B + j] = from[j] - j; } } }
      own(i, o, cost); for (let j = 0; j < N; j++) now[T + j] = Math.min(1e12, now[T + j] + cost[j]); }
    [was, now] = [now, was];
    if (pin.has(i) || i === n - 1) { let open1 = false; for (let j = 0; j < N && !open1; j++) open1 = was[O * N + j] < 1e11; if (!open1) { const b = [...pin.keys()].filter((k) => k < i).sort((p, q) => q - p)[0] ?? 0, say = (k) => place(k, 0).map(Math.round).join(',') + (pin.get(k)?.y === undefined ? '' : ' at ' + pin.get(k).y + ' m'); throw refuse('no way through: from ' + say(b) + ' to ' + say(i) + ', ' + Math.round((i - b) * DS) + ' m along, there is too little road for ' + (100 * steep).toFixed(1) + ' %; a wider corridor, or one height less'); } } }
  let l = 0, o = 0; for (let j = 0; j < N; j++) if (was[O * N + j] < was[O * N + l]) l = j;
  const path = []; for (let i = n - 1; i >= 0; i--) { path.push({ q: place(i, o), o: o * ACROSS, y: lo + l * Q }); if (!i) break; const B = i * W * N + (o + O) * N + l, d = backO[B], m = backL[B]; o += d; l += m; } return path.reverse();
}

function route({ at, line, through = [], wide = () => 60, grade = () => 0.085, bend = 60, loose = 40, keep = 60, clear = [] }) {
  const drawn = line.p, ends = [drawn[0], drawn[drawn.length - 1]], holds = through.filter((h) => ends.every((e) => dist(e, h) > 15)), DS = 20;
  const same = (e) => through.find((h) => dist(h, e) <= 15), raw = drawn.map((v) => [...v]); [0, raw.length - 1].forEach((k, j) => { const h = same(ends[j]); if (h) raw[k] = [h[0], h[1]]; });
  const base = flow(raw, DS, { loose, bend, holds }), pins = (p, step) => { const out = holds.map((h) => ({ i: nearest(p, h), y: h[2] })); [0, p.length - 1].forEach((i, k) => { const h = same(ends[k]); out.push({ i, y: h ? h[2] : at(...p[i]) }); }); return out; };
  const n0 = base.length;   // a little under the grade: the easing after it makes the way a few metres shorter
  const path = search({ at, base, wide, grade: (s) => grade(s) * 0.965, bend: bend * 0.8, keep, clear, fixed: pins(base), Q: n0 > 700 ? 0.25 : 0.125, ACROSS: 10, DS });
  // the way changes sides in steps of ten metres: evened out along the road before it is eased, or a step becomes a kink
  const sides = path.map((_, i) => { const k = Math.min(3, i, path.length - 1 - i); let t = 0; for (let j = -k; j <= k; j++) t += path[i + j].o; return t / (2 * k + 1); }), aside = base.map((b, i) => { const a = base[Math.max(0, i - 1)], c = base[Math.min(base.length - 1, i + 1)], l = dist(a, c) || 1; return [b[0] - (c[1] - a[1]) / l * sides[i], b[1] + (c[0] - a[0]) / l * sides[i]]; });
  const p = evenly(flow(aside, DS, { loose: loose * 0.8, bend, holds }), 10), n = p.length, fine = search({ at, base: p, wide: () => 0, grade, long: (base.length - 1) * DS / runOf(p), bend, keep, clear, fixed: pins(p), Q: 0.025, ACROSS: 10, DS: dist(p[0], p[1]) });
  // no kink from one grade to the next: averaged along the road, and what that took at a place that holds is given back over 150 m to both sides
  const mean = (a, m) => a.map((_, i) => { const k = Math.min(m, i, n - 1 - i); let t = 0; for (let j = -k; j <= k; j++) t += a[i + j]; return t / (2 * k + 1); }); let y = mean(mean(fine.map((v) => v.y), 5), 4);
  for (const f of pins(p)) if (f.y !== undefined) { const off = f.y - y[f.i]; y = y.map((v, i) => { const t = clamp(Math.abs(i - f.i) / 15, 0, 1); return v + off * (1 - t * t * (3 - 2 * t)); }); }
  // outward from every place that holds, no step steeper than asked: what is too much there is spread as far as it needs
  const held = pins(p).filter((f) => f.y !== undefined).map((f) => f.i).sort((a, b) => a - b), step = dist(p[0], p[1]), long = (base.length - 1) * DS / runOf(p); for (const f of held) for (const d of [1, -1]) for (let i = f + d; i >= 0 && i < n && !held.includes(i); i += d) { const up = 1.01 * grade(i * step * long) * step, v = clamp(y[i], y[i - d] - up, y[i - d] + up); if (v === y[i] && Math.abs(i - f) > 20) break; y[i] = v; }
  const far = drawn.length > 1 ? p.map((q) => { let b = 1e9; for (let i = 1; i < drawn.length; i++) { const a = drawn[i - 1], dx = drawn[i][0] - a[0], dz = drawn[i][1] - a[1], t = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); b = Math.min(b, Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t)); } return b; }) : p.map(() => 0);
  return { p: p.map((q, i) => [+q[0].toFixed(1), +q[1].toFixed(1), +y[i].toFixed(2)]), drawn: far };
}
module.exports = { route, eased, flow, radius, evenly };
