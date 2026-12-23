'use strict';
/* standin.js: a car nobody owns, made of sums: a low racer with a nose, four wheels under pods, a glass canopy, lamps, two fins. A shot of a car cannot be judged
 * on a grey box: a box has no nose, no wheel and no shine. No car file is read for it.
 *
 *   carKn5(root, { length, width, height, paint }) -> Buffer   through the checkout's own kn5 writer; metres; paint [r, g, b] 0-255. The nose points along +z
 *   CARS                                          the lengths and paints the ring wears, in turn: the first is the chosen car's at the opening
 *   inject(root)                                  a script for the page that hands these out where it asks for the bench's box */
const path = require('path');
const zlib = require('zlib');

const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
const chunk = (t, d) => { const n = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([n, td, c]); };
function png([r, g, b], S = 4) {
  const raw = Buffer.alloc(S * (S * 3 + 1)); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = y * (S * 3 + 1) + 1 + 3 * x; raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(S, 0); ih.writeUInt32BE(S, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// ---- shapes: each a list of [x, y, z] rows, closed round; faces looked at from outside wind counter-clockwise ----
class Shape {
  constructor() { this.P = []; this.I = []; }
  // rows of points round a middle line, one row a station along z (the first at the tail), sewn together; ends closed on their middles
  loft(rows) {
    const v0 = this.P.length / 3, n = rows[0].length; for (const r of rows) for (const p of r) this.P.push(...p);
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const a = v0 + j * n + i, b = v0 + j * n + (i + 1) % n, c = a + n, d = b + n; this.I.push(a, b, c, b, d, c); }
    for (const [j, turn] of [[0, 1], [rows.length - 1, 0]]) { const r = rows[j], m = this.P.length / 3; this.P.push(...[0, 1, 2].map((k) => r.reduce((s, p) => s + p[k], 0) / n));
      const e = this.P.length / 3; for (const p of r) this.P.push(...p); for (let i = 0; i < n; i++) { const a = e + i, b = e + (i + 1) % n; this.I.push(...(turn ? [m, b, a] : [m, a, b])); } }
    return this;
  }
  // a wheel or a disc: a cylinder along x with rounded shoulders
  wheel(x, y, z, r, w, n = 40) { const prof = [[-w / 2, r * 0.86], [-w / 2 + 0.03, r * 0.97], [-w / 4, r], [w / 4, r], [w / 2 - 0.03, r * 0.97], [w / 2, r * 0.86]];
    return this.loft(prof.map(([dx, q]) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [x + dx, y + q * Math.cos(a), z + q * Math.sin(a)]; }))); }
  box(x, y, z, a, b, c, yaw = 0) { const s = Math.sin(yaw), k = Math.cos(yaw), at = (i, j, l) => { const X = i * a / 2, Z = l * c / 2; return [x + X * k + Z * s, y + j * b / 2, z - X * s + Z * k]; };
    for (const f of [[[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]]) {
      const v = this.P.length / 3; for (const q of f) this.P.push(...at(...q)); this.I.push(v, v + 1, v + 2, v, v + 2, v + 3); }
    return this; }
  mesh(name, material) { const P = this.P, N = new Float64Array(P.length), I = this.I;
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [3 * I[t], 3 * I[t + 1], 3 * I[t + 2]], u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), v = [0, 1, 2].map((k) => P[c + k] - P[a + k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const q of [a, b, c]) for (let k = 0; k < 3; k++) N[q + k] += n[k]; }
    for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; for (let k = 0; k < 3; k++) N[i + k] /= l; if (!N[i] && !N[i + 1] && !N[i + 2]) N[i + 1] = 1; }
    const UV = new Float32Array(P.length / 3 * 2); for (let i = 0; i < P.length / 3; i++) { UV[2 * i] = P[3 * i] * 0.5; UV[2 * i + 1] = P[3 * i + 2] * 0.5 + P[3 * i + 1]; }
    return { type: 'mesh', name, material, positions: new Float32Array(P), normals: new Float32Array(N), uvs: UV, indices: new Uint16Array(I), castShadows: true, visible: true, transparent: false, renderable: true }; }
}
const mix = (a, b, t) => a + (b - a) * t, hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
// a body's rows: at(t) for t 0 (tail) to 1 (nose) gives [half its width, its underside, its top, its middle x]; its section is a rounded box
const rows = (z0, z1, n, at, round = 32, pow = 2.8) => Array.from({ length: n + 1 }, (_, j) => { const t = j / n, [w, lo, hi, x] = at(t), z = mix(z0, z1, t);
  return Array.from({ length: round }, (_, i) => { const a = i / round * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** pow + Math.abs(s) ** pow) ** (-1 / pow); return [x + w * k * c, (lo + hi) / 2 + (hi - lo) / 2 * k * s, z]; }); });

