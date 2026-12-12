// O L349 AMENDMENT 1: wire MONUMENT's SURROUND (monument.js) into O's copy of A's reflection.js. The floor and sky stay A's (shared); only A's painted
// slab (the old MONUMENT, one object in the sky) leaves. Exact replacements on A's original; each must match once.
const fs = require('fs'), src = 'C:/consonance-scratch/o-l349/tools/reflection.a-l337.js', f = 'C:/consonance-scratch/o-l349/bench/reflection.js';
let s = fs.readFileSync(src, 'utf8');
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('no single match: ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep('export async function build(', "import { makeMonument } from './monument.js';   // L349 O: MONUMENT's surround (roads standing up)\nexport async function build(");
const a0 = s.indexOf('    // MONUMENT: one colossal slab far behind the car'), a1 = s.indexOf("    // THE FLIGHT's walls");
if (a0 < 0 || a1 < a0) throw new Error('slab block'); s = s.slice(0, a0) + "    // (L349 O: A's painted MONUMENT slab is gone; MONUMENT is its surround now, real geometry, monument.js)\n" + s.slice(a1);
rep("  // the whole background: above the horizon the sky;",
  "  const ABOVE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), BELOW = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);\n" +
  "  const M = makeMonument({ THREE, TSL, u: { uT }, c: { cKey, cZen, cGold }, field, ABOVE, BELOW });\n" +
  "  // the whole background: above the horizon the sky;");
rep('  const ABOVE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), BELOW = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);\n  renderer.localClippingEnabled = true;', '  renderer.localClippingEnabled = true;');
const m0 = s.indexOf('      for (const side of [-1, 1]) { const w = side * 0.9, line = [[1.5, w, 0.02], [9, w * 2.5 + side * 2, 0.02], [40, 9 * side + 6, 0.02]');
const m1 = s.indexOf('        out.push(...trail(line, { width: 0.9, off: 2.2, spread: 5 })); }', m0);
if (m0 < 0 || m1 < 0) throw new Error('monument smoke'); s = s.slice(0, m0) + '      for (const side of [-1, 1]) { const line = M.smokeLine(side);   // L349: over the water to the gate, up into its loop\n' + s.slice(m1);
rep('    rec.gold = gd(1); rec.goldM = gd(-1);', "    rec.gold = gd(1); rec.goldM = gd(-1);\n    if (p.key === 'monument') { rec.gold.position.set(VX * 60, 7, VZ * 60); rec.goldM.position.set(VX * 60, -7, VZ * 60); rec.goldI = 1.1; }   // MONUMENT: the gate's gold, ahead and low");
rep('    rec.ribbons = 0;', "    rec.ribbons = 0;\n    if (p.key === 'monument') rec.monTris = M.build(holder, mirror, pres, Math.atan2(-VZ, VX)).tris;   // L349: the surround");
rep('rec.gold.intensity = rec.goldM.intensity = 0.35 * v;', 'rec.gold.intensity = rec.goldM.intensity = (rec.goldI || 0.35) * v;');
rep('ribbons: r.ribbons, versTris: r.versTris || 0 }))', 'ribbons: r.ribbons, versTris: r.versTris || 0, monTris: r.monTris || 0 }))');
fs.writeFileSync(f, s); console.log('wired', s.length);
