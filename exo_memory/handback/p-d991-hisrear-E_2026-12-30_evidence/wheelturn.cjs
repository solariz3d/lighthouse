// wheelturn.cjs: how far each wheel is turned against the car's body in an .acreplay (v16), read only.
// usage: node wheelturn.cjs <replay> [--track <recorder.tsv>] [--out <csv>] [--over 40] [--min-kmh 30]
const fs=require('fs');const A=process.argv.slice(2);const opt=(k,d)=>{const i=A.indexOf('--'+k);return i<0?d:A[i+1]};
const {parseReplay,extractCar}=require(opt('reader','C:/Users/nname/Desktop/blackbox/ui/acreplay.js'));
const b=fs.readFileSync(A[0]);const r=parseReplay(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
const c=r.cars[0],dv=r.dv,ex=extractCar(r,0),N=ex.N,dt=ex.dt,D=180/Math.PI,minK=+opt('min-kmh',30),OVER=+opt('over',40);
const h=o=>{const u=dv.getUint16(o,true),s=u>>15?-1:1,e=u>>10&31,m=u&1023;return s*(e===0?m*2**-24:e===31?NaN:(1+m/1024)*2**(e-15))};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n)};
const F=(y,p)=>[-Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)];
const R=[];
for(let i=0;i<N;i++){const p=c.posOff+i*c.stride,q=[0,1,2,3].map(k=>[0,4,8].map(d=>dv.getFloat32(p+20+12*k+d,true)));
 // the body, from where its four wheels stand (not from any angle in the file)
 const mid=(a,b)=>a.map((v,j)=>(v+b[j])/2),sub=(a,b)=>a.map((v,j)=>v-b[j]);
 const f=nm(sub(mid(q[0],q[1]),mid(q[2],q[3]))),s0=sub(mid(q[1],q[3]),mid(q[0],q[2])),s=nm(sub(s0,f.map(v=>v*dot(s0,f)))),u=cr(f,s);
 const fb=F(h(p+12),h(p+14));
 const turn=o=>{const w=F(h(o),h(o+2));return Math.atan2(dot(w,s),dot(w,f))*D};
 const v=[0,2,4].map(d=>h(p+164+d)),sp=Math.hypot(...v);
 const w=[0,1,2,3].map(k=>F(h(p+68+6*k),h(p+70+6*k)));
 R.push({i,t:i*dt,u,f,s,sp,v,body:Math.acos(Math.min(1,dot(f,fb)))*D,turn:[0,1,2,3].map(k=>turn(p+68+6*k)),live:[0,1,2,3].map(k=>turn(p+140+6*k)),
  om:[0,1,2,3].map(k=>h(p+172+2*k)),load:[0,1,2,3].map(k=>h(p+204+2*k)),steer:h(p+214),
  along:w.map(x=>dot(v,x)),slide:sp>5?Math.atan2(dot(v,s),dot(v,f))*D:NaN,pos:[...ex.pos.slice(i*3,i*3+3)],gap:i>0&&Math.hypot(...[0,1,2].map(j=>ex.pos[i*3+j]-ex.pos[i*3-3+j]))>(+opt('jump',20))});}
