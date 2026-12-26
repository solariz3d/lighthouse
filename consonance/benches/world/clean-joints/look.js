'use strict';
/* look.js: a close picture of one place where two parts meet, drawn by the processor alone: the first part orange, the second blue, all else grey, the ground brown,
 * a red ring round the spot. And the eye it is taken from.
 *   eyeFor({ p, size, parts, ground }) -> [x, y, z], or null where no side has a free sight of p. Of the free ones, that which shows most of the two
 *   shoot({ eye, at, one, two, parts, ground, W, H }) -> { W, H, px } */
const { add, sub, dot, cross, len, unit, firstHit } = require('./parts.js');

function eyeFor({ p, size, parts, ground, one = null, two = null }) {
  const d = Math.max(2.5, size * 2.2), close = parts.filter((q) => [0, 1, 2].every((k) => q.lo[k] <= p[k] + d && q.hi[k] >= p[k] - d)); const free = [];
  for (const up of [12, 35, -20, 65, -50]) for (let i = 0; i < 12; i++) {
    const a = (i * 30 + 20) * Math.PI / 180, e = up * Math.PI / 180, dir = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)], from = add(p, dir, d); if (ground && [0.3, 0.6, 1].some((t) => { const q = add(p, dir, d * t); return ground(q[0], q[2]) > q[1]; })) continue;
    const back = dir.map((v) => -v); if (close.every((q) => firstHit(q, from, back, d) > 0.9 * d)) free.push(from);
  }
  // of those, the one that shows most of both parts round the spot
  let best = free[0] || null, most = -1; for (const from of free.slice(0, 16)) {
    const f = unit(sub(p, from)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), n = [0, 0]; for (let i = 0; i < 24; i++) { const a = i * 2.4, w = 0.3 * Math.sqrt((i + 1) / 24), dir = unit([0, 1, 2].map((k) => f[k] + w * (r[k] * Math.cos(a) + u[k] * Math.sin(a)))); let hit = 3 * d, who = null; for (const q of close) { const h = firstHit(q, from, dir, hit); if (h < hit) { hit = h; who = q; } } if (who && who === one) n[0]++; if (who && who === two) n[1]++; }
    const s = (two ? Math.min(...n) * 4 : 0) + n[0] + n[1]; if (s > most) { most = s; best = from; }
  }
  return best;
}

function shoot({ eye, at, one, two, parts, ground, W = 640, H = 420 }) {
  const px = new Uint8Array(W * H * 3), z = new Float64Array(W * H).fill(Infinity), f = unit(sub(at, eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), k = W * 0.9, far = len(sub(at, eye)) * 12, sun = unit([0.4, 0.75, 0.3]);
  for (let i = 0; i < W * H; i++) px.set([196, 208, 220], 3 * i);
  const tri = (t, c) => {
    const n = unit(cross(sub(t[1], t[0]), sub(t[2], t[0]))), shade = 0.5 + 0.35 * Math.abs(dot(n, sun)) + 0.15 * Math.abs(dot(n, f)); let poly = t.map((p) => { const d = sub(p, eye); return [dot(d, r), dot(d, u), dot(d, f)]; });
    const cut = []; poly.forEach((a, i) => { const b = poly[(i + 1) % 3], A = a[2] > 0.1, B = b[2] > 0.1; if (A) cut.push(a); if (A !== B) { const s = (0.1 - a[2]) / (b[2] - a[2]); cut.push(a.map((v, j) => v + (b[j] - v) * s)); } }); if (cut.length < 3) return;
    poly = cut.map(([x, y, d]) => [W / 2 + k * x / d, H / 2 - k * y / d, 1 / d]);
    for (let q = 1; q + 1 < poly.length; q++) { const [a, b, e] = [poly[0], poly[q], poly[q + 1]], D = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]); if (Math.abs(D) < 1e-9) continue;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], e[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], e[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], e[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], e[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5 - a[0], Y = y + 0.5 - a[1], v = (X * (e[1] - a[1]) - Y * (e[0] - a[0])) / D, w = (Y * (b[0] - a[0]) - X * (b[1] - a[1])) / D; if (v < 0 || w < 0 || v + w > 1) continue;
        const d = 1 / (a[2] + v * (b[2] - a[2]) + w * (e[2] - a[2])), i = y * W + x; if (d < z[i]) { z[i] = d; for (let j = 0; j < 3; j++) px[3 * i + j] = Math.min(255, c[j] * shade); } } }
  };
  const draw = (q, c) => { if ([0, 1, 2].some((j) => q.lo[j] > eye[j] + far || q.hi[j] < eye[j] - far)) return; for (let i = 0; i < q.flat.length; i += 9) tri([0, 3, 6].map((j) => [q.flat[i + j], q.flat[i + j + 1], q.flat[i + j + 2]]), c); };
  for (const q of parts) draw(q, q === one ? [245, 140, 40] : q === two ? [60, 130, 235] : [185, 182, 176]);
  if (ground) { const n = 60, R = far / 2, h = (i, j) => { const x = at[0] + (i / n - 0.5) * R, y = at[2] + (j / n - 0.5) * R; return [x, ground(x, y), y]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = h(i, j), b = h(i + 1, j), c = h(i + 1, j + 1), e = h(i, j + 1); tri([a, b, c], [165, 110, 75]); tri([a, c, e], [165, 110, 75]); } }
  for (let a = 0; a < 720; a++) for (const R of [26, 27, 28]) { const x = Math.round(W / 2 + R * Math.cos(a * Math.PI / 360)), y = Math.round(H / 2 + R * Math.sin(a * Math.PI / 360)); px.set([225, 20, 20], 3 * (y * W + x)); }
  return { W, H, px };
}
module.exports = { eyeFor, shoot };
