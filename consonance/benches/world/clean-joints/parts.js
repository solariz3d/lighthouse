'use strict';
/* parts.js: a heap of triangles taken apart into the parts it was made of, and where two of them are not clean. Pure: numbers in, numbers out, metres.
 *
 *   partsOf(pieces)            pieces: [{ name, group, pos: [x, y, z, ...], ix: [a, b, c, ...], by }] -> parts. by: who made it, one word, or [[up to this point, who], ...].
 *                              A part is what hangs together by whole edges; pieces of
 *                              different groups are never one part (a model's own objects), pieces of one group may be (a wall and its top in two materials)
 *       a part: { name, by, tris, lo, hi, dims: [long, middle, thin], solid, edges, loops }     solid: it has an inside. An end left open is closed for the asking, and kept in loops
 *   meet(A, B, tol) -> null, or { touch, hits: { kind, depth, along, out, p } or null }
 *       kind     through   an edge of one goes into the other and comes out of it again, and the other's edges are cut as well
 *                passes    one goes clean through the faces of the other, as a thin beam through a thick one: from both sides it looks joined
 *                pierces   one goes through a sheet, which has no inside: a wall through a floor, a pipe through a wall
 *                overlap   each has an edge that ends inside the other, or one's end lies deeper than anything runs through
 *                same      they fill the same room, face on face, with faces in one plane; a band right round a pipe is passes
 *                ends      one ends inside the other and nothing of it comes out
 *                buried    the whole of one lies inside the other, where nobody sees it
 *       depth    how far inside, to the nearest face; along: how long the run inside is; out: how far it stands out on the far side, or past the side; p: where to look
 *   flush(A, B) -> { area, p } or null: faces of both in one plane, looking the same way, one over the other: they flicker where the two differ in colour
 *                              either: two sheets, whichever way they look, and `apart` metres between them at the most
 *   crosses(A, B)              whether they go into each other at all, no more: quick
 *   sameAs(part)               a word that two parts share when one is the other moved, not turned
 *   near(part, p) -> metres to its nearest face      inside(part, p)      firstHit(part, from, dir, far) -> metres, or Infinity */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]);
const add = (a, d, t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t], unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const WELD = 0.002, FLAT = 0.004;   // m: points nearer than this are one; a part no thicker than this is a sheet

