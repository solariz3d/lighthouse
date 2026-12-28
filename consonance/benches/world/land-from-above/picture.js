'use strict';
/* picture.js: the land from the air with roads laid on it, drawn by the processor alone: a grid of heights, a sun, a depth for every pixel. No browser,
 * no window, about a second a picture.
 *
 *   grid(f, [x0, x1, z0, z1], step)   heights every step metres from f(x, z) -> { x0, z0, step, nx, nz, h, at(x, z) }
 *   light(g, sun)                     gives it colours: rock where steep, sand where flat, sun and shadow -> g
 *   shoot({ grids, ribbons, labels, eye, at, lens, top, W, H }) -> { W, H, px }
 *       top      [middle x, middle z, half the width in metres]: from straight above, north (+z) up, west (+x) left
 *       eye, at  [x, y, z]: from a point in the air to another, lens in mm on 36 mm film
 *       ribbons  [{ p: [[x, y, z]], w, c, min, lift, bias }]: w metres wide and never under min pixels; bias, how many metres nearer it counts, so it is not lost in the ground
 *       labels   [{ at: [x, y, z], c, text }]: a dot and letters or digits beside it; hidden where the land stands before it
 *   save(file, picture)               a png
 *   read(file) -> { W, H, at(across, down) }   the colour at a place of a png, eight bits a colour, between the pixels too */
const fs = require('fs');
const zlib = require('zlib');

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lattice = (i, j) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
/** smooth noise from 0 to 1, about one hill a unit */
function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = ss(0, 1, x - i), v = ss(0, 1, z - j);
  return mix(mix(lattice(i, j), lattice(i + 1, j), u), mix(lattice(i, j + 1), lattice(i + 1, j + 1), u), v);
}

function grid(f, [x0, x1, z0, z1], step) {
  const nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1, h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = f(x0 + i * step, z0 + j * step);
  const at = (x, z) => {
    const u = clamp((x - x0) / step, 0, nx - 1.001), v = clamp((z - z0) / step, 0, nz - 1.001), i = u | 0, j = v | 0, k = j * nx + i;
    return mix(mix(h[k], h[k + 1], u - i), mix(h[k + nx], h[k + nx + 1], u - i), v - j);
  };
  return { x0, z0, step, nx, nz, h, at };
}

const SAND = [214, 156, 114], ROCK = [186, 104, 72], PALE = [226, 190, 158];
function light(g, sun = [-0.55, 0.75, -0.45]) {
  const { nx, nz, h, step } = g, col = new Uint8Array(nx * nz * 3), l = Math.hypot(...sun), s = sun.map((v) => v / l);
  const far = Math.hypot(s[0], s[2]), dx = s[0] / far, dz = s[2] / far, up = s[1] / far;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, y = h[k], x = g.x0 + i * step, z = g.z0 + j * step;
    const a = h[j * nx + Math.max(0, i - 1)] - h[j * nx + Math.min(nx - 1, i + 1)], b = h[Math.max(0, j - 1) * nx + i] - h[Math.min(nz - 1, j + 1) * nx + i];
    const m = Math.hypot(a, 2 * step, b), ny = 2 * step / m, lit = Math.max(0, (a * s[0] + 2 * step * s[1] + b * s[2]) / m);
    let open = 1;   // how much of the sun gets here past the rock toward it
    if (lit > 0) for (let q = step * 1.5; q < 700; q *= 1.28) {
      const u = i + dx * q / step, v = j + dz * q / step; if (u < 0 || v < 0 || u >= nx - 1 || v >= nz - 1) break;
      const over = h[(v | 0) * nx + (u | 0)] - (y + up * q + 1); if (over > 0) { open = Math.max(0, open - over / 3); if (open <= 0) break; }
    }
    const rock = ss(0.93, 0.74, ny), pale = ss(150, 420, y) * 0.25, dust = 0.94 + 0.12 * noise(x / 33, z / 33);
    const band = 0.86 + 0.14 * Math.sin(y * 0.42 + 3 * noise(x / 90, z / 90)) + 0.1 * (noise(x / 14, y / 5 + z / 40) - 0.5);
    const v = 0.36 + 0.12 * ny + 0.72 * lit * open, tone = mix(dust, band, rock);
    for (let q = 0; q < 3; q++) col[3 * k + q] = clamp(mix(mix(SAND[q], ROCK[q], rock), PALE[q], pale) * tone * v * (q === 2 && !(lit * open) ? 1.12 : 1), 0, 255);
  }
  g.col = col; return g;
}