module.exports={R,ex,dt};
if(require.main!==module)return;
const pc=(a,q)=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(q*a.length))]:NaN};
const W=['FL','FR','RL','RR'],f1=v=>v.toFixed(1).padStart(7);
console.log(`frames ${N}, ${dt*1000} ms each, ${(N*dt).toFixed(1)} s; laps ${ex.laps.map(l=>l.frame+':'+l.timeMs/1000).join(' ')}; cut or jumped frames ${R.filter(x=>x.gap).length}`);
const drive=R.filter(x=>!x.gap&&x.sp*3.6>=minK),air=x=>x.load.every(l=>l<1),gnd=drive.filter(x=>!air(x)),fl=drive.filter(air);
console.log('body from wheels against the file body angle, deg p50 p99:',f1(pc(R.map(x=>x.body),.5)),f1(pc(R.map(x=>x.body),.99)));
const st=gnd.filter(x=>Math.abs(x.steer)<2&&Math.abs(x.slide)<2);
console.log(`STRAIGHT (stick <2 deg, slide <2): ${st.length} frames; |turn| p50/p95:`,W.map((n,k)=>n+f1(pc(st.map(x=>Math.abs(x.turn[k])),.5))+f1(pc(st.map(x=>Math.abs(x.turn[k])),.95))).join(' '));
console.log('  the same frames, the spinning rotation, p50/p95:',W.map((n,k)=>n+f1(pc(st.map(x=>Math.abs(x.live[k])),.5))+f1(pc(st.map(x=>Math.abs(x.live[k])),.95))).join(' '));
const step=(g)=>W.map((n,k)=>{const a=[];for(const x of gnd){const y=R[x.i+1];if(y&&!y.gap){let d=y[g][k]-x[g][k];d=((d+540)%360)-180;a.push(Math.abs(d))}}return n+f1(pc(a,.5))+f1(pc(a,.99))}).join(' ');
console.log('change in one frame p50/p99: still',step('turn'),'\n                          spinning',step('live'));
const T=[20,30,40,60,90];
const table=(name,S)=>{console.log(`\n${name}: ${(S.length*dt).toFixed(1)} s`);for(let k=0;k<4;k++){const a=S.map(x=>Math.abs(x.turn[k]));const m=a.reduce((p,v,i)=>v>a[p]?i:p,0);
 console.log('  ',W[k],'most',f1(a[m]),`at ${S[m]?.t.toFixed(1)} s`,'p50',f1(pc(a,.5)),'p99',f1(pc(a,.99)),T.map(q=>`>${q}: ${(100*a.filter(v=>v>q).length/a.length).toFixed(1)}%`).join('  '))}
 for(const [n,g] of [['either rear',x=>Math.max(Math.abs(x.turn[2]),Math.abs(x.turn[3]))],['either front',x=>Math.max(Math.abs(x.turn[0]),Math.abs(x.turn[1]))]])console.log('  ',n,T.map(q=>`>${q}: ${(100*S.filter(x=>g(x)>q).length/S.length).toFixed(1)}%`).join('  '));};
table('ON THE ROAD, all driving',gnd);table('IN THE AIR',fl);
const L=ex.laps;if(L.length>1){const a=L[L.length-2].frame,z=L[L.length-1].frame;table(`ON THE ROAD, the whole lap of ${L[L.length-1].timeMs/1000} s`,gnd.filter(x=>x.i>=a&&x.i<z));}
// rolling: spin x radius against the speed along the wheel's own heading; and along the body's, as if it were not turned
for(const [n,q] of [['turned under 5',x=>k=>Math.abs(x.turn[k])<5],['turned 20 to 40',x=>k=>Math.abs(x.turn[k])>=20&&Math.abs(x.turn[k])<40],['turned over 40',x=>k=>Math.abs(x.turn[k])>=40]]){
 for(const [nn,ks] of [['front',[0,1]],['rear',[2,3]]]){const a=[],z=[];for(const x of gnd)for(const k of ks)if(q(x)(k)&&x.load[k]>500&&x.sp>20){a.push(x.om[k]/x.along[k]);z.push(x.om[k]/dot(x.v,x.f));}
 console.log(`spin per m/s, ${nn}, ${n} (n ${a.length}): along the wheel p10/50/90`,[.1,.5,.9].map(q=>pc(a,q)?.toFixed(2)).join(' '),' along the body',[.1,.5,.9].map(q=>pc(z,q)?.toFixed(2)).join(' '));}}
