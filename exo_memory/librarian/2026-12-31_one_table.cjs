// Every drive of his on this machine in ONE shape. Reads his files, writes only into ./data. node one_table.cjs
const fs=require('fs'),path=require('path');const A=require('C:/Users/zackn/blackbox/ui/acreplay.js');
const OUT=path.join(__dirname,'data');fs.mkdirSync(OUT,{recursive:true});
const L='C:/consonance-scratch/e-l418-out/';
const ROAD={thunderhead_raceway:L+'drive8/car/line/X_thunderhead_raceway__no_dogbowls.csv',sakura_speedway:L+'drive7/car/line/X_sakura_speedway.csv',centrifuge:L+'drive9/car/line/X_centrifuge.csv'};
const roads={};
function road(track){ if(!(track in ROAD))return null; if(roads[track])return roads[track];
 const p=fs.readFileSync(ROAD[track].replace('X_','t180_profile_'),'utf8').trim().split('\n').slice(1).map(l=>l.split(',').map(Number));
 const u=fs.readFileSync(ROAD[track].replace('X_','t180_up_'),'utf8').trim().split('\n').slice(1).map(l=>l.split(',').map(Number)).filter(q=>q.length>=4&&q.every(isFinite));
 const n=p.length,g=new Map();p.forEach((q,i)=>{const k=[1,2,3].map(j=>Math.floor(q[j]/20)).join();(g.get(k)||g.set(k,[]).get(k)).push(i)});
 // the up file names its row in the first column and leaves some rows out: each row takes the nearest one named
 const U=new Array(n);let miss=0;for(const q of u)if(q[0]>=0&&q[0]<n)U[q[0]]=q;const first=u[0];let c=null,far=0,gap=0;for(let i=0;i<n;i++){if(U[i]){c=U[i];gap=0}else{miss++;gap++;far=Math.max(far,gap);U[i]=c||first}}
 console.log('road',track,'rows',n,'without a lean of their own',miss,'longest gap',far);
 return roads[track]={p,u:U,n,g}}
function place(R,x,y,z,last){let best=1e9,b=-1;const d=i=>{const q=R.p[i];return(q[1]-x)**2+(q[2]-y)**2+(q[3]-z)**2};
 if(last>=0)for(let k=-60;k<=260;k++){const i=(last+k+R.n)%R.n,e=d(i);if(e<best){best=e;b=i}}
 if(b<0||best>400){best=1e9;b=-1;const c=[x,y,z].map(v=>Math.floor(v/20));for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)for(const q of R.g.get([c[0]+i,c[1]+j,c[2]+k].join())||[]){const e=d(q);if(e<best){best=e;b=q}}}
 return best<=1600?b:-1}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>{const l=len(a);return l>1e-9?mul(a,1/l):a};
