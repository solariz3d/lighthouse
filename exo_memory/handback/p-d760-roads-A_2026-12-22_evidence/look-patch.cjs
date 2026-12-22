const fs=require('fs');function ed(f,rs){let t=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');for(const[a,b]of rs){if(t.split(a).length!==2)throw new Error(f+' anchor '+a.slice(0,80));t=t.replace(a,()=>b);}fs.writeFileSync(f,t);}
const f='app/home/world/themes/solar_carpark.js';let t=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const a=t.indexOf("  // ---- the soffit and its beams ----"),b=t.indexOf("  const rigL = dressBays(");if(a<0||b<0)throw 'cut';
t=t.slice(0,a)+`  let rampM = null; const HS = hubSizes(N);
  { const M4 = mats.concreteMat(mats.byFace, 1), g = [], R = (r0, r1, y0, y1) => { const q = new THREE.LatheGeometry([[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]].map(([x, y]) => new THREE.Vector2(x, y)), 160); return q; };
    const soff = new THREE.Mesh(new THREE.RingGeometry(HS.openR, HS.lower.r1, 160, 1).rotateX(Math.PI / 2).translate(0, HS.ceil, 0), mats.soffitMat(0)); room.add(soff);
    const plain = (c) => { const m = mats.basic(); m.colorNode = c; return m; };
    const day = (k) => mats.sunCol.mul(k).mul(mats.toSun.y.max(0)).mul(4).add(mats.uAmb.mul(2.4 * k));
    room.add(new THREE.Mesh(new THREE.RingGeometry(HS.openR, HS.edgeR, 240, 1).rotateX(-Math.PI / 2).translate(0, HS.deckY, 0), plain(TSLv(0.36, 0.34, 0.31).mul(day(1)))));
    g.push(R(HS.openR, HS.openR + 0.05, HS.ceil, HS.deckY), R(HS.lower.r1 - 0.4, HS.lower.r1, HS.lower.y0, HS.lower.y0 + HS.lower.h));
    for (const c of HS.columns) g.push(new THREE.CylinderGeometry(0.45, 0.45, HS.ceil, 20).translate(c.x, HS.ceil / 2, c.z));
    for (const p of HS.lower.pillars) g.push(new THREE.BoxGeometry(1.6, HS.lower.y0, 0.5).translate(HS.lower.pillarR, HS.lower.y0 / 2, 0).rotateY(-p));
    for (const s of [-1, 1]) g.push(new THREE.BoxGeometry(HS.gate.r1 - HS.gate.r0, HS.gate.y1, HS.gate.pierW).translate((HS.gate.r1 + HS.gate.r0) / 2, HS.gate.y1 / 2, s * HS.gate.pierAt).rotateY(-HS.gate.a));
    g.push(new THREE.BoxGeometry(HS.gate.r1 - HS.gate.r0, HS.gate.y1 - HS.gate.lintelY0, 2 * HS.gate.pierAt).translate((HS.gate.r1 + HS.gate.r0) / 2, (HS.gate.y1 + HS.gate.lintelY0) / 2, 0).rotateY(-HS.gate.a));
    room.add(new THREE.Mesh(mergeGeometries(g.map(strip), false), M4));
    const roads = buildRoads(ctx, HS, mats); room.add(roads.group); console.log('roads', JSON.stringify(roads.info())); }

`+t.slice(b);
t=t.replace("  garden.buildLeaves(room, mats);\n",'').replace("  const cols = [];\n","  const cols = [];\n  if (0)\n").replace("  if (helix && N >= 2) for (let i = 0; i < N; i++) { const a = slotPhi","  if (0) for (let i = 0; i < N; i++) { const a = slotPhi").replace("for (const M of EDGES) for (let k = 0; k < nFin; k++) { const p","if (0) for (const M of EDGES) for (let k = 0; k < nFin; k++) { const p");
t=t.replace("import { createSun } from '../hub/sun.js';","import { createSun } from '../hub/sun.js';\nimport { hubSizes } from '../hub/sizes.js';\nimport { build as buildRoads } from '../hub/roads.js';\nimport { vec3 as TSLv } from '../../../vendor/three/build/three.tsl.js';");
fs.writeFileSync(f,t);
// the stills tool with more places to stand (the hub's frame, 7 cars)
let s=fs.readFileSync('C:/consonance-scratch/e-d760-eyes/stills.cjs','utf8').replace(/\r\n/g,'\n');
s=s.replace("OUTSIDE = ['out', 'top', 'in', 'sand', 'path'];","OUTSIDE = ['out', 'top', 'in', 'sand', 'path', ...Object.keys(MORE)];").replace("const IDLE = Array","const MORE = require('G:/consonance-temp/d760/roads/poses.cjs');\nconst IDLE = Array").replace("const FORCE = HEAD","Object.assign(POSES, MORE);\nconst FORCE = HEAD").replace("name !== 'in'","name !== 'in' && !P.inside").replace("name === 'in' ||","name === 'in' || P.inside ||").replace("require('./boxcar.cjs')","require('C:/consonance-scratch/e-d760-eyes/boxcar.cjs')");
fs.writeFileSync('G:/consonance-temp/d760/roads/stills.cjs',s);