// together or each its own way
const rr=gnd.filter(x=>Math.max(Math.abs(x.turn[2]),Math.abs(x.turn[3]))>10),df=(rr.map(x=>Math.abs(x.turn[2]-x.turn[3])));
console.log(`\nrear left less rear right, where one is over 10: p50/90/99/most`,[.5,.9,.99,1].map(q=>f1(pc(df,q))).join(''));
const ov=gnd.filter(x=>Math.max(Math.abs(x.turn[2]),Math.abs(x.turn[3]))>OVER);
console.log(`over ${OVER}: ${ov.length} frames; both over ${ov.filter(x=>Math.abs(x.turn[2])>OVER&&Math.abs(x.turn[3])>OVER).length}; same side ${ov.filter(x=>x.turn[2]*x.turn[3]>0).length}; front and rear opposite ${ov.filter(x=>(x.turn[0]+x.turn[1])*(x.turn[2]+x.turn[3])<0).length}`);
// where: the nearest recorder row's place on the line
let rec=[];if(opt('track')){let cols;for(const l of fs.readFileSync(opt('track'),'utf8').split(/\r?\n/)){const a=l.split('\t');if(a[0]==='H'&&a[1]==='cols_S')cols=a[2].split(',');else if(a[0]==='S')rec.push(Object.fromEntries(cols.map((n,j)=>[n,+a[1+j]])));}}
const place=x=>{let m=1e9,o=null;for(const q of rec){const d=(q.x-x.pos[0])**2+(q.y-x.pos[1])**2+(q.z-x.pos[2])**2;if(d<m){m=d;o=q}}return o?[o.spline,Math.sqrt(m)]:[NaN,NaN]};
console.log(`\nTIMES A REAR WHEEL IS OVER ${OVER} ON THE ROAD (joined when under 0.15 s apart; air inside not counted)`);
const ev=[];for(const x of ov){const e=ev[ev.length-1];if(e&&x.i-e[e.length-1].i<=5)e.push(x);else ev.push([x]);}
for(const e of ev){const pk=e.reduce((a,x)=>Math.max(Math.abs(x.turn[2]),Math.abs(x.turn[3]))>Math.max(Math.abs(a.turn[2]),Math.abs(a.turn[3]))?x:a),[s,d]=place(e[0]);
 console.log(`  ${e[0].t.toFixed(2).padStart(6)} s  ${(e.length*dt).toFixed(2)} s long  place ${s.toFixed(4)} (${d.toFixed(1)} m)  ${(e[0].sp*3.6).toFixed(0)}>${(e[e.length-1].sp*3.6).toFixed(0)} km/h  peak RL${f1(pk.turn[2])} RR${f1(pk.turn[3])} FL${f1(pk.turn[0])} FR${f1(pk.turn[1])}  slide at peak${f1(pk.slide)}  most${f1(Math.max(...e.map(x=>Math.abs(x.slide))))}`);}
if(opt('out'))fs.writeFileSync(opt('out'),'t,kmh,FL,FR,RL,RR,slide,steer,loadFL,loadFR,loadRL,loadRR,gap\n'+R.map(x=>[x.t.toFixed(2),(x.sp*3.6).toFixed(0),...x.turn.map(v=>v.toFixed(2)),x.slide.toFixed(1),x.steer.toFixed(1),...x.load.map(v=>v.toFixed(0)),+x.gap].join()).join('\n'));
const big=x=>Math.max(Math.abs(x.turn[2]),Math.abs(x.turn[3]));
console.log(`\npast ${OVER} by, over those frames p50/p90/most:`,[.5,.9,1].map(q=>f1(pc(ov.map(x=>big(x)-OVER),q))).join(''));
for(const s of [30,40,50,60])console.log(`frames with slide over ${s}: ${gnd.filter(x=>Math.abs(x.slide)>s).length}, of them a rear over ${OVER}: ${gnd.filter(x=>Math.abs(x.slide)>s&&big(x)>OVER).length}`);
const split=gnd.filter(x=>Math.abs(x.turn[2]-x.turn[3])>10),lt=split.filter(x=>{const a=Math.abs(x.turn[2])<Math.abs(x.turn[3])?2:3;return x.load[a]<x.load[5-a]});
console.log(`rears over 10 apart: ${split.length} frames (${(100*split.length/gnd.length).toFixed(1)}%), the less turned one carries less in ${lt.length}, nothing in ${split.filter(x=>x.load[2]<1||x.load[3]<1).length}`);
const two=gnd.filter(x=>Math.abs(x.turn[0]+x.turn[1])>10&&Math.abs(x.turn[2]+x.turn[3])>10);
console.log(`front and rear both turned over 5: ${two.length}; to the same side ${two.filter(x=>(x.turn[0]+x.turn[1])*(x.turn[2]+x.turn[3])>0).length}`);
const rate=[];for(const x of gnd)for(const k of [2,3]){const a=R[x.i+3];if(a&&!a.gap)rate.push(Math.abs(a.turn[k]-x.turn[k])/(3*dt))}
console.log('rear turning speed over 0.09 s, deg/s p50/p95/p99:',[.5,.95,.99].map(q=>f1(pc(rate,q))).join(''));
const by=[.5].map(()=>[[0,5],[5,15],[15,30],[30,50],[50,90]].map(([a,z])=>{const S=gnd.filter(x=>Math.abs(x.slide)>=a&&Math.abs(x.slide)<z);return `${a}-${z}: front ${pc(S.map(x=>(Math.abs(x.turn[0])+Math.abs(x.turn[1]))/2),.5).toFixed(1)} rear ${pc(S.map(big),.5).toFixed(1)}`}).join(' | '));
console.log('middle turn by slide:',by.join());
