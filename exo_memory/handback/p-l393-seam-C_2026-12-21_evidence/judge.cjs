// judge.cjs: every out/*.glb through A's rule, unedited (a/ is `git archive 111c3a8`), the way A's own test reads its fixture
// (test/blender_testpiece_geometry.test.js: flattenForAc(sceneFromGlb(bytes)) then checkTestpiece).
// Beside it, the planted gap read back from the SAME file by a second instrument of my own (not measure.js): the least distance between
// tile_a's vertices and tile_b's triangles, both ways. Prints one row per glb and writes out/judge.json.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { sceneFromGlb } = require('./a/blender/testpiece/glbscene.js');
const { flattenForAc } = require('./a/src/export/acready.js');
const { checkTestpiece, meshesOf } = require('./a/blender/testpiece/measure.js');

const OUT = path.join(__dirname, 'out');
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(OUT).filter((f) => f.endsWith('.glb')).map((f) => path.join(OUT, f));

function ptTri(p, a, b, c) {   // least distance from p to triangle abc: inside the face by projection, else the nearest of the three edges
  const s = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], d = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const x = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const n = x(s(b, a), s(c, a)), nn = d(n, n);
  if (nn > 0) {
    const t = d(s(p, a), n) / nn, q = [p[0] - n[0] * t, p[1] - n[1] * t, p[2] - n[2] * t];
    const inside = [[a, b], [b, c], [c, a]].every(([u, v]) => d(x(s(v, u), s(q, u)), n) >= 0);
    if (inside) return Math.abs(t) * Math.sqrt(nn);
  }
  const seg = (u, v) => { const e = s(v, u), L = d(e, e), k = L ? Math.max(0, Math.min(1, d(s(p, u), e) / L)) : 0; return Math.hypot(p[0] - u[0] - e[0] * k, p[1] - u[1] - e[1] * k, p[2] - u[2] - e[2] * k); };
  return Math.min(seg(a, b), seg(b, c), seg(c, a));
}
function vertsToTris(A, B) {
  let best = Infinity;
  for (let i = 0; i < A.positions.length; i += 3) {
    const p = [A.positions[i], A.positions[i + 1], A.positions[i + 2]];
    for (let t = 0; t < B.indices.length; t += 3) {
      const v = [0, 1, 2].map((k) => { const j = 3 * B.indices[t + k]; return [B.positions[j], B.positions[j + 1], B.positions[j + 2]]; });
      best = Math.min(best, ptTri(p, ...v));
    }
  }
  return best;
}

const rows = [];
for (const f of files) {
  const bytes = fs.readFileSync(f), sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
  const scene = flattenForAc(sceneFromGlb(bytes)), { findings, figures } = checkTestpiece(scene);
  const by = new Map(meshesOf(scene).map((m) => [m.name, m])), a = by.get('1ROAD_tile_a'), b = by.get('1ROAD_tile_b');
  const fileGapM = a && b ? Math.min(vertsToTris(a, b), vertsToTris(b, a)) : null;
  const gap = findings.filter((x) => x.rule === 'gap');
  const row = { id: path.basename(f, '.glb'), bytes: bytes.length, sha256, meshes: [...by.keys()], fileGapM: fileGapM === null ? null : +fileGapM.toFixed(6),
    gapRule: gap.length ? 'RED' : 'GREEN', unguardedM: +figures.edges.unguardedM.toFixed(4), openEdgeM: +figures.edges.openEdgeM.toFixed(4),
    rulesFired: [...new Set(findings.map((x) => x.rule))].sort(), findings };
  rows.push(row);
  console.log(`${row.id.padEnd(16)} file gap ${row.fileGapM} m | gap rule ${row.gapRule} (unguarded ${row.unguardedM} of ${row.openEdgeM} m open edge) | rules fired: ${row.rulesFired.join(',') || 'none'}`);
  for (const x of gap) console.log(`    gap: ${x.message}`);
}
fs.writeFileSync(path.join(OUT, 'judge.json'), JSON.stringify(rows, null, 1));
