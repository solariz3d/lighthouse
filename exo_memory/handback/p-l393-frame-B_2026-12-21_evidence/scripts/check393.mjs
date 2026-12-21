// check393.mjs <world_frame.json> <frame393.glb>: the glb Blender exported, read back, against the hub frame the JSON states (must12).
// A slot empty: its translation is the slot centre, its turn about +Y is rotY. A camera: its translation is the pose, its glTF forward (-Z local)
// is the pose's direction, its yfov the pose's vertical fov. Prints each difference and exits 1 on any over 1 mm / 0.01 deg.
import fs from 'node:fs';
const [, , WF, GLB] = process.argv;
const W = JSON.parse(fs.readFileSync(WF, 'utf8'));
const b = fs.readFileSync(GLB);
if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('not a glb');
const len = b.readUInt32LE(12), G = JSON.parse(b.slice(20, 20 + len).toString('utf8'));
const rot = (q, v) => { const [x, y, z, w] = q, [vx, vy, vz] = v; const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)]; };
const ang = (a, c) => { const n = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, p = n(a), q = n(c); const cr = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; return Math.atan2(Math.hypot(...cr), p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) * 180 / Math.PI; };
const dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
const byName = Object.fromEntries(G.nodes.map((n) => [n.name, n]));
let bad = 0; const rows = [];
const row = (what, err, tol, unit) => { const ok = err <= tol; if (!ok) bad++; rows.push(`${ok ? 'ok ' : 'BAD'} ${what}: ${err.toExponential(2)} ${unit}`); };
const ringL = W.ring.by_N.find((r) => r.N === W.ring.N_on_L);
for (const s of ringL.slots.slice(0, 2)) {
  const n = byName[`slot${String(s.i).padStart(2, '0')}`]; if (!n) { bad++; rows.push(`BAD no node for slot ${s.i}`); continue; }
  row(`slot ${s.i} centre`, dist(n.translation, s.centre.must12), 1e-3, 'm');
  const q = n.rotation || [0, 0, 0, 1], ax = rot(q, [0, 0, 1]);
  row(`slot ${s.i} long axis (node +z vs hub's)`, ang(ax, s.long_axis.hub), 0.01, 'deg');
}
const poses = [...W.idle.base_b7b840924.filter((s) => [1, 5, 9].includes(s.shot)).map((s) => [`idle${String(s.shot).padStart(2, '0')}_u0`, s.ends[0]]), ['ground', W.ground_pose]];
for (const [name, p] of poses) {
  const n = byName[name]; if (!n) { bad++; rows.push(`BAD no node ${name}`); continue; }
  row(`${name} position`, dist(n.translation, p.pos.must12), 1e-3, 'm');
  const f = rot(n.rotation || [0, 0, 0, 1], [0, 0, -1]), d = p.dir.hub;
  row(`${name} forward`, ang(f, d), 0.01, 'deg');
  const right = rot(n.rotation || [0, 0, 0, 1], [1, 0, 0]);
  row(`${name} roll (right vector's tilt off level; the hub's cameras use lookAt, so level)`, Math.abs(Math.asin(Math.max(-1, Math.min(1, right[1])))) * 180 / Math.PI, 0.01, 'deg');
  const c = G.cameras[n.camera]; row(`${name} yfov`, Math.abs(c.perspective.yfov * 180 / Math.PI - p.vfov_deg), 0.01, 'deg');
}
console.log(rows.join('\n')); console.log(bad ? `FAIL ${bad}` : `PASS ${rows.filter((r) => r.startsWith('ok')).length} rows`);
process.exit(bad ? 1 : 0);
