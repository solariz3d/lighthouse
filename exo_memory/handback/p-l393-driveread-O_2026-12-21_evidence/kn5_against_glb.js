// The kn5 that A's chain writes (glbscene -> flattenForAc -> ensureDiffuse -> writeKn5), read by tools/kn5.cjs, against O's own reading
// of the glb: per mesh, every triangle as positions (0.1 mm), the same set and the same winding. The kn5 goes to a temp folder and is removed.
// Usage: node kn5_against_glb.js <t180 checkout> <file.glb> [reference.glb]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const [root, glbPath, refPath] = process.argv.slice(2);   // refPath: optional, the glb O's reader compares against (default: the same file)
const { readGlb } = require('./glbread.js');
const { sceneFromGlb } = require(path.join(root, 'blender/testpiece/glbscene.js'));
const { flattenForAc, ensureDiffuse } = require(path.join(root, 'src/export/acready.js'));
const { writeKn5 } = require(path.join(root, 'src/export/kn5write.js'));
const { readKn5 } = require(path.join(root, 'tools/kn5.cjs'));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'o-driveread-kn5-')), file = path.join(dir, 'testpiece.kn5');
let k;
try { fs.writeFileSync(file, writeKn5(ensureDiffuse(flattenForAc(sceneFromGlb(fs.readFileSync(glbPath)))))); console.log('kn5 bytes', fs.statSync(file).size); k = readKn5(file); }
finally { fs.rmSync(dir, { recursive: true, force: true }); }
const g = readGlb(refPath || glbPath);
const r = (v) => (Math.round(v * 10000) / 10000 + 0).toFixed(4);
function tris(pos, idx) {
  const out = [];
  for (let i = 0; i < idx.length; i += 3) {
    const V = [0, 1, 2].map((j) => [pos[idx[i + j] * 3], pos[idx[i + j] * 3 + 1], pos[idx[i + j] * 3 + 2]]);
    const s = V.map((v) => v.map(r).join(','));
    const m = s.indexOf([...s].sort()[0]);            // rotate so the least vertex leads: keeps winding, drops start point
    const ab = V[1].map((x, c) => x - V[0][c]), ac = V[2].map((x, c) => x - V[0][c]);
    out.push({ key: [s[m], s[(m + 1) % 3], s[(m + 2) % 3]].join(' '), ny: ab[2] * ac[0] - ab[0] * ac[2] });
  }
  return out;
}
let bad = 0;
const names = new Set([...g.meshes.map((m) => m.name), ...k.meshes.map((m) => m.name)]);
for (const n of names) {
  const a = g.meshes.filter((m) => m.name === n).flatMap((m) => tris(m.positions, m.tris));
  const b = k.meshes.filter((m) => m.name === n).flatMap((m) => tris(m.pos, m.idx));
  const A = new Map(); a.forEach((t) => A.set(t.key, (A.get(t.key) || 0) + 1));
  let miss = 0; b.forEach((t) => { if (A.get(t.key)) A.set(t.key, A.get(t.key) - 1); else miss++; });
  const left = [...A.values()].reduce((u, v) => u + v, 0);
  const down = b.filter((t) => t.ny < -1e-9).length;
  const ok = a.length === b.length && miss === 0 && left === 0;
  if (!ok) bad++;
  console.log(`${n.padEnd(20)} glb ${String(a.length).padStart(5)} tris, kn5 ${String(b.length).padStart(5)}; kn5 triangles not in the glb (same winding): ${miss}; glb triangles not in the kn5: ${left}; kn5 ${n.startsWith('1ROAD') ? 'road triangles facing down: ' + down : ''}`);
}
console.log(`meshes: glb ${g.meshes.length}, kn5 ${k.meshes.length}; dummies in the kn5 ${k.dummies.length}; meshes that differ: ${bad}`);
