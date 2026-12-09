// kn5scene.cjs (L318, pane A, scratch only): turn one AC car + skin into a scene the world page loads.
//   node kn5scene.cjs <car id> <skin id>   ->  out/<car>/<skin>/{scene.json, scene.bin, tex/*.png}
// Reuses the builder's own readers at origin/main ea93c66 (snapshot in ./builder-ea93c66, read only):
//   tools/kn5.cjs readKn5         the node tree and world-space positions; this file's own walk adds normals and UVs, and
//                                 its positions are CHECKED equal to readKn5's, mesh by mesh, or it throws
//   app/preview/kn5look.js readLook   textures (bytes) and materials (shader, props, samplers)
//   app/preview/aclook.js uniformsFor the AC material -> the numbers its shader takes (diffuse, specular, exp, emissive, textures)
//   src/texture/dds.js ddsLevel   32-bit uncompressed DDS read back
// Its own: DXT1/3/5 and 24-bit DDS decoding, and a PNG writer (zlib). Nothing is written outside ./out. Car files stay in AC's folder.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const S = path.join(__dirname, 'builder-ea93c66');
const { readKn5 } = require(path.join(S, 'tools/kn5.cjs'));
const { readLook } = require(path.join(S, 'app/preview/kn5look.js'));
const { uniformsFor } = require(path.join(S, 'app/preview/aclook.js'));
const { ddsLevel } = require(path.join(S, 'src/texture/dds.js'));
const AC = 'C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars/';

// ---- the walk: same order and transforms as readKn5, keeping normal and uv ----
function walk(file) {
  const b = fs.readFileSync(file); let o = 0;
  const i32 = () => { const v = b.readInt32LE(o); o += 4; return v; }, u32 = () => { const v = b.readUInt32LE(o); o += 4; return v; };
  const f32 = () => { const v = b.readFloatLE(o); o += 4; return v; }, u8 = () => b[o++];
  const str = () => { const n = i32(); const s = b.toString('utf8', o, o + n); o += n; return s; };
  o = 6; const version = u32(); if (version > 5) u32();
  for (let n = i32(), k = 0; k < n; k++) { i32(); str(); const size = i32(); o += size; }
  for (let n = i32(), k = 0; k < n; k++) { str(); str(); u8(); u8(); i32(); for (let p = i32(), j = 0; j < p; j++) { str(); o += 40; } for (let p = i32(), j = 0; j < p; j++) { str(); i32(); str(); } }
  const mul = (a, m) => { const r = new Float64Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[i * 4 + k] * m[k * 4 + j]; r[i * 4 + j] = s; } return r; };
  const meshes = [];
  function node(P, pth) {
    const cls = i32(), name = str(), nChild = i32(); u8(); let M = P;
    if (cls === 1) { const m = new Float64Array(16); for (let k = 0; k < 16; k++) m[k] = f32(); M = mul(m, P); }
    else if (cls === 2) {
      const castShadows = u8(), isVisible = u8(), isTransparent = u8();
      const nv = u32(), pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
      for (let v = 0; v < nv; v++) {
        const x = b.readFloatLE(o), y = b.readFloatLE(o + 4), z = b.readFloatLE(o + 8), nx = b.readFloatLE(o + 12), ny = b.readFloatLE(o + 16), nz = b.readFloatLE(o + 20);
        uv[v * 2] = b.readFloatLE(o + 24); uv[v * 2 + 1] = b.readFloatLE(o + 28); o += 44;
        pos[v * 3] = x * M[0] + y * M[4] + z * M[8] + M[12]; pos[v * 3 + 1] = x * M[1] + y * M[5] + z * M[9] + M[13]; pos[v * 3 + 2] = x * M[2] + y * M[6] + z * M[10] + M[14];
        let a = nx * M[0] + ny * M[4] + nz * M[8], c = nx * M[1] + ny * M[5] + nz * M[9], d = nx * M[2] + ny * M[6] + nz * M[10]; const l = Math.hypot(a, c, d) || 1;
        nrm[v * 3] = a / l; nrm[v * 3 + 1] = c / l; nrm[v * 3 + 2] = d / l;
      }
      const ni = u32(), idx = new Uint16Array(ni); for (let k = 0; k < ni; k++) { idx[k] = b.readUInt16LE(o); o += 2; }
      const mat = u32(); u32(); f32(); f32(); o += 16; u8();
      meshes.push({ name, path: pth, mat, pos, nrm, uv, idx, isVisible, isTransparent, castShadows });
    } else throw new Error(`node class ${cls}`);
    for (let c = 0; c < nChild; c++) node(M, pth + '/' + name);
  }
  node(new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), '');
  if (o !== b.length) throw new Error(`${b.length - o} bytes left`);
  return meshes;
}

