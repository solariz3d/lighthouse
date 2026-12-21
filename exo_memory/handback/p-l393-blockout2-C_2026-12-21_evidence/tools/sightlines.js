// every idle pose of world_frame.json (B's frame node, at b7b840924's ring rr 31.46): does the segment from its camera to its target cross a mesh of the blockout?
// node sightlines.js <hub.glb> <world_frame.json>
const fs = require('fs'); const { readHub } = require('C:/consonance-scratch/c-l393-blockout/blender/hub/check.js');
const [glb, wf] = process.argv.slice(2); const meshes = readHub(fs.readFileSync(glb)), W = JSON.parse(fs.readFileSync(wf, 'utf8'));
function segTri(o, e, a, b, c) {   // Möller–Trumbore on the segment o->e; returns t in (0, 1) or null
  const d = [e[0]-o[0], e[1]-o[1], e[2]-o[2]], e1 = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], e2 = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
  const p = [d[1]*e2[2]-d[2]*e2[1], d[2]*e2[0]-d[0]*e2[2], d[0]*e2[1]-d[1]*e2[0]], det = e1[0]*p[0]+e1[1]*p[1]+e1[2]*p[2]; if (Math.abs(det) < 1e-12) return null;
  const inv = 1 / det, s = [o[0]-a[0], o[1]-a[1], o[2]-a[2]], u = (s[0]*p[0]+s[1]*p[1]+s[2]*p[2]) * inv; if (u < 0 || u > 1) return null;
  const q = [s[1]*e1[2]-s[2]*e1[1], s[2]*e1[0]-s[0]*e1[2], s[0]*e1[1]-s[1]*e1[0]], v = (d[0]*q[0]+d[1]*q[1]+d[2]*q[2]) * inv; if (v < 0 || u + v > 1) return null;
  const t = (e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2]) * inv; return t > 1e-6 && t < 1 - 1e-6 ? t : null; }
const poses = [];
for (const s of W.idle.base_b7b840924) for (const e of s.ends) poses.push({ id: `shot ${s.shot} u${e.u} (${s.name})`, o: e.pos.must12, t: e.target.must12 });
poses.push({ id: 'ground pose', o: W.ground_pose.pos.must12, t: W.ground_pose.target.must12 });
for (const P of poses) {
  // the target is 60 m away for the outward shots; the line of sight that matters is to the car or the room: cut at 60 m
  const d = Math.hypot(P.t[0]-P.o[0], P.t[1]-P.o[1], P.t[2]-P.o[2]), k = Math.min(1, 60 / d), e = [P.o[0] + (P.t[0]-P.o[0])*k, P.o[1] + (P.t[1]-P.o[1])*k, P.o[2] + (P.t[2]-P.o[2])*k];
  const hits = [];
  for (const m of meshes) { for (let i = 0; i < m.I.length; i += 3) { const v = [0, 1, 2].map((j) => [m.P[3*m.I[i+j]], m.P[3*m.I[i+j]+1], m.P[3*m.I[i+j]+2]]); const t = segTri(P.o, e, ...v); if (t !== null) { hits.push(`${m.name} at ${(t * d * k).toFixed(1)} m`); break; } } }
  console.log(`${P.id.padEnd(52)} ${hits.length ? 'BLOCKED by ' + hits.join(', ') : 'clear'}  (first ${Math.min(d, 60).toFixed(0)} m)`);
}
