// O's own .glb reader for the L393 drive read. Written from the glTF 2.0 spec, not from A's glbscene.js.
// readGlb(path) -> { json, meshes: [{ name, node, positions: Float64Array (world, xyz), tris: Uint32Array }] }
'use strict';
const fs = require('fs');

const COMP = { 5120: [1, 'getInt8'], 5121: [1, 'getUint8'], 5122: [2, 'getInt16'], 5123: [2, 'getUint16'], 5125: [4, 'getUint32'], 5126: [4, 'getFloat32'] };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function parse(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a glb (magic)');
  if (dv.getUint32(4, true) !== 2) throw new Error('glb version is not 2');
  if (dv.getUint32(8, true) !== buf.byteLength) throw new Error('glb length field disagrees with file size');
  let off = 12, json = null, bin = null;
  while (off < buf.byteLength) {
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
    const body = buf.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(body.toString('utf8'));
    else if (type === 0x004e4942) bin = body;
    off += 8 + len;
  }
  if (!json || !bin) throw new Error('glb lacks a JSON or BIN chunk');
  return { json, bin };
}

function accessor(json, bin, i) {
  const a = json.accessors[i];
  const bv = json.bufferViews[a.bufferView];
  if (bv.buffer !== 0) throw new Error('external buffer');
  const [size, getter] = COMP[a.componentType];
  const n = NCOMP[a.type];
  const stride = bv.byteStride || size * n;
  const base = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const out = new Float64Array(a.count * n);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = dv[getter](base + k * stride + c * size, true);
  if (a.sparse) throw new Error('sparse accessor not handled');
  return { data: out, n, count: a.count, min: a.min, max: a.max, info: { bufferView: a.bufferView, byteOffset: base, stride, componentType: a.componentType } };
}

function mul(a, b) { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
function localMatrix(nd) {
  if (nd.matrix) return nd.matrix.slice();
  const [tx, ty, tz] = nd.translation || [0, 0, 0];
  const [x, y, z, w] = nd.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = nd.scale || [1, 1, 1];
  return [
    (1 - 2 * (y * y + z * z)) * sx, (2 * (x * y + z * w)) * sx, (2 * (x * z - y * w)) * sx, 0,
    (2 * (x * y - z * w)) * sy, (1 - 2 * (x * x + z * z)) * sy, (2 * (y * z + x * w)) * sy, 0,
    (2 * (x * z + y * w)) * sz, (2 * (y * z - x * w)) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1];
}

function readGlb(path) {
  const buf = fs.readFileSync(path);
  const { json, bin } = parse(buf);
  const meshes = [];
  const scene = json.scenes[json.scene || 0];
  let transformed = 0;
  const walk = (ni, parent) => {
    const nd = json.nodes[ni];
    if (nd.matrix || nd.translation || nd.rotation || nd.scale) transformed++;
    const m = mul(parent, localMatrix(nd));
    if (nd.mesh !== undefined) {
      const mesh = json.meshes[nd.mesh];
      mesh.primitives.forEach((p, pi) => {
        if ((p.mode ?? 4) !== 4) throw new Error('non-triangle primitive in ' + mesh.name);
        const pos = accessor(json, bin, p.attributes.POSITION);
        const idx = p.indices !== undefined ? accessor(json, bin, p.indices).data : Float64Array.from({ length: pos.count }, (_, i) => i);
        const w = new Float64Array(pos.count * 3);
        for (let k = 0; k < pos.count; k++) {
          const x = pos.data[k * 3], y = pos.data[k * 3 + 1], z = pos.data[k * 3 + 2];
          w[k * 3] = m[0] * x + m[4] * y + m[8] * z + m[12];
          w[k * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
          w[k * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
        }
        meshes.push({ name: nd.name || mesh.name, meshName: mesh.name, prim: pi, positions: w, tris: Uint32Array.from(idx), posAccessor: p.attributes.POSITION });
      });
    }
    (nd.children || []).forEach(c => walk(c, m));
  };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  scene.nodes.forEach(n => walk(n, I));
  return { json, bin, buf, meshes, transformed };
}

module.exports = { readGlb, parse, accessor };

if (require.main === module) {
  const g = readGlb(process.argv[2]);
  console.log('generator:', g.json.asset.generator, '| nodes with a transform:', g.transformed, '| bytes:', g.buf.length);
  let V = 0, T = 0;
  for (const m of g.meshes) {
    const p = m.positions; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let k = 0; k < p.length; k += 3) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], p[k + c]); mx[c] = Math.max(mx[c], p[k + c]); }
    V += p.length / 3; T += m.tris.length / 3;
    console.log(m.name.padEnd(22), 'v', String(p.length / 3).padStart(5), 't', String(m.tris.length / 3).padStart(5), 'min', mn.map(v => v.toFixed(3)).join(','), 'max', mx.map(v => v.toFixed(3)).join(','));
  }
  console.log('totals: verts', V, 'tris', T);
}
