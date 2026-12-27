'use strict';
/* run.js: WHAT IS IN A WRITTEN WORLD, FROM STRAIGHT ABOVE, WITHOUT THE GAME: every .kn5 of a folder read back, each face that is drawn from the asked distance laid down in its own picture, the highest on top. Nothing is written but the picture. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { refuse } = require('../../lib/tree.js');

const lin = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
function lay(file, decodeDds, { x0, z0, s, n, eye }, depth, rgb) {
  const b = fs.readFileSync(file); let o = 0; const u = () => { const v = b.readUInt32LE(o); o += 4; return v; }, f = () => { const v = b.readFloatLE(o); o += 4; return v; }, str = () => { const l = u(), q = b.toString('utf8', o, o + l); o += l; return q; };
  if (b.toString('latin1', 0, 6) !== 'sc6969') throw refuse(file + ' is not a kn5'); o = 6; if (u() > 5) u(); const tex = new Map(), mats = [], pics = new Map();
  for (let k = u(); k > 0; k--) { u(); const name = str(), l = u(); tex.set(name, b.subarray(o, o + l)); o += l; }
  for (let k = u(); k > 0; k--) { const m = { name: str(), shader: str(), p: {}, t: {} }; const tested = b[o + 1]; o += 6; m.tested = tested; for (let p = u(); p > 0; p--) { const q = str(); m.p[q] = b.readFloatLE(o); o += 40; } for (let p = u(); p > 0; p--) { const q = str(); u(); m.t[q] = str(); } mats.push(m); }
  const pic = (t) => { if (!pics.has(t)) pics.set(t, tex.has(t) ? decodeDds(tex.get(t), 4096) : null); return pics.get(t); }; let faces = 0;
  (function node() {
    const kind = u(); str(); const kids = u(); o += 1;
    if (kind === 1) o += 64; else if (kind === 2) {
      o += 3; const nv = u(), vo = o; o += 44 * nv; const ni = u(), io = o; o += 2 * ni; const m = mats[u()]; u(); const from = f(), to = f(); o += 16; const drawn = b[o++];
      if (drawn && from <= eye && (!to || eye < to)) { const T = pic(m.t.txDiffuse), g = (m.p.ksDiffuse || 0.2) * (m.p.magicMult || 1);
        for (let t = 0; t < ni; t += 3) { const [a, c, d] = [0, 1, 2].map((k) => vo + 44 * b.readUInt16LE(io + 2 * (t + k))).map((q) => [(b.readFloatLE(q) - x0) * s, (b.readFloatLE(q + 8) - z0) * s, b.readFloatLE(q + 4), b.readFloatLE(q + 24), b.readFloatLE(q + 28)]), lo = (k) => Math.max(0, Math.ceil(Math.min(a[k], c[k], d[k]) - 0.5)), hi = (k) => Math.min(n - 1, Math.floor(Math.max(a[k], c[k], d[k]) - 0.5)), D = (c[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (c[1] - a[1]);
          if (!(D < 0)) continue;   // it looks down
          for (let y = lo(1); y <= hi(1); y++) for (let x = lo(0); x <= hi(0); x++) { const px = x + 0.5 - a[0], py = y + 0.5 - a[1], i = (px * (d[1] - a[1]) - (d[0] - a[0]) * py) / D, j = ((c[0] - a[0]) * py - px * (c[1] - a[1])) / D; if (i < 0 || j < 0 || i + j > 1) continue; const h = a[2] + i * (c[2] - a[2]) + j * (d[2] - a[2]), k = y * n + x; if (h <= depth[k]) continue; let col = [0.4, 0.4, 0.4];
            if (T) { const U = a[3] + i * (c[3] - a[3]) + j * (d[3] - a[3]), V = a[4] + i * (c[4] - a[4]) + j * (d[4] - a[4]), q = 4 * (Math.floor((V - Math.floor(V)) * T.height) % T.height * T.width + Math.floor((U - Math.floor(U)) * T.width) % T.width); if (m.tested && T.rgba[q + 3] < 128) continue; col = [0, 1, 2].map((e) => lin[T.rgba[q + e]] * g); }
            depth[k] = h; rgb.set(col, 3 * k); faces++; } } } }
    for (let k = 0; k < kids; k++) node(); })(); return faces;
}
function png(rgb, n) {
  const seen = Array.from(rgb).filter((v) => v > 0).sort((a, b) => a - b), top = seen[Math.floor(seen.length * 0.97)] || 1, raw = Buffer.alloc((3 * n + 1) * n); for (let y = 0; y < n; y++) for (let x = 0; x < 3 * n; x++) { const v = Math.min(1, rgb[3 * n * y + x] / top * 0.8); raw[y * (3 * n + 1) + 1 + x] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); }
  const crc = (q) => { let c = ~0; for (const v of q) { c ^= v; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }, chunk = (t, d) => { const h = Buffer.alloc(8), e = Buffer.alloc(4); h.writeUInt32BE(d.length); h.write(t, 4); e.writeUInt32BE(crc(Buffer.concat([h.subarray(4), d]))); return Buffer.concat([h, d, e]); }, head = Buffer.alloc(13); head.writeUInt32BE(n, 0); head.writeUInt32BE(n, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
async function run({ inputs, out, log }) {
  const at = String(inputs.at).split(',').map(Number), wide = Number(inputs.wide), n = Number(inputs.dots), eye = Number(inputs.eye), only = String(inputs.only || '').split(',').filter(Boolean);
  if (at.length !== 2 || !at.every(Number.isFinite)) throw refuse('at is x,z in metres, got ' + JSON.stringify(inputs.at)); if (!(wide > 0)) throw refuse('wide is metres, more than 0'); if (!(Number.isInteger(n) && n >= 100 && n <= 3000)) throw refuse('dots is a whole number from 100 to 3000'); if (!(eye >= 0)) throw refuse('eye is metres, 0 or more');
  const reader = path.join(path.resolve(inputs.checkout), 'src/lookmatch/dds.js'); if (!fs.existsSync(reader)) throw refuse(inputs.checkout + ' has no src/lookmatch/dds.js'); if (!fs.existsSync(inputs.folder)) throw refuse('there is no folder ' + inputs.folder);
  const files = fs.readdirSync(inputs.folder).filter((q) => /\.kn5$/i.test(q) && (only.length ? only.some((w) => q.startsWith(w)) : q !== 'ground.kn5')); if (!files.length) throw refuse('no .kn5 of those names in ' + inputs.folder);
  const { decodeDds } = require(reader), depth = new Float32Array(n * n).fill(-Infinity), rgb = new Float32Array(3 * n * n); let faces = 0; for (const q of files) faces += lay(path.join(inputs.folder, q), decodeDds, { x0: at[0] - wide / 2, z0: at[1] - wide / 2, s: n / wide, n, eye }, depth, rgb);
  if (!faces) throw refuse('nothing in those files is drawn there from ' + eye + ' m'); fs.writeFileSync(path.join(out, 'above.png'), png(rgb, n)); log(path.join(out, 'above.png') + ': ' + files.length + ' files'); return 0;
}
module.exports = { run, leftIn: () => [] };
