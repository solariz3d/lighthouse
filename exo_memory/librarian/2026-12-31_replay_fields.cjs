// where do gas, brake, gear, steer, revs lie in a replay frame? Truth: his recordings of the same session (12-30), matched by place on the road.
const fs=require('fs'),path=require('path');const A=require('C:/Users/zackn/blackbox/ui/acreplay.js');
const H='C:/consonance-scratch/lib-s125/his_1230/';
const f=H+'AC_301226-044656_O_ohyeah2389_t180_mach6_thunderhead_raceway_no_dogbowls.acreplay';
const b=fs.readFileSync(f),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),dv=new DataView(ab);
const r=A.parseReplay(ab),c=r.cars[0],e=A.extractCar(r,0);
const rows=[];for(const t of fs.readdirSync(H).filter(x=>/\.tsv$/.test(x)).sort()){for(const l of fs.readFileSync(H+t,'utf8').split('\n')){if(l[0]!=='S')continue;const q=l.split('\t');rows.push({f:t,kmh:+q[2],gear:+q[3],rpm:+q[4],gas:+q[5],brake:+q[6],steer:+q[7],clutch:+q[8],btn:+q[9],x:+q[10],y:+q[11],z:+q[12]})}}
const cell=new Map();rows.forEach((w,i)=>{const k=Math.round(w.x/3)+','+Math.round(w.z/3);(cell.get(k)||cell.set(k,[]).get(k)).push(i)});
const m=[],by={};for(let i=5;i<e.N;i++){const x=e.pos[3*i],z=e.pos[3*i+2],y=e.pos[3*i+1];if(!(e.speed[i]>50))continue;let best=3,bi=-1;for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)for(const j of cell.get((Math.round(x/3)+a)+','+(Math.round(z/3)+d))||[]){const w=rows[j],q=Math.hypot(w.x-x,w.y-y,w.z-z)+Math.abs(w.kmh-e.speed[i])*0.05;if(q<best){best=q;bi=j}}if(bi>=0){m.push([i,bi]);by[rows[bi].f]=(by[rows[bi].f]||0)+1}}
console.log('frames',e.N,'matched',m.length,Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,6));
const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0][0];const mm=m.filter(p=>rows[p[1]].f===top);
const half=o=>{const h=dv.getUint16(o,true),s=h>>15?-1:1,x=h>>10&31,q=h&1023;return x===31?NaN:s*(x?Math.pow(2,x-15)*(1+q/1024):Math.pow(2,-14)*q/1024)};
const corr=(x,y)=>{let n=0,a=0,B=0,aa=0,bb=0,xy=0;for(let i=0;i<x.length;i++){const p=x[i],q=y[i];if(!isFinite(p)||!isFinite(q))continue;n++;a+=p;B+=q;aa+=p*p;bb+=q*q;xy+=p*q}const u=n*aa-a*a,w=n*bb-B*B;return u>0&&w>0?(n*xy-a*B)/Math.sqrt(u*w):0};
for(const k of ['gas','brake','gear','rpm','steer','clutch','kmh','btn']){const y=mm.map(p=>rows[p[1]][k]);const L=[];for(let o=0;o<c.stride;o++){L.push(['u8',o,corr(mm.map(p=>dv.getUint8(c.posOff+p[0]*c.stride+o)),y)]);if(!(o&1))L.push(['f16',o,corr(mm.map(p=>half(c.posOff+p[0]*c.stride+o)),y)])}L.sort((a,b)=>Math.abs(b[2])-Math.abs(a[2]));console.log(k.padEnd(7),L.slice(0,5).map(x=>`${x[0]}@${x[1]} r=${x[2].toFixed(4)}`).join('  '))}
// lag and bits
const run=mm.filter(p=>p[0]>5&&p[0]<e.N-5);
for(const [k,t,o] of [['gas','u8',244],['brake','u8',245],['steer','f16',212],['rpm','f16',170]]){const y=run.map(p=>rows[p[1]][k]);console.log(k,'lag',[-3,-2,-1,0,1,2,3].map(g=>g+':'+corr(run.map(p=>t==='u8'?dv.getUint8(c.posOff+(p[0]+g)*c.stride+o):half(c.posOff+(p[0]+g)*c.stride+o)),y).toFixed(3)).join(' '))}
const yb=run.map(p=>rows[p[1]].btn&32?1:0),L=[];for(let o=0;o<c.stride;o++)for(let q=0;q<8;q++)L.push([o,q,corr(run.map(p=>dv.getUint8(c.posOff+p[0]*c.stride+o)>>q&1),yb)]);L.sort((a,b)=>Math.abs(b[2])-Math.abs(a[2]));console.log('override bit',L.slice(0,6).map(x=>`byte${x[0]} bit${x[1]} r=${x[2].toFixed(3)}`).join('  '),'pressed',yb.reduce((a,b)=>a+b,0));
const yg=run.map(p=>rows[p[1]].gear);const G=[];for(let o=0;o<c.stride;o++){let n=0;const d={};run.forEach((p,i)=>{const v=dv.getUint8(c.posOff+p[0]*c.stride+o)-yg[i];d[v]=(d[v]||0)+1});const s=Object.entries(d).sort((a,b)=>b[1]-a[1])[0];G.push([o,s[0],s[1]/run.length])}G.sort((a,b)=>b[2]-a[2]);console.log('gear equals byte + k:',G.slice(0,4).map(x=>`byte${x[0]} off by ${x[1]} in ${(x[2]*100).toFixed(1)}%`).join('  '));
// scale of steer and gas
const pr=run.filter((p,i)=>i%400===0).map(p=>[dv.getUint8(c.posOff+p[0]*c.stride+244),rows[p[1]].gas,dv.getUint8(c.posOff+p[0]*c.stride+245),rows[p[1]].brake,half(c.posOff+p[0]*c.stride+212).toFixed(2),rows[p[1]].steer,half(c.posOff+p[0]*c.stride+170).toFixed(0),rows[p[1]].rpm]);console.log(pr.map(x=>x.join(' ')).join('\n'));