// ---- textures ----
function dxtDecode(b, off, w, h, kind) {   // DXT1 / DXT3 / DXT5, level 0 -> RGBA8
  const out = new Uint8Array(w * h * 4), bs = kind === 'DXT1' ? 8 : 16;
  const c565 = (c) => [((c >> 11) & 31) * 255 / 31, ((c >> 5) & 63) * 255 / 63, (c & 31) * 255 / 31];
  for (let by = 0; by < Math.ceil(h / 4); by++) for (let bx = 0; bx < Math.ceil(w / 4); bx++) {
    const p = off + (by * Math.ceil(w / 4) + bx) * bs, cp = kind === 'DXT1' ? p : p + 8;
    const c0 = b.readUInt16LE(cp), c1 = b.readUInt16LE(cp + 2), bits = b.readUInt32LE(cp + 4), A = c565(c0), B = c565(c1);
    const pal = [A, B, null, null];
    if (c0 > c1 || kind !== 'DXT1') { pal[2] = A.map((x, i) => (2 * x + B[i]) / 3); pal[3] = A.map((x, i) => (x + 2 * B[i]) / 3); }
    else { pal[2] = A.map((x, i) => (x + B[i]) / 2); pal[3] = [0, 0, 0]; }
    let alpha = null;
    if (kind === 'DXT5') { const a0 = b[p], a1 = b[p + 1]; const ap = [a0, a1]; if (a0 > a1) for (let k = 1; k < 7; k++) ap.push(((7 - k) * a0 + k * a1) / 7); else { for (let k = 1; k < 5; k++) ap.push(((5 - k) * a0 + k * a1) / 5); ap.push(0, 255); }
      let ab = 0n; for (let k = 0; k < 6; k++) ab |= BigInt(b[p + 2 + k]) << BigInt(8 * k); alpha = []; for (let k = 0; k < 16; k++) alpha.push(ap[Number((ab >> BigInt(3 * k)) & 7n)]); }
    if (kind === 'DXT3') { alpha = []; for (let k = 0; k < 16; k++) alpha.push(((b[p + (k >> 1)] >> ((k & 1) * 4)) & 15) * 17); }
    for (let k = 0; k < 16; k++) {
      const x = bx * 4 + (k & 3), y = by * 4 + (k >> 2); if (x >= w || y >= h) continue;
      const ci = (bits >>> (2 * k)) & 3, c = pal[ci], q = (y * w + x) * 4;
      out[q] = c[0]; out[q + 1] = c[1]; out[q + 2] = c[2];
      out[q + 3] = alpha ? alpha[k] : (kind === 'DXT1' && c0 <= c1 && ci === 3 ? 0 : 255);
    }
  }
  return out;
}
function decodeDds(b) {
  const h = (i) => b.readUInt32LE(4 + i * 4), height = h(2), width = h(3), pfFlags = h(19), bitCount = h(21);
  const fourCC = pfFlags & 4 ? b.toString('latin1', 84, 88) : null;
  if (fourCC === 'DX10') throw new Error('DDS DX10 (BC6/7) not decoded here');
  if (fourCC) return { width, height, rgba: dxtDecode(b, 128, width, height, fourCC), how: fourCC };
  if (bitCount === 32) { const r = ddsLevel(new Uint8Array(b), 0); return { width: r.width, height: r.height, rgba: r.rgba, how: 'builder ddsLevel 32-bit' }; }
  if (bitCount === 24) {   // masks R/G/B from the header; no alpha
    const rm = h(22), gm = h(23), bm = h(24), sh = (m) => Math.log2(m & -m), out = new Uint8Array(width * height * 4);
    for (let i = 0, p = 128; i < width * height; i++, p += 3) { const v = b[p] | (b[p + 1] << 8) | (b[p + 2] << 16); out[i * 4] = (v & rm) >>> sh(rm); out[i * 4 + 1] = (v & gm) >>> sh(gm); out[i * 4 + 2] = (v & bm) >>> sh(bm); out[i * 4 + 3] = 255; }
    return { width, height, rgba: out, how: '24-bit' };
  }
  throw new Error(`DDS ${bitCount}-bit, flags ${pfFlags}, not decoded`);
}
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (buf) => { let c = -1; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function png({ width, height, rgba }) {
  const raw = Buffer.alloc((width * 4 + 1) * height); for (let y = 0; y < height; y++) { raw[y * (width * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1); }
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(width, 0); ih.writeUInt32BE(height, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

function main(car, skin) {
  const dir = AC + car, kn5 = path.join(dir, car + '.kn5'), skinDir = path.join(dir, 'skins', skin);
  if (!fs.existsSync(skinDir)) throw new Error('no skin ' + skin);
  const out = path.join(__dirname, 'out', car, skin), texOut = path.join(out, 'tex'); fs.mkdirSync(texOut, { recursive: true });
  const ref = readKn5(kn5), meshes = walk(kn5), look = readLook(fs.readFileSync(kn5));
  // the check: this walk's positions equal readKn5's, mesh by mesh
  if (ref.meshes.length !== meshes.length) throw new Error('mesh count differs from readKn5');
  let maxd = 0; ref.meshes.forEach((r, i) => { if (r.pos.length !== meshes[i].pos.length) throw new Error('mesh ' + i + ' length differs'); for (let k = 0; k < r.pos.length; k++) maxd = Math.max(maxd, Math.abs(r.pos[k] - meshes[i].pos[k])); });
  if (maxd > 1e-5) throw new Error('positions differ from readKn5 by ' + maxd);
  // materials: aclook's numbers plus the raw props
  const materials = look.materials.map((m) => {
    const props = {}; for (const p of m.props) props[p.name] = { a: p.a[0], c: p.c };
    const u = uniformsFor({ shader: m.shader, alphaTested: m.alphaTested, samplers: m.samplers, props: m.props.map((p) => ({ name: p.name, value: p.name === 'ksEmissive' ? p.c : p.a })) });
    return { name: m.name, shader: m.shader, alphaBlend: m.alphaBlend, alphaTested: m.alphaTested, samplers: Object.fromEntries(m.samplers.map((s) => [s.name, s.texture])), props, ac: u };
  });
  // textures: the skin folder's file of the same name replaces the kn5's
  const textures = {}, notes = [];
  const used = new Set(materials.flatMap((m) => Object.values(m.samplers)));
  for (const t of look.textures) {
    if (!used.has(t.name)) continue;
    const over = path.join(skinDir, t.name), bytes = fs.existsSync(over) ? fs.readFileSync(over) : Buffer.from(t.bytes);
    const src = fs.existsSync(over) ? 'skin' : 'kn5', file = t.name.replace(/[^\w.-]/g, '_') + '.png';
    try {
      if (bytes.toString('latin1', 0, 4) === 'DDS ') { const d = decodeDds(bytes); fs.writeFileSync(path.join(texOut, file), png(d)); textures[t.name] = { file: 'tex/' + file, src, how: d.how, w: d.width, h: d.height }; }
      else { const ext = bytes[0] === 0x89 ? '.png' : '.jpg'; fs.writeFileSync(path.join(texOut, file + ext), bytes); textures[t.name] = { file: 'tex/' + file + ext, src, how: 'as is' }; }
    } catch (e) { notes.push(`${t.name}: ${e.message}`); }
  }
  // geometry into one bin
  const parts = [], json = []; let off = 0;
  const push = (arr) => { const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); const pad = (4 - (buf.length % 4)) % 4; parts.push(buf, Buffer.alloc(pad)); const at = off; off += buf.length + pad; return at; };
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const m of meshes) {
    for (let k = 0; k < m.pos.length; k++) { lo[k % 3] = Math.min(lo[k % 3], m.pos[k]); hi[k % 3] = Math.max(hi[k % 3], m.pos[k]); }
    json.push({ name: m.name, path: m.path, material: m.mat, visible: m.isVisible, transparent: m.isTransparent, nv: m.pos.length / 3, ni: m.idx.length,
      pos: push(m.pos), nrm: push(m.nrm), uv: push(m.uv), idx: push(m.idx) });
  }
  fs.writeFileSync(path.join(out, 'scene.bin'), Buffer.concat(parts));
  const scene = { car, skin, source: { kn5, readers: 'builder origin/main ea93c66' }, check: { readKn5MaxPosDiff: maxd, meshes: meshes.length }, bounds: { lo, hi }, materials, textures, meshes: json, notes };
  fs.writeFileSync(path.join(out, 'scene.json'), JSON.stringify(scene, null, 1));
  console.log(JSON.stringify({ out, meshes: meshes.length, maxPosDiffVsReadKn5: maxd, textures: Object.keys(textures).length, notes, bounds: { lo, hi } }));
}
main(process.argv[2], process.argv[3]);