const f=(v,k)=>v===undefined||v===null||!isFinite(v)?'':(+v).toFixed(k);
const COLS='t,lap_ms,x,y,z,kmh,slide,turn_g,hold_g,press_g,lean,gas,brake,steer,gear,rpm,over,row,off,nx,ny,nz,ux,uy,uz';
const index=[];
// S: [{t,p,n?,u?,gas,brake,steer,gear,rpm,over,lap}]
function write(name,src,car,track,S,half,note,laps){
 const R=road(track),N=S.length;let last=-1,rowOk=0;const out=[COLS];let km=0,mx=0,flat=0,thrown=0,mv=0;
 for(let i=0;i<N;i++){const s=S[i],a=S[Math.max(0,i-half)],b=S[Math.min(N-1,i+half)];
  let v=b.t>a.t?mul(sub(b.p,a.p),1/(b.t-a.t)):[0,0,0];const sp=len(v);const jump=i&&len(sub(s.p,S[i-1].p))>Math.max(25,250*(s.t-S[i-1].t)*1.5);
  let r=-1,off=NaN,u=s.u;if(R){r=place(R,...s.p,jump?-1:last);last=r;if(r>=0){rowOk++;const U=R.u[Math.min(r,R.u.length-1)].slice(1,4),P=R.p[r].slice(1,4),Q=R.p[(r+2)%R.n].slice(1,4),lf=unit(cross(U,sub(Q,P)));off=dot(sub(s.p,P),lf);if(!u&&U.length===3)u=U}}
  let sl=NaN,tg=NaN,hg=NaN,pg=NaN,lean=NaN;const h2=Math.max(half,1),i0=i-h2,i1=i+h2;
  if(u){lean=Math.acos(Math.max(-1,Math.min(1,u[1])))*57.29578;
   if(i0>=0&&i1<N&&S[i1].t>s.t&&s.t>S[i0].t){const v0=mul(sub(s.p,S[i0].p),1/(s.t-S[i0].t)),v1=mul(sub(S[i1].p,s.p),1/(S[i1].t-s.t)),ac=mul(sub(v1,v0),2/(S[i1].t-S[i0].t));const left=unit(cross(u,v));if(sp>5&&len(ac)<400){tg=dot(ac,left)/9.81;hg=tg+left[1];pg=(dot(ac,u)+9.81*u[1])/9.81}}
   if(s.n&&sp>8){const w=unit(sub(v,mul(u,dot(v,u)))),n=unit(sub(s.n,mul(u,dot(s.n,u))));sl=Math.atan2(dot(cross(w,n),u),dot(w,n))*57.29578}}
  if(!jump&&i)km+=len(sub(s.p,S[i-1].p))/1000;const kmh=sp*3.6;if(!jump&&kmh<1200)mx=Math.max(mx,kmh);if(kmh>100){mv++;if(s.gas>0.9)flat++;if(Math.abs(sl)>20)thrown++}
  out.push([f(s.t,3),s.lap??'',f(s.p[0],3),f(s.p[1],3),f(s.p[2],3),f(kmh,1),f(sl,1),f(tg,2),f(hg,2),f(pg,2),f(lean,1),f(s.gas,3),f(s.brake,3),f(s.steer,1),s.gear??'',f(s.rpm,0),s.over??'',r>=0?r:'',f(off,2),...(s.n||[NaN,NaN,NaN]).map(q=>f(q,4)),...(u||[NaN,NaN,NaN]).map(q=>f(q,4))].join('\t'))}
 out[0]=COLS.split(',').join('\t');fs.writeFileSync(path.join(OUT,name+'.tsv'),out.join('\n')+'\n');
 index.push([name+'.tsv',car,track,N,(S[N-1].t-S[0].t).toFixed(0),km.toFixed(1),mx.toFixed(0),(flat/Math.max(1,mv)).toFixed(2),S.some(s=>s.n)?(thrown/Math.max(1,mv)).toFixed(2):'no nose',R?(rowOk/N).toFixed(2):'no road',(laps||[]).join(' '),note,src].join('\t'))}
function replay(file,name,car,note,ci=0){const b=fs.readFileSync(file),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),dv=new DataView(ab);const r=A.parseReplay(ab),c=r.cars[ci],e=A.extractCar(r,ci);
 const half=o=>{const h=dv.getUint16(o,true),s=h>>15?-1:1,x=h>>10&31,q=h&1023;return x===31?NaN:s*(x?Math.pow(2,x-15)*(1+q/1024):Math.pow(2,-14)*q/1024)};
 const S=[];for(let i=0;i<e.N-1;i++){const o=c.posOff+i*c.stride;S.push({t:i*e.dt,p:[e.pos[3*i],e.pos[3*i+1],e.pos[3*i+2]],n:e.wheelsOk[i]?[e.fwd[3*i],e.fwd[3*i+1],e.fwd[3*i+2]]:null,u:e.wheelsOk[i]?[e.nrm[3*i],e.nrm[3*i+1],e.nrm[3*i+2]]:null,gas:dv.getUint8(o+244)/255,brake:dv.getUint8(o+245)/255,steer:half(o+212),rpm:half(o+170),gear:dv.getUint8(o+234)-1,lap:dv.getUint32(o+220,true)})}
 write(name,file,car,r.track,S,Math.max(2,Math.round(0.06/e.dt)),note,e.laps.map(l=>(l.timeMs/1000).toFixed(3)));return S}
