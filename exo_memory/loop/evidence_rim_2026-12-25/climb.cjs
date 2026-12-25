'use strict';
/* climb.cjs: A WAY BETWEEN TWO HEIGHTS OVER BROKEN GROUND, with as many hairpins as it takes. The bench's `route` keeps to the order of a drawn line, so it cannot add a leg; this
 * looks at place, height and heading together and finds the cheapest way: metres of road, rock moved (centre and 12 m to each side), metres off the pen, and every turn.
 *   climb({ at, box:[x0,x1,z0,z1], from:[x,z,y,way?], to:[x,z,y,way?], pen, keep, grade, rock, cell, no:(x,z)=>bool, cut, fill }) -> [[x,z,y]...] | null    way: the heading, [dx, dz] */
const DIRS = [[1,0],[2,1],[1,1],[1,2],[0,1],[-1,2],[-1,1],[-2,1],[-1,0],[-2,-1],[-1,-1],[-1,-2],[0,-1],[1,-2],[1,-1],[2,-1]], Q = 0.8;
const price = (up) => (up > 0 ? 1.25 * up + up * up / 30 : -up + up * up / 40);
function climb({ at, box, from, to, pen, keep = 150, grade = 0.08, rock = 0.25, cell = 20, no = () => false, cut = 40, fill = 32, most = 3e7, heat = null, lean = 1.25 }) {
  const [x0, x1, z0, z1] = box, W = Math.round((x1 - x0) / cell) + 1, H = Math.round((z1 - z0) / cell) + 1, B = Math.round((cut + fill) / Q) + 1, n = W * H;
  const g = new Float32Array(n), base = new Int32Array(n), off = new Float32Array(n), shut = new Uint8Array(n), side = new Float32Array(n * 16);
  const X = (i) => x0 + (i % W) * cell, Z = (i) => z0 + Math.floor(i / W) * cell;
  for (let i = 0; i < n; i++) { const x = X(i), z = Z(i); g[i] = at(x, z); base[i] = Math.round((g[i] - cut) / Q); shut[i] = no(x, z) ? 1 : 0;
    let d = 1e9; for (let k = 1; k < pen.length; k++) { const [ax, az] = pen[k - 1], bx = pen[k][0] - ax, bz = pen[k][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))); d = Math.min(d, Math.hypot(x - ax - bx * t, z - az - bz * t)); } off[i] = Math.min(6, (d / keep) ** 2); }
  const steps = DIRS.map(([a, b]) => { const l = Math.hypot(a, b) * cell; return { a, b, l, m: Math.floor(grade * l / Q + 1e-6), nx: -b * cell / l, nz: a * cell / l }; });
  const N = n * B * 16, best = new Float32Array(N).fill(1e12), back = new Int32Array(N).fill(-1), cellAt = (p) => Math.round((p[1] - z0) / cell) * W + Math.round((p[0] - x0) / cell);
  const s = cellAt(from), e = cellAt(to), ls = Math.round(from[2] / Q) - base[s], le = Math.round(to[2] / Q) - base[e]; if (ls < 0 || ls >= B || le < 0 || le >= B) throw new Error('an end is too far off the ground: ' + g[s] + ' ' + g[e]);
  const facing = (way, d) => { if (!way) return true; const { a, b } = steps[d]; return (a * way[0] + b * way[1]) / Math.hypot(a, b) / Math.hypot(...way) > 0.8; };
  let cap = 1 << 20, hk = new Float32Array(cap), hv = new Int32Array(cap), size = 0;
  const push = (k, v) => { if (size === cap) { cap *= 2; const a = new Float32Array(cap), b = new Int32Array(cap); a.set(hk); b.set(hv); hk = a; hv = b; } let i = size++; while (i) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  const pop = () => { const v = hv[0], k = hk[--size], w = hv[size]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= size) break; if (c + 1 < size && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = w; return v; };
  const ex = X(e), ez = Z(e), ahead = (i, l) => Math.max(Math.hypot(X(i) - ex, Z(i) - ez), Math.abs((l + base[i]) * Q - to[2]) / grade * 0.95) * lean;
  const done = new Uint8Array(N); let seen = 0, end = -1;
  for (let d = 0; d < 16; d++) if (facing(from[3], d)) { const k = (s * B + ls) * 16 + d; best[k] = 0; push(ahead(s, ls), k); }
  while (size) { const k = pop(); if (done[k]) continue; done[k] = 1; if (++seen > most) break; const d = k & 15, r = k >> 4, i = Math.floor(r / B), l = r - i * B;
    if (i === e && l === le && facing(to[3], d)) { end = k; break; }
    const ix = i % W, iz = Math.floor(i / W), abs = l + base[i];
    for (let t = -2; t <= 2; t++) { const q = (d + t) & 15, st = steps[q], jx = ix + st.a, jz = iz + st.b; if (jx < 0 || jz < 0 || jx >= W || jz >= H) continue; const j = jz * W + jx; if (shut[j]) continue;
      const h8 = q & 7, S = (j * 8 + h8) * 2; if (!side[S]) { const x = X(j), z = Z(j), o = steps[h8]; side[S] = at(x + 12 * o.nx, z + 12 * o.nz) || 1e-3; side[S + 1] = at(x - 12 * o.nx, z - 12 * o.nz); } const ya = side[S], yb = side[S + 1], turn = t === 0 ? 0 : Math.abs(t) === 1 ? 4 : 30;
      for (let u = -st.m; u <= st.m; u++) { const m = abs + u - base[j]; if (m < 0 || m >= B) continue; const kk = (j * B + m) * 16 + q; if (done[kk]) continue; const y = (abs + u) * Q;
        const c = best[k] + turn + st.l * (1 + rock * (2 * price(y - g[j]) + price(y - ya) + price(y - yb)) / 4 + off[j] + (heat ? heat[j] : 0)); if (c < best[kk]) { best[kk] = c; back[kk] = k; push(c + ahead(j, m), kk); } } } }
  if (end < 0) return null; const out = []; for (let k = end; k >= 0; k = back[k]) { const r = k >> 4, i = Math.floor(r / B); out.push([X(i), Z(i), (r - i * B + base[i]) * Q]); } out.reverse(); out.cost = best[end]; out.seen = seen; return out;
}
/** Pairs of places on a way that cannot both be built: close in plan, far apart along it, at heights the rock between cannot hold. */
function clashes(p) { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const out = []; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (s[j] - s[i] > 150 && Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) < 24 + Math.abs(p[i][2] - p[j][2]) / 2.4) out.push([i, j]); return out; }
/** climb again and again, the ground where the way met itself dearer each time, until it does not */
function clear(o, rounds = 40) { const t0 = Date.now(), room = (o.secs || 50) * 1000; let last = 0; const cell = o.cell || 20, [x0, x1, z0, z1] = o.box, W = Math.round((x1 - x0) / cell) + 1, H = Math.round((z1 - z0) / cell) + 1, heat = new Float32Array(W * H); let best = null;
  for (let r = 0; r < rounds && Date.now() - t0 + last < room; r++) { const t1 = Date.now(), p = climb({ ...o, heat }); last = Date.now() - t1; if (!p) return best; const c = clashes(p); p.clash = c.length; p.round = r; if (!best || p.clash < best.clash) best = p; if (!c.length) return p;
    const hot = new Set(); for (const [i, j] of c) for (const k of [i, j]) { const a = Math.round((p[k][0] - x0) / cell), b = Math.round((p[k][1] - z0) / cell); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (a + u >= 0 && a + u < W && b + v >= 0 && b + v < H) hot.add((b + v) * W + a + u); } for (const k of hot) heat[k] = heat[k] * 1.3 + 2 * (0.6 + Math.random() * 0.8); }
  return best; }
module.exports = { climb, clear, clashes };