const FINE = 2;   // drawn this many times finer each way, then taken down
const unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** (x, y, z) -> [pixel across, pixel down, how far off], or null behind the eye */
function view({ eye, at, lens, top }, w, hh) {
  if (top) { const [cx, cz, half] = top, m = 2 * half / w; return (x, y, z) => [w / 2 - (x - cx) / m, hh / 2 - (z - cz) / m, 5000 - y]; }
  const f = unit(at.map((v, i) => v - eye[i])), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), k = lens / 36 * w;
  return (x, y, z) => {
    const a = x - eye[0], b = y - eye[1], c = z - eye[2], t = a * f[0] + b * f[1] + c * f[2]; if (t < 5) return null;
    return [w / 2 + k * (a * r[0] + b * r[1] + c * r[2]) / t, hh / 2 - k * (a * u[0] + b * u[1] + c * u[2]) / t, t];
  };
}

function shoot({ grids, ribbons = [], labels = [], eye, at, lens = 30, top = null, W = 1800, H = 1100 }) {
  const w = W * FINE, hh = H * FINE, Z = new Float32Array(w * hh).fill(1e9), img = new Uint8Array(w * hh * 3), P = view({ eye, at, lens, top }, w, hh);
  for (let j = 0; j < hh; j++) { const t = j / hh, sky = [mix(140, 205, t), mix(170, 205, t), mix(200, 205, t)]; for (let i = 0; i < w; i++) img.set(sky, 3 * (j * w + i)); }
  const tri = (a, b, c, ca, cb, cc) => {
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(hh - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const D = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (x0 > x1 || y0 > y1 || !D) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / D, v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / D;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const d = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]), k = y * w + x; if (d >= Z[k]) continue;
      Z[k] = d; for (let q = 0; q < 3; q++) img[3 * k + q] = ca[q] + u * (cb[q] - ca[q]) + v * (cc[q] - ca[q]);
    }
  };
  for (const g of grids) {
    const { nx, nz, h, col, step } = g, tone = (o) => [col[o], col[o + 1], col[o + 2]]; let prev = null;
    for (let j = 0; j < nz; j++) {
      const row = new Array(nx), z = g.z0 + j * step;
      for (let i = 0; i < nx; i++) { const x = g.x0 + i * step; row[i] = g.skip && g.skip(x, z) ? null : P(x, h[j * nx + i], z); }
      if (prev) for (let i = 1; i < nx; i++) {
        const a = prev[i - 1], b = prev[i], c = row[i - 1], d = row[i]; if (!a || !b || !c || !d) continue;
        const k = (j * nx + i) * 3, cb = tone(k - 3 * nx), cc = tone(k - 3);
        tri(a, b, c, tone(k - 3 * nx - 3), cb, cc); tri(b, d, c, cb, tone(k), cc);
      }
      prev = row;
    }
  }
  for (const { p, w: wide, c, lift = 0.6, bias = 4, min = 0 } of ribbons) for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (!l) continue;
    const e = 0.8 / l, ax = a[0] - dx * e, az = a[2] - dz * e, nx = -dz / l * wide / 2, nz = dx / l * wide / 2;   // each piece reaches back a little, so a bend shows no gap
    let q = [P(ax + nx, a[1] + lift, az + nz), P(ax - nx, a[1] + lift, az - nz), P(b[0] + nx, b[1] + lift, b[2] + nz), P(b[0] - nx, b[1] + lift, b[2] - nz)];
    if (q.some((v) => !v)) continue;
    if (Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) < min * FINE) {   // too thin to see from here: as wide as min on the picture
      const A = P(a[0], a[1] + lift, a[2]), B = P(b[0], b[1] + lift, b[2]); if (!A || !B) continue;
      const ul = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / ul, uy = (B[1] - A[1]) / ul, vx = -uy * min * FINE / 2, vy = ux * min * FINE / 2, ox = ux * 0.7, oy = uy * 0.7;
      q = [[A[0] + vx - ox, A[1] + vy - oy, A[2]], [A[0] - vx - ox, A[1] - vy - oy, A[2]], [B[0] + vx + ox, B[1] + vy + oy, B[2]], [B[0] - vx + ox, B[1] - vy + oy, B[2]]];
    }
    q = q.map((v) => [v[0], v[1], v[2] - bias]); tri(q[0], q[1], q[2], c, c, c); tri(q[1], q[3], q[2], c, c, c);
  }
  const px = new Uint8Array(W * H * 3);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let q = 0; q < 3; q++) {
    let t = 0; for (let b = 0; b < FINE; b++) for (let a = 0; a < FINE; a++) t += img[3 * ((j * FINE + b) * w + i * FINE + a) + q];
    px[3 * (j * W + i) + q] = t / FINE / FINE;
  }
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) px.set(c, 3 * (y * W + x)); };
  for (const { at: [x, y, z], c, text } of labels) {
    const q = P(x, y, z); if (!q || q[0] < 0 || q[1] < 0 || q[0] >= w || q[1] >= hh) continue;
    if (!top && Z[Math.floor(q[1]) * w + Math.floor(q[0])] < q[2] - 40) continue;   // the land, or a line on it, stands well before it
    const X = Math.round(q[0] / FINE), Y = Math.round(q[1] / FINE);
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j <= 27) put(X + i, Y + j, i * i + j * j < 12 ? c : [20, 20, 20]);
    if (text) write(put, X + 9, Y - 5, text);
  }
  return { W, H, px };
}

