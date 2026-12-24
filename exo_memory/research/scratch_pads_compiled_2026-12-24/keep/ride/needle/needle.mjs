// needle.mjs : the signature part. Takes the finished lap (q) and the land, gives back the lap with the Needle in it, a function that shapes the ground, and the stone arch
export const C = [-1480, -6480], R = (f) => 60 - 14 * Math.min(1, f / 4.4), HW = 6.5;
const lerp = (a, b, t) => a + (b - a) * t, sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, vn = (x, y) => { const i = Math.floor(x), k = Math.floor(y), u = sm(x - i), v = sm(y - k); return lerp(lerp(hs(i, k), hs(i + 1, k), u), lerp(hs(i, k + 1), hs(i + 1, k + 1), u), v); };
export const noise = vn;
export function thread(q, n0) {
  // the old line up to where it has straightened, and from where it runs along the cliff again
  const near = (x, z, lo, hi) => { let d = 1e9, a = 0; for (let i = 0; i < n0; i++) { if (q.s[i] < lo || q.s[i] > hi) continue; const e = Math.hypot(q.p[i][0] - x, q.p[i][1] - z); if (e < d) { d = e; a = i; } } return a; };
  const A = near(-1777, -6589, 8300, 8600), B = near(-1830, -6852, 8900, 9200), pa = q.p[A], pb = q.p[B];
  const pts = [], add = (x, z) => pts.push([x, z]), nx = C[0] + R(0), S = [C[0], C[1] - R(4.712)];
  // straights with rounded corners
  const go = (V) => { let cur = V[0]; for (let i = 1; i < V.length; i++) { const [x, z, r] = V[i]; if (!r) { line(cur, [x, z]); cur = [x, z]; continue; } const nxt = V[i + 1], a = [cur[0] - x, cur[1] - z], b = [nxt[0] - x, nxt[1] - z], la = Math.hypot(...a), lb = Math.hypot(...b), u = a.map((v) => v / la), w = b.map((v) => v / lb), ang = Math.acos(u[0] * w[0] + u[1] * w[1]), t = r / Math.tan(ang / 2), h = r / Math.sin(ang / 2), m = [u[0] + w[0], u[1] + w[1]], lm = Math.hypot(...m), c = [x + m[0] / lm * h, z + m[1] / lm * h], p1 = [x + u[0] * t, z + u[1] * t], p2 = [x + w[0] * t, z + w[1] * t]; if (t > la || t > lb) console.log('tight corner', x, z, t.toFixed(0), la.toFixed(0), lb.toFixed(0)); line(cur, p1); const a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]); let da = Math.atan2(p2[1] - c[1], p2[0] - c[0]) - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; for (let k = 1; k <= 40; k++) add(c[0] + r * Math.cos(a1 + da * k / 40), c[1] + r * Math.sin(a1 + da * k / 40)); cur = p2; } };
  const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / 3)); for (let i = 1; i <= k; i++) add(lerp(a[0], b[0], i / k), lerp(a[1], b[1], i / k)); };
  const da = [q.p[A][0] - q.p[A - 10][0], q.p[A][1] - q.p[A - 10][1]], kz = pa[1] + da[1] / da[0] * (nx - pa[0]);
  go([pa, [nx, kz, 46], [nx, C[1]]]); const iW = pts.length;
  for (let k = 1; k <= 160; k++) { const f = 4.712 * k / 160; add(C[0] + R(f) * Math.cos(f), C[1] + R(f) * Math.sin(f)); }
  const db = [pb[0] - q.p[B + 10][0], pb[1] - q.p[B + 10][1]], back = [pb[0] + db[0] / Math.hypot(...db) * 130, pb[1] + db[1] / Math.hypot(...db) * 130];
  go([S, [-1283, S[1], 44], [-1347, -6650, 62], [-1272, -6792, 52], [...back, 170], pb]);
  // even steps of 2 m, then softened so a car can steer it
  const res = (V, d) => { const o = [V[0]]; let left = d; for (let i = 1; i < V.length; i++) { let a = V[i - 1]; const b = V[i]; let l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (l >= left) { const t = left / l; a = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; o.push(a); l -= left; left = d; } left -= l; } return o; };
  let L = res([pa, ...pts], 2); const pre = [], post = []; for (let i = 14; i > 0; i--) pre.push(q.p[A - i]); for (let i = 1; i <= 14; i++) post.push(q.p[B + i]); let M = [...pre, ...L, ...post];
  for (let t = 0; t < 3; t++) M = M.map((v, i) => { if (i < 4 || i > M.length - 5) return v; let x = 0, z = 0; for (let k = -4; k <= 4; k++) { x += M[i + k][0]; z += M[i + k][1]; } return [x / 9, z / 9]; });
  L = M.slice(14, -14); const m = L.length, s = [0]; for (let i = 1; i < m; i++) s.push(s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const metre = (x, z, from) => { let d = 1e9, a = 0; for (let i = 0; i < m; i++) { if (s[i] < from) continue; const e = Math.hypot(L[i][0] - x, L[i][1] - z); if (e < d - .01 && (d > 40 || s[i] - a < 90)) { d = e; a = s[i]; } } return a; };
  const up = metre(nx, S[1], 100), W = metre(nx, C[1], up), low = metre(nx, S[1], W + 200), KEY = [[0, q.y[A]], [metre(-1600, -6640, 60), 62], [metre(nx - 8, kz + 34, 200), 65], [up, 62.5], [W, 57.5]]; for (const f of [1.57, 3.14, 4.4]) KEY.push([metre(C[0] + R(f) * Math.cos(f), C[1] + R(f) * Math.sin(f), W + 20), lerp(57.5, 30.5, f / 4.712)]);
  KEY.push([low, 27.5], [metre(-1300, -6560, low + 30), 26.5], [metre(-1340, -6650, low + 100), 36], [metre(-1285, -6780, low + 200), 48], [metre(-1500, -6825, low + 300), 60], [s[m - 1], q.y[B]]); KEY.sort((a, b) => a[0] - b[0]);
  let y = s.map((v) => { let i = 1; while (i < KEY.length - 1 && KEY[i][0] < v) i++; const [a, h] = KEY[i - 1], [b, g] = KEY[i]; return lerp(h, g, Math.max(0, Math.min(1, (v - a) / (b - a)))); }); for (let t = 0; t < 3; t++) y = y.map((v, i) => { const r = Math.min(9, i, m - 1 - i); let c = 0; for (let k = -r; k <= r; k++) c += y[i + k]; return c / (2 * r + 1); });
  let bend = L.map((v, i) => { const a = L[Math.max(0, i - 3)], b = L[Math.min(m - 1, i + 3)], x1 = v[0] - a[0], z1 = v[1] - a[1], x2 = b[0] - v[0], z2 = b[1] - v[1], l = Math.hypot(x1, z1) * Math.hypot(x2, z2); return l ? Math.asin(Math.max(-1, Math.min(1, (x1 * z2 - z1 * x2) / l))) / ((Math.hypot(x1, z1) + Math.hypot(x2, z2)) / 2) : 0; });
  const lean = bend.map((b, i) => { const helix = s[i] > W - 20 && s[i] < low - 20; return -Math.sign(b) * Math.min(helix ? .14 : .08, Math.abs(b) * (helix ? 8 : 5)); });
  const cut = (a, mid) => [...a.slice(0, A), ...mid, ...a.slice(B + 1, n0)], w = L.map((_, i) => lerp(q.w[A], 13, Math.min(1, s[i] / 60, (s[m - 1] - s[i]) / 60)));
  const P2 = cut([...q.p], L), S2 = [0]; for (let i = 1; i < P2.length; i++) S2.push(S2[i - 1] + Math.hypot(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1])); S2.push(S2[P2.length - 1] + Math.hypot(P2[0][0] - P2[P2.length - 1][0], P2[0][1] - P2[P2.length - 1][1]));
  const close = (a) => [...a, a[0]], Q = { p: close(P2), y: close(cut([...q.y], y)), s: S2, w: close(cut([...q.w], w)), lean: close(cut([...q.lean], lean)), bend: close(cut([...q.bend], bend)), crest: close(cut([...q.crest], L.map(() => 0))) };
  const idx = (v) => A + s.findIndex((e) => e >= v), info = { A, B: A + m - 1, up: idx(up), W: idx(W), low: idx(low), len: s[m - 1], over: y[idx(up) - A] - y[idx(low) - A], arch: [idx(up - 21), idx(up + 21)], z: S[1], x: nx };
  let g = 0; for (let i = 5; i < m - 5; i++) g = Math.max(g, Math.abs(y[i + 5] - y[i - 5]) / (s[i + 5] - s[i - 5])); console.log('the Needle', info.len.toFixed(0), 'm, from', S2[A].toFixed(0), 'to', S2[info.B].toFixed(0), '· over itself by', info.over.toFixed(1), 'm · steepest', (g * 100).toFixed(1), '% · tightest', (1 / Math.max(...bend.map(Math.abs))).toFixed(0), 'm · heights', Math.min(...y).toFixed(0), 'to', Math.max(...y).toFixed(0));
  return { Q, info };
}
// the ground: a nose of the shelf, the tower with its ledge, then the slot cut into the hill
export function shape(G, Q, info) {
  const { p, y } = Q, wall = (d, k) => Math.max(0, d) * k, seg = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; }, upper = seg(info.A, info.arch[0]), ledge = seg(info.W, info.low - 28), lower = seg(info.low - 34, info.B);
  const near = (list, x, z) => { let d = 1e9, a = 0; for (const i of list) { const e = (p[i][0] - x) ** 2 + (p[i][1] - z) ** 2; if (e < d) { d = e; a = i; } } return [Math.sqrt(d), a]; };
  for (let b = 0; b < G.h; b++) for (let a = 0; a < G.w; a++) {
    const x = G.x0 + a * G.d, z = G.z0 + b * G.d; if (x < -1800 || x > -1150 || z < -6960 || z > -6330) continue; const o = b * G.w + a; let H = G.H[o];
    const h0 = H, rag = (vn(x / 13, z / 13) - .5) * 9 + (vn(x / 5, z / 5) - .5) * 4, dx = x - C[0], dz = z - C[1], rho = Math.hypot(dx, dz); let f = Math.atan2(dz, dx); if (f < 0) f += 2 * Math.PI;
    const turn = (k, a) => { const c = f / 6.2832 * k, i = Math.floor(c), t = c - i, g = (j) => hs(((j % k) + k) % k, a); return Math.min(1, Math.abs(t - .5) * 2.6) * (.45 + .55 * g(i)); }, flute = 1 - turn(17, 3) * .75 - turn(41, 8) * .25, [du, iu] = near(upper, x, z), [dg, ig] = near(ledge, x, z), [dl, il] = near(lower, x, z);
    // the shelf's nose under the way out to the arch
    if (z < -6525 && du < 90) { const want = y[iu] - .4 - wall(du - 15 + rag * .5, 2.6); H = Math.max(H, want); }
    if (du < 60) H = Math.min(H, y[iu] - .4 + wall(du - 20 + rag * .5, .95));
    // the ledge round the tower: flat for the road, then straight down
    const e = sm((f - 4.72) / .8), yl = f > 4.72 ? (dl < 24 ? y[ig] : y[info.W]) : y[ig], rr = f > 4.72 ? lerp(R(4.72), R(0), e) : R(f);
    if (rho < 170) { const out = f > 4.72 ? rho - rr - 12.5 : dg - 12.5, o1 = out - 1 + flute * 7 + rag * .25, foot = (yl - 12 - h0) / 4.2; H = Math.max(H, yl - .4 - (rho < rr ? 0 : wall(Math.max(Math.min(out, o1), out - 4), 4.2)), h0 + Math.max(0, Math.min(14, 13 - (out - foot) * .55 + rag * .5)) * (out > 0 ? 1 : 0)); }
    // the tower: walls that stand, with a ledge between them, each step thinner
    const rin = rr - HW - 4.5; if (rho < rin + 2) { const r = rho + flute * 5.5 + rag * .22, b = yl - .4, T = [[rin, b], [rin - 3, b + 30], [31, 90], [28.5, 122], [23.5, 126], [21, 153], [15.5, 157], [13.5, 176], [9, 179], [0, 181]]; let h = b; for (let i = 1; i < T.length; i++) { const [r0, a0] = T[i - 1], [r1, a1] = T[i]; if (r <= r0 && r1 < r0) h = lerp(a0, a1, Math.min(1, (r0 - r) / (r0 - r1))); } H = Math.max(H, h); }
    // the way out: through under the arch, and the slot up through the hill
    const y1 = y[il]; if (dl < 70) { H = Math.min(H, y1 - .4 + wall(dl - 10.5 + Math.max(-1.5, rag * .5), 4.4)); H = Math.max(H, y1 - .4 - wall(dl - 12 + rag * .3, 1.5)); }
    G.H[o] = H;
  }
}
export function settle(G, q, n, br, tar) {
  const reach = 13, own = new Int32Array(G.w * G.h).fill(-1), dist = new Float32Array(G.w * G.h).fill(1e9), k0 = Math.ceil(reach / G.d);
  for (let i = 0; i < n; i++) { const [x, z] = q.p[i]; if (br(i) || x < G.x0 || z < G.z0 || x > G.x0 + G.w * G.d || z > G.z0 + G.h * G.d) continue; const A = Math.round((x - G.x0) / G.d), B = Math.round((z - G.z0) / G.d); for (let k = -k0; k <= k0; k++) for (let m = -k0; m <= k0; m++) { const a = A + m, b = B + k; if (a < 0 || b < 0 || a >= G.w || b >= G.h) continue; const o = b * G.w + a, d = Math.hypot(G.x0 + a * G.d - x, G.z0 + b * G.d - z); if (d < dist[o]) { dist[o] = d; own[o] = i; } } }
  for (let o = 0; o < G.H.length; o++) { const i = own[o]; if (i < 0) continue; const x = G.x0 + (o % G.w) * G.d, z = G.z0 + Math.floor(o / G.w) * G.d, a = q.p[(i - 1 + n) % n], b = q.p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = (x - q.p[i][0]) * -(b[1] - a[1]) / l + (z - q.p[i][1]) * (b[0] - a[0]) / l, hw = q.w[i] / 2; if (dist[o] < hw + 4.6) G.H[o] = Math.min(G.H[o], tar(i, Math.max(-hw - 3.4, Math.min(hw + 3.4, v))) - .3); if (dist[o] < hw + 3.4) G.H[o] = Math.max(G.H[o], tar(i, Math.max(-hw - 2, Math.min(hw + 2, v))) - .9); }
}
// the arch: a natural bridge of the same stone, as a mesh of its own: [x, y, z, normal, light, 90]
export function arch(Q, info) {
  const V = [], I = [], zc = info.z, y0 = Q.y[info.low], top = (z) => { let b = 1e9, h = 0; for (let i = info.arch[0] - 14; i <= info.arch[1] + 14; i++) { const e = Math.abs(Q.p[i][1] - z); if (e < b) { b = e; h = Q.y[i]; } } return h - .32; }, under = (z) => { const t = (z - zc) / 15.5; return Math.abs(t) >= 1 ? y0 - 4 : y0 + 20.5 * Math.pow(1 - t * t, .42) + (vn(z / 4, 7) - .5) * 1.6; }, N = 34, K = 12, zs = (i) => zc - 34 + 68 * i / N;
  const face = (P, w, h, flip) => { const o = V.length / 8, at = (a, b) => P[Math.max(0, Math.min(h, b)) * (w + 1) + Math.max(0, Math.min(w, a))]; for (let b = 0; b <= h; b++) for (let a = 0; a <= w; a++) { const q = at(a, b), u = at(a + 1, b).map((v, k) => v - at(a - 1, b)[k]), t = at(a, b + 1).map((v, k) => v - at(a, b - 1)[k]); let m = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; const l = (Math.hypot(...m) || 1) * (flip ? -1 : 1); m = m.map((v) => v / l); V.push(...q, ...m, m[1] < -.2 ? 0 : 1, 90); } for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const e = o + b * (w + 1) + a; I.push(e, e + 1, e + w + 1, e + 1, e + w + 2, e + w + 1); } };
  const half = (z, t) => 12.5 + 3.5 * ((z - zc) / 34) ** 2 + 2.4 * (vn(z / 7, t * 5) - .5) * 2 + 1.6 * Math.sin(t * Math.PI) * -1;
  for (const g of [1, -1]) { const P = []; for (let b = 0; b <= K; b++) for (let i = 0; i <= N; i++) { const z = zs(i), t = b / K, lo = under(z), hi = top(z); P.push([info.x + g * (half(z, t * 2 + g * 9)) , lerp(lo, hi, t), z]); } face(P, N, K, g < 0); }
  for (const [fn, fl, tt] of [[under, false, 0], [top, true, 2]]) { const P = []; for (let b = 0; b <= 8; b++) for (let i = 0; i <= N; i++) { const z = zs(i), u = b / 4 - 1, g = u < 0 ? -1 : 1; P.push([info.x + u * half(z, tt + g * 9), fn(z), z]); } face(P, N, 8, fl); }
  return { V: V.map((v) => +v.toFixed(3)), I };
}
