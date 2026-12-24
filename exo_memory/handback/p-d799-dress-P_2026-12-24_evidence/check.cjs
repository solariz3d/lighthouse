const fs=require('fs'),zlib=require('zlib'),W=process.argv[2]+'/app/home/world/',LD=require(W+'outside/land.js'),D=require(W+'outside/drift_line.js');
const raw=zlib.gunzipSync(fs.readFileSync('C:/consonance-scratch/p-d799-out/t6.bin')),land=LD.parseLand(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),P=require(W+'areas/drift/where.js'),E=P.placesOf((x,z)=>land.at(x,z)),R=require(W+'areas/drift/ribbon.js');
for(const k in E)console.log(k,Array.isArray(E[k])?E[k].length:E[k]);
const e=(x,z,f)=>Math.min(99,...D.WAYS.filter(f).map(w=>{const q=D.nearest(w,x,z,30);return q?q.e:99})),race=w=>!/^lane/.test(w.name);
const T=P.TABLE;let near=99,clash=0;for(const q of E.tables){const c=Math.cos(q.yaw),n=Math.sin(q.yaw);for(const[u,v]of[[-6.3,-1.9],[6.3,-1.9],[6.3,1.9],[-6.3,1.9]])near=Math.min(near,e(q.x+u*c+v*n,q.z-u*n+v*c,race));for(const o of E.tables)if(o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<3.9)clash++}
console.log('nearest table corner to raced tar',near.toFixed(2),'tables lying in another',clash);
for(const k of['blocks','rails','tyres','masts'])console.log(k,'nearest to any tar',Math.min(...E[k].map(q=>e(q.x,q.z,()=>true))).toFixed(2),'steepest',Math.max(...E[k].map(q=>Math.abs(q.rise||0))).toFixed(2));
console.log('masts',E.masts.map(q=>[q.x.toFixed(0),q.z.toFixed(0),(q.y).toFixed(1),e(q.x,q.z,()=>true).toFixed(1)].join('/')).join(' '));
for(const q of[P.TOWER,...P.HUTS])console.log('built',q.x,q.z,'to tar',e(q.x,q.z,()=>true).toFixed(1),'table',Math.min(...E.tables.map(t=>Math.hypot(t.x-q.x,t.z-q.z))).toFixed(1));
for(const w of D.WAYS){const k=R.kerbsOf(w),m=k.map(a=>a.reduce((s,v,i)=>s+(v&&i?w.s[i]-w.s[i-1]:0),0));if(m[0]+m[1])console.log('kerb',w.name,'left',m[0].toFixed(0),'right',m[1].toFixed(0),'of',w.s.at(-1).toFixed(0))}
const S=R.shapes([0,0,0]);console.log('tar pieces',S.length,'triangles',S.reduce((a,s)=>a+s.index.length/3,0));