// letters and digits, three across and five down, a bit a point
const DIGITS = { 0: 0o75557, 1: 0o26227, 2: 0o71747, 3: 0o71717, 4: 0o55711, 5: 0o74717, 6: 0o74757, 7: 0o71122, 8: 0o75757, 9: 0o75717,
  A: 0o25755, B: 0o65656, C: 0o34443, D: 0o65556, E: 0o74647, F: 0o74644, G: 0o34553, H: 0o55755, I: 0o72227, J: 0o11152, K: 0o55655, L: 0o44447, M: 0o57755, N: 0o65555, O: 0o25552, P: 0o65644, Q: 0o25573, R: 0o65655, S: 0o34216, T: 0o72222, U: 0o55557, V: 0o55552, W: 0o55775, X: 0o55255, Y: 0o55222, Z: 0o71247, '-': 0o00700, '.': 0o00002 };
function write(put, x0, y0, text) {
  const on = []; [...String(text).toUpperCase()].forEach((ch, n) => { for (let b = 0; b < 15; b++) if (DIGITS[ch] >> (14 - b) & 1) on.push([x0 + n * 8 + (b % 3) * 2, y0 + Math.floor(b / 3) * 2]); });
  for (const [x, y] of on) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) put(x + i, y + j, [20, 20, 20]);
  for (const [x, y] of on) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) put(x + i, y + j, [255, 255, 255]);
}

function save(file, { W, H, px }) {
  const rows = Buffer.alloc(H * (W * 3 + 1)); for (let j = 0; j < H; j++) Buffer.from(px.buffer, j * W * 3, W * 3).copy(rows, j * (W * 3 + 1) + 1);
  const chunk = (type, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(type, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(rows, { level: 5 })), chunk('IEND', Buffer.alloc(0))]));
}

/** A png somebody else made, as a screenshot is: eight bits a colour, grey or in colour, with or without a see-through part. What is not that says so. */
function read(file) {
  const b = fs.readFileSync(file), bad = (why) => Object.assign(new Error('the picture ' + file + ' ' + why), { refused: true }); if (b.length < 33 || b.readUInt32BE(0) !== 0x89504e47) throw bad('is not a png; save it as one');
  const W = b.readUInt32BE(16), H = b.readUInt32BE(20), n = { 0: 1, 2: 3, 4: 2, 6: 4 }[b[25]]; if (b[24] !== 8 || !n || b[28]) throw bad('is a kind of png that is not read here (a palette, 16 bits, or laced); save it again as a plain one');
  const parts = []; for (let o = 8; o + 8 <= b.length;) { const len = b.readUInt32BE(o); if (b.toString('latin1', o + 4, o + 8) === 'IDAT') parts.push(b.subarray(o + 8, o + 8 + len)); o += 12 + len; }
  let raw; try { raw = zlib.inflateSync(Buffer.concat(parts)); } catch (e) { throw bad('is spoiled: ' + e.message); }
  const row = W * n, px = new Uint8Array(row * H); if (raw.length < H * (row + 1)) throw bad('is cut short');
  for (let j = 0; j < H; j++) { const kind = raw[j * (row + 1)], from = j * (row + 1) + 1, o = j * row; for (let i = 0; i < row; i++) {
    const a = i >= n ? px[o + i - n] : 0, up = j ? px[o + i - row] : 0, c = i >= n && j ? px[o + i - row - n] : 0; let g = 0;
    if (kind === 1) g = a; else if (kind === 2) g = up; else if (kind === 3) g = (a + up) >> 1; else if (kind === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); g = pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
    px[o + i] = raw[from + i] + g;
  } }
  const one = (i, j, q) => px[j * row + i * n + (n > 2 ? q : 0)];
  return { W, H, at: (x, y) => { const u = clamp(x, 0, W - 1.001), v = clamp(y, 0, H - 1.001), i = u | 0, j = v | 0; return [0, 1, 2].map((q) => mix(mix(one(i, j, q), one(i + 1, j, q), u - i), mix(one(i, j + 1, q), one(i + 1, j + 1, q), u - i), v - j)); } };
}

module.exports = { mix, clamp, ss, noise, grid, light, shoot, save, read };
