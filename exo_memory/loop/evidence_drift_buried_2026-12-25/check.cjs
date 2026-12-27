const fs=require('fs'),path=require('path'),zlib=require('zlib');
(async()=>{const base=process.argv[2],Lnd={};
const imp=(p)=>import('file:///'+p);
const D=await imp(base+'/bddf5efe/app/home/world/outside/drift_line.js');
for(const c of ['f186929c','495026be','0e258021','3675baaf','bddf5efe']){const o=base+'/'+c+'/app/home/world/outside',{parseLand}=await imp(o+'/land.js'),{HALVES}=await imp(o+'/landfile.js');
 const b=zlib.gunzipSync(Buffer.concat(HALVES.map(f=>fs.readFileSync(o+'/'+f))));Lnd[c]=parseLand(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 let bad=0,n=0,worst=0,w;const by={};
 for(const W of D.WAYS){let i=-1;for(const [x,z] of W.p){i++;n++;const top=D.topOf(W,x,z),y=typeof top==='number'?top:W.y[i];const d=Lnd[c].at(x,z)-y;if(d>0.05){bad++;(by[W.name]??=[0,0,1e9,-1e9]);const q=by[W.name];q[0]++;q[1]=Math.max(q[1],d);q[2]=Math.min(q[2],W.s[i]);q[3]=Math.max(q[3],W.s[i]);}if(d>worst){worst=d;w=[W.name,W.s[i].toFixed(0),x.toFixed(0),z.toFixed(0)];}}}
 console.log(c,`points ${n}, under ground ${bad}, deepest ${worst.toFixed(1)} m at ${w}`);for(const k in by)console.log('    ',k,by[k].map(v=>+v.toFixed(1)).join(' '));}
// change between bakes over the bowl
const X=[-4400,-3300],Z=[1500,2250];const cs=Object.keys(Lnd);
for(let k=1;k<cs.length;k++){let m=0,cnt=0,at;for(let x=X[0];x<X[1];x+=5)for(let z=Z[0];z<Z[1];z+=5){const d=Lnd[cs[k]].at(x,z)-Lnd[cs[k-1]].at(x,z);if(Math.abs(d)>1)cnt++;if(Math.abs(d)>Math.abs(m)){m=d;at=[x,z]}}console.log(cs[k-1],'->',cs[k],'cells moved over 1 m:',cnt,'largest',m.toFixed(1),at);}
// wall height near the track
const A=Lnd.bddf5efe;for(const W of D.WAYS){let near=0,s;W.p.forEach(([x,z],i)=>{for(const r of [20,30])for(let a=0;a<360;a+=30){const h=A.at(x+r*Math.cos(a*Math.PI/180),z+r*Math.sin(a*Math.PI/180))-W.y[i];if(h>near){near=h;s=W.s[i]}}});console.log(W.name,'len',W.s.at(-1).toFixed(0),'highest rock within 30 m',near.toFixed(0),'at',s?.toFixed(0));}
})();