// ---- a tree of boxes over triangles ----
class Tree {
  constructor(t, caps = 0) {   // t: nine numbers a triangle; the last `caps` of them close an open end and are no real face
    const n = t.length / 9; this.t = t; this.real = n - caps; this.at = Int32Array.from({ length: n }, (_, i) => i); this.nodes = [];
    const mid = new Float64Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) mid[3 * i + k] = (t[9 * i + k] + t[9 * i + 3 + k] + t[9 * i + 6 + k]) / 3;
    const make = (a, b) => {
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], node = { lo, hi, a, b, l: null, r: null };
      for (let i = a; i < b; i++) for (let q = 9 * this.at[i], j = 0; j < 9; j++) { const v = t[q + j], k = j % 3; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
      if (b - a > 6) { const k = [0, 1, 2].reduce((m, i) => (hi[i] - lo[i] > hi[m] - lo[m] ? i : m), 0); this.at.subarray(a, b).sort((i, j) => mid[3 * i + k] - mid[3 * j + k]); const c = (a + b) >> 1; node.l = make(a, c); node.r = make(c, b); }
      return node;
    };
    this.root = n ? make(0, n) : null;
  }
  /** every t in [0, far] at which from + dir * t crosses a triangle */
  hits(from, dir, far, realOnly = false) {
    const out = [], inv = dir.map((v) => 1 / v), t = this.t, stack = this.root ? [this.root] : [];
    while (stack.length) {
      const n = stack.pop(); let a = 0, b = far;
      for (let k = 0; k < 3; k++) { if (dir[k] === 0) { if (from[k] < n.lo[k] - 1e-9 || from[k] > n.hi[k] + 1e-9) b = -1; continue; } const u = (n.lo[k] - from[k]) * inv[k], v = (n.hi[k] - from[k]) * inv[k]; a = Math.max(a, Math.min(u, v) - 1e-9); b = Math.min(b, Math.max(u, v) + 1e-9); }
      if (a > b) continue; if (n.l) { stack.push(n.l, n.r); continue; }
      for (let i = n.a; i < n.b; i++) {
        const id = this.at[i]; if (realOnly && id >= this.real) continue; const q = 9 * id, ax = t[q], ay = t[q + 1], az = t[q + 2], e1 = [t[q + 3] - ax, t[q + 4] - ay, t[q + 5] - az], e2 = [t[q + 6] - ax, t[q + 7] - ay, t[q + 8] - az];
        const h = cross(dir, e2), d = dot(e1, h); if (Math.abs(d) < 1e-12) continue; const s = [from[0] - ax, from[1] - ay, from[2] - az], u = dot(s, h) / d; if (u < 0 || u > 1) continue;
        const c = cross(s, e1), v = dot(dir, c) / d; if (v < 0 || u + v > 1) continue; const w = dot(e2, c) / d; if (w >= 0 && w <= far) out.push(w);
      }
    }
    return out.sort((x, y) => x - y);
  }
  /** the numbers of the triangles whose own box meets the box lo..hi */
  meeting(lo, hi) {
    const out = [], stack = this.root ? [this.root] : []; while (stack.length) { const n = stack.pop(); if ([0, 1, 2].some((k) => n.lo[k] > hi[k] || n.hi[k] < lo[k])) continue; if (n.l) stack.push(n.l, n.r); else for (let i = n.a; i < n.b; i++) out.push(this.at[i]); }
    return out;
  }
  /** metres from p to the nearest real face, or `far` where none is nearer */
  near(p, far = Infinity) {
    let best = far; const t = this.t, off = (n) => { let d = 0; for (let k = 0; k < 3; k++) { const e = p[k] < n.lo[k] ? n.lo[k] - p[k] : p[k] > n.hi[k] ? p[k] - n.hi[k] : 0; d += e * e; } return Math.sqrt(d); };
    const go = (n) => {
      if (off(n) >= best) return; if (n.l) { const [a, b] = off(n.l) <= off(n.r) ? [n.l, n.r] : [n.r, n.l]; go(a); go(b); return; }
      for (let i = n.a; i < n.b; i++) { const q = 9 * this.at[i]; if (this.at[i] < this.real) best = Math.min(best, toTri(p, [t[q], t[q + 1], t[q + 2]], [t[q + 3], t[q + 4], t[q + 5]], [t[q + 6], t[q + 7], t[q + 8]])); }
    };
    if (this.root) go(this.root); return best;
  }
}
function toTri(p, a, b, c) {
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), n = cross(ab, ac), nn = dot(n, n);
  if (nn > 0) { const w = dot(cross(ab, ap), n) / nn, v = dot(cross(ap, ac), n) / nn; if (v >= 0 && w >= 0 && v + w <= 1) return Math.abs(dot(ap, n)) / Math.sqrt(nn); }
  const seg = (u, v) => { const d = sub(v, u), l = dot(d, d), t = l ? Math.min(1, Math.max(0, dot(sub(p, u), d) / l)) : 0; return len(sub(p, add(u, d, t))); };
  return Math.min(seg(a, b), seg(b, c), seg(c, a));
}

// ---- parts ----
/** One number for each place: points within WELD of each other get the same. */
function welder() {
  const cells = new Map(), xyz = [];
  const key = (i, j, k) => i + ',' + j + ',' + k;
  return { xyz, id(x, y, z) {
    const f = [x / WELD, y / WELD, z / WELD], r = f.map(Math.round), side = f.map((v, k) => (v - r[k] > 0.25 ? 1 : v - r[k] < -0.25 ? -1 : 0));
    for (const i of side[0] ? [0, side[0]] : [0]) for (const j of side[1] ? [0, side[1]] : [0]) for (const k of side[2] ? [0, side[2]] : [0]) { const was = cells.get(key(r[0] + i, r[1] + j, r[2] + k)); if (was !== undefined) return was; }
    const n = xyz.length / 3; xyz.push(x, y, z); cells.set(key(...r), n); return n;
  } };
}
function joiner(n) { const up = Int32Array.from({ length: n }, (_, i) => i), root = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }; return { root, join(a, b) { a = root(a); b = root(b); if (a !== b) up[b] = a; } }; }

