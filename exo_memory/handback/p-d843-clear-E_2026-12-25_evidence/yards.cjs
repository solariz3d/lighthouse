const T='C:/consonance-scratch/e-d801-dishes/',fs=require('fs');const {openedLand}=require(T+'app/test/landfile.js');const {mouthsHere}=require(T+'app/home/world/outside/ground.js');const {parseLand}=require(T+'app/home/world/outside/land.js');
const O='C:/consonance-scratch/e-d843-out/old/';const b=require('zlib').gunzipSync(Buffer.concat(fs.readdirSync(O).sort().map(f=>fs.readFileSync(O+f))));
const now=openedLand(mouthsHere()),old=parseLand(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),mouthsHere());
const C=require(T+'tools/land/clear.cjs'),P=require(T+'app/home/world/areas/plan.js');
const o=C.clear(old.at);const g={};for(const q of o){const k=q.what+'|'+q.way;(g[k]??=[0,0]);g[k][0]++;g[k][1]=Math.max(g[k][1],q.deep)}console.log('OLD f186929c',JSON.stringify(g));
const all={...P.AREAS,...P.BESIDE};for(const n of ['cave','base','dam','cliffs','grandstand']){const r=C.clear(now.at).filter(q=>q.way===n);console.log(n,r.map(q=>P.toLocal(all[n],q.x,q.z).map(v=>v.toFixed(0)).join(',')+':'+q.deep.toFixed(1)).join('  '))}
