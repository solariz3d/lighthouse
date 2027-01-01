// the replay of the lap of 30 December beside the recorder's file of the same minutes: what stands at each place of the frame
const fs=require('fs');const B=require('C:/Users/nname/Desktop/blackbox/ui/acreplay.js');
const H='C:/consonance-scratch/lib-s125/his_1230/';
const b=fs.readFileSync(H+'AC_301226-044656_O_ohyeah2389_t180_mach6_thunderhead_raceway.acreplay'.replace('raceway.','raceway_no_dogbowls.'));
const r=B.parseReplay(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));const x=B.extractCar(r,0),{N,dt,pos}=x,dv=r.dv,P=x.car.posOff,S=x.car.stride;
console.log('cars',r.cars.length,'N',N,'dt',dt,'stride',S);
const rec=fs.readFileSync(H+'2026-12-30_044329_thunderhead_raceway.tsv','utf8').split('\n').filter(l=>l[0]==='S').map(l=>l.split('\t').slice(1).map(Number));
const C='t,kmh,gear,rpm,gas,brake,steer,clutch,btn,x,y,z,wing1,boost,vx,vy,vz,lx,ly,lz,spline,lap_ms,lap'.split(',');const c=k=>C.indexOf(k);
// nearest place in order: each record row to the frame closest in space, moving forward
const sh={};let best=[1e9,0];const t0=rec[0][0];
const at=(off,t)=>{const i=(t-off)/dt;return i};
for(let off=-400;off<400;off+=.5){let s=0,n=0;for(let k=100;k<rec.length;k+=97){const i=Math.round(at(off,rec[k][0]));if(i<0||i>=N)continue;s+=Math.min(50,Math.hypot(pos[i*3]-rec[k][c('x')],pos[i*3+2]-rec[k][c('z')]));n++}if(n>20&&s/n<best[0])best=[s/n,off,n]}
let o2=best[1];for(let st=.1;st>1e-3;st/=3)for(let d=-5;d<=5;d++){const off=best[1]+d*st;let s=0,n=0;for(let k=100;k<rec.length;k+=97){const i=Math.round(at(off,rec[k][0]));if(i<0||i>=N)continue;s+=Math.min(50,Math.hypot(pos[i*3]-rec[k][c('x')],pos[i*3+2]-rec[k][c('z')]));n++}if(s/n<best[0])best=[s/n,off,n]}
console.log('laid on: miss m, offset s, rows',best);
const off=best[1];const rows=rec.filter(q=>{const i=at(off,q[0]);return i>30&&i<N-30&&q[c('kmh')]>40});console.log('common rows',rows.length);
const f16=(h)=>{const s=h>>15?-1:1,e=h>>10&31,m=h&1023;return e===0?s*m*2**-24:e===31?NaN:s*(1+m/1024)*2**(e-15)};
const cor=(a,b)=>{let n=0,sa=0,sb=0,saa=0,sbb=0,sab=0;for(let i=0;i<a.length;i++){if(!isFinite(a[i])||!isFinite(b[i]))continue;n++;sa+=a[i];sb+=b[i];saa+=a[i]*a[i];sbb+=b[i]*b[i];sab+=a[i]*b[i]}if(n<a.length*.9)return 0;const q=(n*sab-sa*sb)/Math.sqrt((n*saa-sa*sa)*(n*sbb-sb*sb));return isFinite(q)?q:0};
const over=q=>(q[c('btn')]&32?1:0);console.log('btn values',[...new Set(rows.map(q=>q[c('btn')]))].join(' '));
const ch={};for(const k of ['rpm','gear','gas','brake','steer','clutch','boost','kmh','vx','lx'])ch[k]=rows.map(q=>q[c(k)]);for(let bit=0;bit<8;bit++)ch['btn'+bit]=rows.map(q=>q[c('btn')]>>bit&1);
const typ={u8:(p)=>dv.getUint8(p),f16:(p)=>f16(dv.getUint16(p,true)),f32:(p)=>dv.getFloat32(p,true)};
for(const k in ch){const L=[];for(const T in typ)for(let o=-64;o<S-68;o+=T==='u8'?1:T==='f16'?2:4)for(const lag of [0]){const a=rows.map(q=>{const i=Math.round(at(off,q[0]))+lag;return typ[T](P+i*S+o)});const R=cor(a,ch[k]);L.push([Math.abs(R),T,o,R])}L.sort((p,q)=>q[0]-p[0]);console.log(k.padEnd(7),L.slice(0,5).map(l=>l[1]+'@'+l[2]+' '+l[3].toFixed(4)).join('  '))}