function rec(file,name,car,note){const S=[];let C=null,track='';for(const l of fs.readFileSync(file,'utf8').split('\n')){const q=l.replace(/\r$/,'').split('\t');if(q[0]==='H'){if(q[1]==='cols_S')C=q[2].split(',');if(q[1]==='track')track=q[2];continue}if(q[0]!=='S'||!C)continue;const g=k=>{const i=C.indexOf(k);return i<0||q[i+1]===undefined?undefined:+q[i+1]};const t=g('t');if(S.length&&t<=S[S.length-1].t)continue;const btn=g('btn');S.push({t,p:[g('x'),g('y'),g('z')],n:g('lx')===undefined?null:[g('lx'),g('ly'),g('lz')],gas:g('gas'),brake:g('brake'),steer:g('steer'),gear:g('gear'),rpm:g('rpm'),over:car==='new'?(btn&32?1:0):undefined,lap:g('lap_ms')})}
 if(S.length<20)return null;const dt=(S[S.length-1].t-S[0].t)/S.length;write(name,file,car,track,S,Math.max(1,Math.round(0.06/dt)),note);return S}
const D='C:/Users/zackn/OneDrive/Documents/Assetto Corsa/',K='C:/consonance-scratch/lib-kept-2026-12-23/';let bad=[];
const go=(fn,...a)=>{try{return fn(...a)}catch(e){bad.push(path.basename(a[0])+': '+e.message.slice(0,90));return null}};
const which=process.argv[2]||'all';
if(which==='all'||which==='rep'){
 const a=go(replay,D+'replay/AC_301226-044656_O_ohyeah2389_t180_mach6_thunderhead_raceway_no_dogbowls.acreplay','new_replay_thunderhead_101.218','new','his 101.2 s lap whole, 12-30');
 for(const x of fs.readdirSync(D+'replay')){if(!/t180_mach6|^centrifuge/.test(x)||/301226|hazenloop|nordic|051226-035245/.test(x))continue;go(replay,D+'replay/'+x,'old_replay_'+x.replace(/ohyeah2389_t180_mach6_|\.acreplay|AC_|ohyeah2389_/g,'').replace(/[^\w.-]/g,'_').slice(0,60),'old','Documents')}
 for(const x of fs.readdirSync(K+'replays')){if(!/__his_|his-records/.test(x)||/240826-104551/.test(x))continue;go(replay,K+'replays/'+x,'old_replay_kept_'+x.replace(/\.acreplay|ohyeah2389_t180_mach6_/g,'').replace(/[^\w.-]/g,'_').slice(0,60),'old','kept from December')}
}
if(which==='all'||which==='new')for(const x of fs.readdirSync('C:/consonance-scratch/lib-s125/his_1230').filter(x=>/\.tsv$/.test(x)).sort())go(rec,'C:/consonance-scratch/lib-s125/his_1230/'+x,'new_'+x.slice(0,17)+'_thunderhead','new','recorder, nose and override');
if(which==='all'||which==='old'){
 for(const x of fs.readdirSync(K+'his-records-d697/jump_practice').filter(x=>/\.tsv$/.test(x)).sort())go(rec,K+'his-records-d697/jump_practice/'+x,'old_'+x.slice(0,17)+'_'+x.slice(18,28),'old','recorder, no nose, no override');
 for(const x of fs.readdirSync(D+'jump_practice').filter(x=>/^2026-12-05.*thunderhead.*\.tsv$/.test(x)).sort())go(rec,D+'jump_practice/'+x,'old_'+x.slice(0,17)+'_thunderhead','old','recorder, no nose, no override')}
fs.writeFileSync(path.join(OUT,'INDEX_'+which+'.tsv'),['file','car','track','rows','seconds','km','top_kmh','foot_flat','nose_over_20','on_our_road','laps_s','what','from'].join('\t')+'\n'+index.join('\n')+'\n');
console.log(which,'drives',index.length,'km',index.reduce((a,q)=>a+ +q.split('\t')[5],0).toFixed(0),'\nnot read:',bad.join(' | ')||'none');
