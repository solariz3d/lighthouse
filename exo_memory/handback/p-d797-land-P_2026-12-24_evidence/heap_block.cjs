const {ROAD,N,at,arch,land}=require('C:/consonance-scratch/b-d797-out/rig.cjs'),{p,y,s}=ROAD,a=N.at;
(async()=>{const L=await import('file:///C:/consonance-scratch/c-d797-view/app/home/world/areas/circuit_view/layout.js'),PL=require('C:/consonance-scratch/c-d797-view/app/home/world/areas/plan.js'),P=PL.BESIDE.circuit_view;
const idx=m=>{let b=0;for(let i=0;i<s.length;i++)if(Math.abs(s[i]-m)<Math.abs(s[b]-m))b=i;return b};
const near=(x,z,i0,i1)=>{let d=1e9,k=i0;for(let i=i0;i<=i1;i++){const e=Math.hypot(p[i][0]-x,p[i][1]-z);if(e<d){d=e;k=i}}return[d,k]};
const e0=idx(s[a.up]+10),e1=idx(s[a.low]-28),u0=idx(s[a.up]-60),u1=idx(s[a.up]+20);
const pad=(g)=>(x,z)=>{const h=g(x,z),[u,v]=PL.toLocal(P,x,z);return Math.abs(u-L.PAD.x)<L.PAD.w/2+2&&Math.abs(v-L.PAD.z)<L.PAD.d/2+2?Math.min(h,55.7):h};
const cap=(x,z)=>{const g=at(x,z),r=Math.hypot(x+1480,z+6480);if(r<58||r>190)return g;const[d,i]=near(x,z,e0,e1);if(d<11||near(x,z,u0,u1)[0]<34)return g;return Math.min(g,Math.max(land.at(x,z),y[i]-.4-(d-11)*4))};
for(const[x,z]of[[-1508,-6536]]){const[d,i]=near(x,z,e0,e1);console.log('at',x,z,'B',at(x,z).toFixed(1),'today',land.at(x,z).toFixed(1),'ledge',y[i].toFixed(1),'m out',d.toFixed(1),'capped',cap(x,z).toFixed(1));}
let over=0,area=0,most=[0];for(let x=-1680;x<=-1280;x+=2)for(let z=-6680;z<=-6280;z+=2){const q=at(x,z)-cap(x,z);if(q>.5){area+=4;over+=q*4;if(q>most[0])most=[q,x,z]}}console.log('heap over the cap: area m2',area,'volume m3',over.toFixed(0),'most',most.map(v=>+v.toFixed(1)));
const A=arch.position,I=arch.index,T=[];const pt=i=>[A[3*i]+a.x,A[3*i+1]+a.under,A[3*i+2]+a.z];if(I)for(let i=0;i<I.length;i+=3)T.push([pt(I[i]),pt(I[i+1]),pt(I[i+2])]);else console.log('no index',Object.keys(arch));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const hit=(o,d)=>{for(const[a,b,c]of T){const e=sub(b,a),f=sub(c,a),h=X(d,f),k=dot(e,h);if(Math.abs(k)<1e-9)continue;const q0=sub(o,a),u=dot(q0,h)/k;if(u<0||u>1)continue;const q=X(q0,e),v=dot(d,q)/k;if(v<0||u+v>1)continue;const t=dot(f,q)/k;if(t>.01&&t<.985)return true}return false};
const los=(g,e,c)=>{const d=sub(c,e),n=Math.ceil(Math.hypot(...d));for(let i=6;i<n-3;i++){const t=i/n;if(g(e[0]+d[0]*t,e[2]+d[2]*t)>e[1]+d[1]*t)return false}return !hit(e,d)};
const parts=[[s[a.up]-60,s[a.up]+11],[s[a.up]+10,s[a.low]-14],[s[a.low]-13,s[a.low]+40]];
const share=(g,e)=>parts.map(([m0,m1])=>{let v=0,n=0;for(let i=idx(m0);i<=idx(m1);i++){n++;if(los(g,e,[p[i][0],y[i]+1,p[i][1]]))v++}return(100*v/n).toFixed(0).padStart(4)}).join('');
const G=pad(at),bl=new Map();for(const i of[0,6,11]){const[x,h,z]=L.eye(L.END*.95,i),[Xw,Zw]=PL.toWorld(P,x,z),e=[Xw,56+h,Zw];
for(let k=idx(parts[2][0]);k<=idx(parts[2][1]);k++){const c=[p[k][0],y[k]+1,p[k][1]],d=sub(c,e),n=Math.ceil(Math.hypot(...d));for(let j=6;j<n-3;j++){const t=j/n,X0=e[0]+d[0]*t,Z0=e[2]+d[2]*t,o=G(X0,Z0)-(e[1]+d[1]*t);if(o>0){const key=Math.round(X0/6)*6+','+Math.round(Z0/6)*6,b=bl.get(key)||{n:0,o:0};b.n++;b.o=Math.max(b.o,o);bl.set(key,b)}}}}
for(const[k,b]of[...bl].sort((a,b)=>b[1].n-a[1].n).slice(0,14)){const[x,z]=k.split(',').map(Number),[d,i]=near(x,z,e0,e1);console.log(k,'samples',b.n,'over the sight line by up to',b.o.toFixed(1),'| B',at(x,z).toFixed(1),'today',land.at(x,z).toFixed(1),'capped',cap(x,z).toFixed(1),'ledge',y[i].toFixed(1),d.toFixed(0)+' m out, rho',Math.hypot(x+1480,z+6480).toFixed(0))}
const xs=[...bl.keys()].map(k=>k.split(',').map(Number));
for(const R of[8,14,20,26,34]){const loc=(x,z)=>xs.some(q=>Math.hypot(q[0]-x,q[1]-z)<R)?cap(x,z):at(x,z);let vol=0;for(let x=-1680;x<=-1280;x+=2)for(let z=-6680;z<=-6280;z+=2)vol+=4*(at(x,z)-loc(x,z));
const r=[0,6,11].map(i=>{const[x,h,z]=L.eye(L.END*.95,i),[Xw,Zw]=PL.toWorld(P,x,z);return share(pad(loc),[Xw,56+h,Zw])});console.log('cap only within',R,'m of what blocks: cut',vol.toFixed(0),'m3; south rows 1, 7, 12:',r.join(' |'))}
})().catch(e=>{console.error(e);process.exit(1)});