function partsOf(pieces) {
  const byGroup = new Map(); for (const p of pieces) { const g = p.group || ''; if (!byGroup.has(g)) byGroup.set(g, []); byGroup.get(g).push(p); }
  return [...byGroup.values()].flatMap(partsOfGroup);
}
function partsOfGroup(pieces) {
  const w = welder(), tri = [], from = [], made = [], of = [], corner = [], seen = new Set(); let base = 0;
  for (const p of pieces) {
    const ids = new Int32Array(p.pos.length / 3); for (let i = 0; i < ids.length; i++) { const x = p.pos[3 * i], y = p.pos[3 * i + 1], z = p.pos[3 * i + 2]; if (!Number.isFinite(x + y + z)) throw new Error(p.name + ' has a point that is no number'); ids[i] = w.id(x, y, z); }
    for (let t = 0; t + 2 < p.ix.length; t += 3) {
      const a = ids[p.ix[t]], b = ids[p.ix[t + 1]], c = ids[p.ix[t + 2]]; if (a === b || b === c || a === c) continue;
      const k = [a, b, c].sort((x, y) => x - y).join(); if (seen.has(k)) continue; seen.add(k);   // drawn from both sides: one face
      tri.push(a, b, c); corner.push(base + p.ix[t], base + p.ix[t + 1], base + p.ix[t + 2]); from.push(p.name); made.push(Array.isArray(p.by) ? whose(p.by, p.ix[t]) : p.by || ''); of.push(p.set || '');
    }
    base += ids.length;
  }
  const n = tri.length / 3, J = joiner(n), first = new Int32Array(base).fill(-1), edges = new Map();
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const c = corner[3 * t + k]; if (first[c] < 0) first[c] = t; else J.join(first[c], t); }
  const each = (f) => { for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const a = tri[3 * t + k], b = tri[3 * t + (k + 1) % 3]; f(a < b ? a * 67108864 + b : b * 67108864 + a, t); } };
  each((k, t) => { const l = edges.get(k); if (l) l.push(t); else edges.set(k, [t]); });
  for (const l of edges.values()) if (l.length === 2) J.join(l[0], l[1]);   // an edge that more than two faces share is where two parts lie against each other
  const sets = new Map(); for (let t = 0; t < n; t++) { const r = J.root(t); if (!sets.has(r)) sets.set(r, []); sets.get(r).push(t); }
  const P = (i) => [w.xyz[3 * i], w.xyz[3 * i + 1], w.xyz[3 * i + 2]];
  return [...sets.values()].map((list) => onePart(list, tri, from, P, made, of));
}
/** who made this point, of [[up to, who], ...] */
function whose(by, i) { let a = 0, b = by.length - 1; if (b < 0) return ''; while (a < b) { const m = (a + b) >> 1; if (i < by[m][0]) b = m; else a = m + 1; } return by[a][1]; }
function onePart(list, tri, from, P, made, of) {
  const names = new Map(), makers = new Map(), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], flat = [], uses = new Map(); let area = 0, mostly = null, most = 0;
  for (const t of list) {
    const q = [P(tri[3 * t]), P(tri[3 * t + 1]), P(tri[3 * t + 2])], n = cross(sub(q[1], q[0]), sub(q[2], q[0])), a = len(n) / 2; area += a; const u = unit(n); names.set(from[t], (names.get(from[t]) || 0) + a); makers.set(made[t], (makers.get(made[t]) || 0) + a); if (a > most) { most = a; mostly = u; }
    for (const p of q) { flat.push(...p); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }
    for (let k = 0; k < 3; k++) { const i = tri[3 * t + k], j = tri[3 * t + (k + 1) % 3], key = Math.min(i, j) + ',' + Math.max(i, j), was = uses.get(key); if (was) { was.n++; if (Math.abs(dot(was.u, u)) < 0.9994) was.sharp = true; } else uses.set(key, { i, j, u, n: 1, sharp: false }); }
  }
  const edges = [], loose = []; for (const e of uses.values()) { if (e.n === 1) loose.push(e); if (e.n !== 2 || e.sharp) edges.push([P(e.i), P(e.j)]); }
  // its own three ways: along its longest edge, square to its biggest face, and across
  let way = [1, 0, 0], long = 0; for (const [a, b] of edges) { const d = sub(b, a), l = len(d); if (l > long) { long = l; way = unit(d); } }
  let up = sub(mostly, way.map((v) => v * dot(mostly, way))); if (len(up) < 1e-6) up = cross(way, Math.abs(way[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); up = unit(up);
  const span = (d) => { let a = Infinity, b = -Infinity; for (let i = 0; i < flat.length; i += 3) { const v = flat[i] * d[0] + flat[i + 1] * d[1] + flat[i + 2] * d[2]; a = Math.min(a, v); b = Math.max(b, v); } return b - a; };
  const dims = [span(way), span(up), span(cross(way, up))].sort((a, b) => b - a), thin = dims[2] < FLAT;
  // the ends left open, and what would close them
  const loops = [], caps = []; let closed = !thin; const next = new Map(); for (const e of loose) for (const [a, b] of [[e.i, e], [e.j, e]]) { if (!next.has(a)) next.set(a, []); next.get(a).push(b); }
  const used = new Set(); for (const e0 of loose) {
    if (used.has(e0)) continue; used.add(e0); const ring = [e0.i]; let at = e0.j; while (at !== e0.i) { ring.push(at); const e = next.get(at).find((x) => !used.has(x)); if (!e) break; used.add(e); at = e.i === at ? e.j : e.i; }
    const p = ring.map(P), c = [0, 1, 2].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length), N = [0, 0, 0]; let own = 0; p.forEach((a, i) => { const x = cross(sub(a, c), sub(p[(i + 1) % p.length], c)); own += len(x) / 2; for (let k = 0; k < 3; k++) N[k] += x[k] / 2; });
    if (at !== e0.i || p.length < 3) { closed = false; continue; } if (own < 1e-5) continue;   // a seam that only looks open: no width
    const n = unit(N), size = Math.max(...p.map((q) => len(sub(q, c)))) * 2, bend = Math.max(...p.map((q) => Math.abs(dot(sub(q, c), n)))), level = bend < 0.02 + 0.01 * size;
    if (!level && own > 0.4 * area) { closed = false; continue; }   // a bent sheet's own rim, no opening
    p.forEach((a, i) => caps.push(...a, ...p[(i + 1) % p.length], ...c)); if (!thin && level) loops.push({ p, c, n, size, area: own });
  }
  const whole = Float64Array.from(closed ? [...flat, ...caps] : flat); let tree = null, lines = null;
  return { set: of[list[0]], name: [...names].sort((a, b) => b[1] - a[1])[0][0], by: [...makers].sort((a, b) => b[1] - a[1])[0][0], tris: list.length, lo, hi, dims, area, edges, loops, solid: closed, flat: Float64Array.from(flat), get lines() { return lines || (lines = new Tree(Float64Array.from(edges.flatMap(([a, b]) => [...a, ...b, ...b])))); },
    get tree() { return tree || (tree = new Tree(whole, closed ? caps.length / 9 : 0)); } };
}

