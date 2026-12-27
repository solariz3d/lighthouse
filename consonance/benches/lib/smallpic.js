'use strict';
/* smallpic.js: the app's own rule for a car's small pictures (T-180 src-tauri/src/world.rs shrink_dds), for a bench that serves cars to the hub: without it the cars nobody has chosen wear
 * their full pictures there and the card's memory reads far too high. shrinkDds(bytes, side): a stored level inside the side is cut out; an uncompressed whole-byte file with none is averaged
 * down; anything else comes back as it is. */
function shrinkDds(b, side) {
  if (b.length < 128 || b.toString('latin1', 0, 4) !== 'DDS ' || !side) return b;
  const at = (o) => b.readUInt32LE(o), flags = at(8), h = at(12), w = at(16), pf = at(80);
  if (!w || !h || (w <= side && h <= side)) return b;
  const claimed = flags & 0x20000 ? Math.max(1, at(28)) : 1; let head = 128, block = 0, texel = 0, bytewise = false;
  if (pf & 4) { const cc = b.toString('latin1', 84, 88);
    if (cc === 'DX10') { if (b.length < 148 || at(132) !== 3 || at(136) & 4 || at(140) !== 1) return b; const f = at(128); head = 148; if (f >= 70 && f <= 72) block = 8; else if ((f >= 73 && f <= 78) || (f >= 97 && f <= 99)) block = 16; else if ((f >= 27 && f <= 29) || f === 87 || f === 88 || (f >= 90 && f <= 93)) { texel = 4; bytewise = true; } else return b; }
    else if (cc === 'DXT1') block = 8; else if (cc === 'DXT3' || cc === 'DXT5') block = 16; else return b;
  } else { const bits = at(88); if (bits !== 32 && bits !== 24) return b; texel = bits / 8; bytewise = [at(92), at(96), at(100), pf & 1 ? at(104) : 0].every((m) => [0, 0xff, 0xff00, 0xff0000, 0xff000000].includes(m)); }
  const size = (x, y) => (block ? Math.ceil(x / 4) * Math.ceil(y / 4) * block : x * y * texel); if (head + size(w, h) > b.length) return b;
  const out = Buffer.from(b.subarray(0, head)), set = (o, v) => out.writeUInt32LE(v, o); let o = head, lw = w, lh = h;
  for (let k = 0; k < claimed && o + size(lw, lh) <= b.length; k++) {
    if (lw <= side && lh <= side) { set(16, lw); set(12, lh); set(28, claimed - k); if (flags & 8 && texel) set(20, lw * texel); if (flags & 0x80000 && block) set(20, size(lw, lh)); return Buffer.concat([out, b.subarray(o)]); }
    o += size(lw, lh); lw = Math.max(1, lw >> 1); lh = Math.max(1, lh >> 1); }
  if (!texel || !bytewise) return b;
  let s = 0; while (Math.max(1, w >> s) > side || Math.max(1, h >> s) > side) s++;
  const f = 1 << s, w2 = Math.max(1, w >> s), h2 = Math.max(1, h >> s), data = Buffer.alloc(w2 * h2 * texel), sum = new Uint32Array(texel);
  for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { sum.fill(0); const y1 = Math.min((y + 1) * f, h), x1 = Math.min((x + 1) * f, w), n = (y1 - y * f) * (x1 - x * f);
    for (let sy = y * f; sy < y1; sy++) for (let q = head + (sy * w + x * f) * texel, sx = x * f; sx < x1; sx++) for (let c = 0; c < texel; c++) sum[c] += b[q++];
    for (let c = 0; c < texel; c++) data[(y * w2 + x) * texel + c] = Math.floor((sum[c] + (n >> 1)) / n); }
  set(16, w2); set(12, h2); if (flags & 0x20000) set(28, 1); if (flags & 8) set(20, w2 * texel); return Buffer.concat([out, data]);
}
module.exports = { shrinkDds };