function carKn5(root, { length: L = 5.6, width: W = 2.3, height: H = 1.18, paint = [28, 62, 104] } = {}) {
  const { writeKn5 } = require(path.join(root, 'src/export/kn5write.js')), h = L / 2, track = W / 2 - 0.2, axle = 0.31 * L, R = 0.36;
  const mats = [['paint', paint, 'ksPerPixelMultiMap'], ['second', [224, 219, 206], 'ksPerPixelMultiMap'], ['glass', [10, 13, 17], 'ksPerPixelMultiMap'], ['tyre', [22, 22, 23], 'ksTyres'], ['rim', [178, 182, 186], 'ksPerPixelMultiMap'], ['dark', [30, 31, 34], 'ksPerPixel'], ['lamp', [250, 248, 236], 'ksPerPixel'], ['tail', [214, 32, 20], 'ksPerPixel']];
  const M = Object.fromEntries(mats.map(([n], i) => [n, i])), out = [], add = (s, name, m) => out.push(s.mesh(name, M[m]));
  // the hull: low and thin at the nose, widest behind the driver, drawn in to the tail
  add(new Shape().loft(rows(-h, h, 44, (t) => [mix(0.42, 0.24, t) + 0.34 * hump(t, 0.02, 0.86), 0.16 + 0.08 * (1 - hump(t, -0.2, 1.1)), mix(0.62, 0.40, t) + 0.30 * hump(t, 0.05, 0.75), 0])), 'hull', 'paint');
  // a pale band down the middle
  add(new Shape().loft(rows(-h * 0.97, h * 0.985, 44, (t) => { const u = mix(0.015, 0.9925, t); return [0.13, 0.4, mix(0.62, 0.40, u) + 0.30 * hump(u, 0.05, 0.75) + 0.006, 0]; }, 16, 6)), 'band', 'second');
  // the canopy
  add(new Shape().loft(rows(-0.16 * L, 0.13 * L, 22, (t) => { const s = Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); return [0.36 * s + 0.01, 0.6, 0.62 + (H - 0.64) * s ** 0.8 + 0.01, 0]; }, 28, 2.2)), 'canopy', 'glass');
  // four pods, the wheels in them, the arms that carry them
  const pods = new Shape(), rims = new Shape(), tyres = new Shape(), arms = new Shape(), spokes = new Shape();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * track, z = sz * axle, lp = 0.62;
    pods.loft(rows(z - lp * 1.25, z + lp * (sz > 0 ? 1.35 : 1.15), 26, (t) => { const s = Math.max(0, 1 - Math.abs(2 * t - 1) ** 2.4) ** 0.6; return [0.19 * s + 0.004, mix(0.66, 0.52, s), 0.60 + 0.24 * s, x]; }, 22, 2.6));
    tyres.wheel(x, R, z, R, 0.30); rims.wheel(x + sx * 0.012, R, z, R * 0.66, 0.31); arms.box(sx * (track / 2 + 0.05), 0.40, z, track - 0.1, 0.06, 0.18);
    for (let k = 0; k < 7; k++) { const a = k / 7 * 2 * Math.PI, n = 10; spokes.loft(Array.from({ length: 2 }, (_, j) => Array.from({ length: n }, (_, i) => { const b = i / n * 2 * Math.PI, p = 0.032 * Math.cos(b), q = sx * 0.012 * Math.sin(b), r = j ? R * 0.62 : 0.05;
      return [x + sx * (0.172 + q), R + r * Math.cos(a) - p * Math.sin(a), z + r * Math.sin(a) + p * Math.cos(a)]; }))); } }
  add(pods, 'pods', 'paint'); add(tyres, 'tyres', 'tyre'); add(rims, 'rims', 'dark'); add(spokes, 'spokes', 'rim'); add(arms, 'arms', 'dark');
  // the lamps at the front of the front pods, the tail's lamps and its jet
  const lamps = new Shape(), tails = new Shape(), jet = new Shape();
  for (const sx of [-1, 1]) { lamps.loft(rows(axle + 0.62, axle + 0.80, 6, (t) => [0.10 * (1 - t * 0.5), 0.62, 0.70 - 0.03 * t, sx * track], 16, 2)); tails.box(sx * track, 0.63, -axle - 0.72, 0.22, 0.05, 0.05); }
  jet.loft(rows(-h - 0.03, -h + 0.25, 4, (t) => [0.20 + 0.02 * t, 0.24, 0.56, 0], 24, 2)); tails.loft(rows(-h - 0.036, -h - 0.028, 1, () => [0.13, 0.30, 0.50, 0], 24, 2));
  add(lamps, 'lamps', 'lamp'); add(tails, 'tails', 'tail'); add(jet, 'jet', 'dark');
  // two fins and the plane between them, and a blade under the nose
  const fins = new Shape(), plane = new Shape();
  for (const sx of [-1, 1]) fins.loft(Array.from({ length: 7 }, (_, j) => { const t = j / 6, y = mix(0.62, H * 0.93, t), z0 = mix(-h * 0.98, -h * 1.0, t), z1 = mix(-h * 0.62, -h * 0.84, t); return Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI; return [sx * (0.46 + 0.08 * t) + 0.018 * Math.cos(a), y, mix(z0, z1, 0.5) - (z1 - z0) / 2 * Math.sin(a)]; }); }));
  plane.box(0, H * 0.90, -h * 0.92, 1.1, 0.03, 0.26); plane.box(0, 0.17, h * 0.93, W * 0.74, 0.025, 0.24);
  add(fins, 'fins', 'second'); add(plane, 'planes', 'dark');
  // stretched to the metres asked for: the box round it is L x W x H to the centimetre
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const m of out) for (let i = 0; i < m.positions.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k], m.positions[i]); hi[k] = Math.max(hi[k], m.positions[i]); }
  const want = [W, H, L], s = want.map((x, k) => x / (hi[k] - lo[k])); for (const m of out) for (let i = 0; i < m.positions.length; i++) { const k = i % 3; m.positions[i] = (m.positions[i] - (k === 1 ? lo[1] : (lo[k] + hi[k]) / 2)) * s[k]; }
  return writeKn5({ textures: mats.map(([n, c]) => ({ name: n + '.png', data: png(c) })), materials: mats.map(([n, , shader]) => ({ name: n, shader, alphaBlend: 0, alphaTested: false, depthMode: 0, props: [], samplers: [{ name: 'txDiffuse', slot: 0, texture: n + '.png' }] })),
    root: { type: 'dummy', name: 'car', matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], children: out } });
}

// the shortest and the longest are a little past the cars the hub was made for (5.29 to 5.68 m)
const CARS = [{ length: 5.6, width: 2.3, height: 1.18, paint: [28, 62, 104] }, { length: 5.0, width: 2.1, height: 1.05, paint: [158, 44, 26] }, { length: 6.2, width: 2.5, height: 1.4, paint: [196, 190, 172] }, { length: 5.4, width: 2.3, height: 1.15, paint: [38, 74, 58] }, { length: 5.7, width: 2.36, height: 1.25, paint: [206, 142, 36] }];
const inject = (root) => `(() => { const cars = ${JSON.stringify(CARS.map((c) => carKn5(root, c).toString('base64')))}, real = window.fetch.bind(window); let n = 0;
  window.fetch = (u, ...o) => (u === '/__car.kn5' ? Promise.resolve(new Response(Uint8Array.from(atob(cars[n++ % cars.length]), (c) => c.charCodeAt(0)))) : real(u, ...o)); })();`;
module.exports = { carKn5, CARS, inject };