// ---- asking a part ----
const WAYS = [[0.5377, 0.6121, 0.5798], [-0.3319, 0.7213, -0.6079], [0.8123, -0.2711, -0.5164]];
const inBox = (P, p, by = 0) => p[0] >= P.lo[0] - by && p[0] <= P.hi[0] + by && p[1] >= P.lo[1] - by && p[1] <= P.hi[1] + by && p[2] >= P.lo[2] - by && p[2] <= P.hi[2] + by;
const inside = (P, p) => P.solid && inBox(P, p) && WAYS.filter((d) => P.tree.hits(p, d, 1e6).length % 2 === 1).length >= 2;
const near = (P, p, far) => P.tree.near(p, far);
const firstHit = (P, from, dir, far) => { const h = P.tree.hits(from, dir, far, true); return h.length ? h[0] : Infinity; };
const boxesMeet = (A, B, by) => [0, 1, 2].every((k) => A.lo[k] - by <= B.hi[k] && B.lo[k] - by <= A.hi[k]);

/** How the edges of A run through B. */
function run(A, B, tol) {
  const o = { through: null, ends: null, whole: false, touch: false, past: 0, door: null };
  const most = 0.55 * Math.min(B.dims[2], ...B.hi.map((v, k) => v - B.lo[k])) + tol;   // nothing lies deeper in a thing than half its thickness: more than that and it has no true inside
  const some = A.edges.length > 24 ? A.lines.meeting(B.lo, B.hi) : A.edges.map((_, i) => i); o.whole = some.length > 0 && some.length === A.edges.length;
  for (const [P, Q] of some.map((i) => A.edges[i])) {
    const box = { lo: [0, 1, 2].map((k) => Math.min(P[k], Q[k])), hi: [0, 1, 2].map((k) => Math.max(P[k], Q[k])) }; if (!boxesMeet(box, B, 0)) { o.whole = false; continue; }
    const d = sub(Q, P), L = len(d); if (L < 1e-6) continue; const dir = unit(d), ts = B.tree.hits(P, dir, L).filter((t, i, a) => !i || t - a[i - 1] > 1e-5); if (ts.length) o.touch = true;
    if (!B.solid) {
      o.whole = false; for (const t of ts) { if (t < tol || L - t < tol) continue; const out = Math.min(near(B, P), near(B, Q)); if (out > tol && (!o.through || out > o.through.depth)) o.through = { sheet: true, depth: out, along: 0, out, p: add(P, dir, t) }; } continue; }
    const cuts = [0, ...ts, L]; let all = true;
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1], b = cuts[i]; if (b - a < 1e-5) continue; if (!inside(B, add(P, dir, (a + b) / 2))) { all = false; continue; }
      const steps = Math.min(9, 2 + Math.ceil((b - a) / 0.5)); let depth = 0, deep = null; for (let k = 0; k <= steps; k++) { const p = add(P, dir, a + (b - a) * k / steps), e = near(B, p); if (e > depth) { depth = e; deep = p; } }
      if (depth <= tol) { all = false; continue; } o.touch = true; if (depth > most) { all = false; continue; }
      const before = a > tol ? near(B, P) : 0, after = L - b > tol ? near(B, Q) : 0, out = Math.min(before, after), through = a > tol && L - b > tol && out > tol, k = through ? 'through' : 'ends', was = o[k];
      if (!through && L < 1.5 * A.dims[1]) o.past = Math.max(o.past, before, after);   // an edge across its end: how far the corner stands out beside
      if (!through && (a > tol || L - b > tol) && (!o.door || depth > o.door.depth)) o.door = { depth, p: add(P, dir, a > tol ? a : b) };   // where it goes in: that is to be seen, the deepest point is not
      if (!was || depth > was.depth * 1.02 || (depth > was.depth * 0.98 && out > was.out)) o[k] = { depth, along: b - a, out: through ? out : 0, p: through ? add(P, dir, before < after ? a : b) : a > tol ? add(P, dir, a) : L - b > tol ? add(P, dir, b) : deep };
    }
    if (!all) o.whole = false;
  }
  if (o.ends) { o.ends.out = o.past; if (o.door) o.ends.p = o.door.p; } if (!B.solid) o.whole = false; return o;
}
/** Does an edge of one cross a face of the other: all that is asked of a part and the rock it stands in. */
function crosses(A, B) {
  const some = (X, Y) => (X.edges.length > 24 ? X.lines.meeting(Y.lo, Y.hi).map((i) => X.edges[i]) : X.edges).some(([p, q]) => { const d = sub(q, p), l = len(d); return l > 1e-6 && Y.tree.hits(p, unit(d), l, true).length > 0; });
  return A.edges.length <= B.edges.length ? some(A, B) || some(B, A) : some(B, A) || some(A, B);
}
function meet(A, B, tol = 0.03) {
  if (!boxesMeet(A, B, 0)) return null; const a = run(A, B, tol), b = run(B, A, tol), touch = a.touch || b.touch, best = (x, y) => (!x ? y : !y ? x : x.sheet !== y.sheet ? (x.sheet ? y : x) : x.depth >= y.depth ? x : y);
  if ((a.whole && a.ends) || (b.whole && b.ends)) return { touch: true, hits: { kind: 'buried', ...(a.whole && a.ends ? a.ends : b.ends) } };
  const t = best(a.through, b.through), e = best(a.ends, b.ends); if (t && !t.sheet && e && e.depth > 1.02 * t.depth) return { touch, hits: { kind: 'overlap', ...e } };   // its end is what lies deepest
  if (t) return { touch, hits: { kind: t.sheet ? 'pierces' : (a.through && (b.through || b.ends)) || (b.through && (a.through || a.ends)) ? 'through' : 'passes', ...t } };
  if (a.ends && b.ends) return { touch, hits: { kind: 'overlap', ...best(a.ends, b.ends) } }; if (a.ends || b.ends) return { touch, hits: { kind: 'ends', ...(a.ends || b.ends) } };
  // face on face no edge is inside: ask the middles
  if (A.solid && B.solid) for (const [X, Y] of [[A, B], [B, A]]) { const f = X.flat, step = 9 * Math.max(1, Math.floor(f.length / 9 / 8)); for (let i = 0; i < f.length; i += step) {
    const p = [0, 1, 2].map((k) => (f[i + k] + f[i + 3 + k] + f[i + 6 + k]) / 3); if (!inBox(Y, p, tol)) continue; const n = unit(cross(sub([f[i + 3], f[i + 4], f[i + 5]], [f[i], f[i + 1], f[i + 2]]), sub([f[i + 6], f[i + 7], f[i + 8]], [f[i], f[i + 1], f[i + 2]])));
    for (const s of [-1, 1]) { const dir = n.map((v) => v * s), h = X.tree.hits(add(p, dir, 1e-4), dir, 1e4); if (h.length % 2 !== 1) continue; const m = add(p, dir, h[0] / 2); if (!inside(Y, m)) continue; const depth = Math.min(near(X, m), near(Y, m)); if (depth > tol) { const alike = flush(A, B), twin = [0, 1, 2].every((k) => Math.abs(A.lo[k] - B.lo[k]) + Math.abs(A.hi[k] - B.hi[k]) < 0.02); return { touch: true, hits: { kind: alike || twin ? 'same' : 'passes', depth: Math.min(depth, A.dims[2] / 2, B.dims[2] / 2), along: h[0], out: 0, p } }; } } } }
  return { touch, hits: null };
}

/** The room two triangles in one plane share, in square metres: one clipped by the other, seen along n. */
function shared(a, b, n) {
  const k = [0, 1, 2].reduce((m, i) => (Math.abs(n[i]) > Math.abs(n[m]) ? i : m), 0), [u, v] = [(k + 1) % 3, (k + 2) % 3], flat = (t) => t.map((p) => [p[u], p[v]]), turn = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  let A = flat(a), B = flat(b); if (turn(...B) < 0) B = B.reverse(); for (let i = 0; i < 3 && A.length; i++) { const p = B[i], q = B[(i + 1) % 3], out = []; A.forEach((c, j) => { const d = A[(j + 1) % A.length], s = turn(p, q, c), t = turn(p, q, d); if (s >= 0) out.push(c); if (s * t < 0) { const w = s / (s - t); out.push([c[0] + (d[0] - c[0]) * w, c[1] + (d[1] - c[1]) * w]); } }); A = out; }
  if (A.length < 3) return null; let area = 0; for (let i = 1; i + 1 < A.length; i++) area += turn(A[0], A[i], A[i + 1]) / 2; const m = [0, 1].map((j) => A.reduce((x, p) => x + p[j], 0) / A.length), p = [0, 0, 0]; p[u] = m[0]; p[v] = m[1]; p[k] = a[0][k] - ((p[u] - a[0][u]) * n[u] + (p[v] - a[0][v]) * n[v]) / n[k];
  return { area: Math.abs(area / n[k]), p };
}
function flush(A, B, apart = 0.004, either = false) {
  if (!boxesMeet(A, B, apart)) return null; if (A.flat.length > B.flat.length) [A, B] = [B, A]; const lo = B.lo.map((v) => v - apart), hi = B.hi.map((v) => v + apart), at = (f, i) => [0, 3, 6].map((k) => [f[i + k], f[i + k + 1], f[i + k + 2]]), all = A.tree.meeting(lo, hi); let area = 0, most = 0, where = null;
  for (const i of all) { if (i >= A.flat.length / 9) continue; const t = at(A.flat, 9 * i), n = unit(cross(sub(t[1], t[0]), sub(t[2], t[0]))), l = [0, 1, 2].map((k) => Math.min(t[0][k], t[1][k], t[2][k]) - apart), h = [0, 1, 2].map((k) => Math.max(t[0][k], t[1][k], t[2][k]) + apart);
    for (const j of B.tree.meeting(l, h)) { if (j >= B.flat.length / 9) continue; const s = at(B.flat, 9 * j), m = unit(cross(sub(s[1], s[0]), sub(s[2], s[0]))); if (either ? Math.abs(dot(n, m)) < 0.9986 : dot(n, m) < 0.9999 || s.some((p) => Math.abs(dot(sub(p, t[0]), n)) > apart)) continue; const r = shared(t, s, n); if (!r || (either && Math.abs(dot(sub(r.p, s[0]), m)) > apart)) continue; area += r.area; if (r.area > most) { most = r.area; where = r.p; } } }
  return where ? { area, p: where } : null;
}

const words = new WeakMap();
function sameAs(q) {
  if (words.has(q)) return words.get(q); let a = 2166136261, b = 5381; for (let i = 0; i < q.flat.length; i++) { const v = Math.round((q.flat[i] - q.lo[i % 3]) * 500) | 0; a = Math.imul(a ^ v, 16777619); b = (Math.imul(b, 33) + v) | 0; }
  const w = q.tris + '.' + q.solid + '.' + a + '.' + b; words.set(q, w); return w;
}

module.exports = { crosses, sameAs, flush, partsOf, meet, near, inside, firstHit, boxesMeet, inBox, sub, add, dot, cross, len, unit };
