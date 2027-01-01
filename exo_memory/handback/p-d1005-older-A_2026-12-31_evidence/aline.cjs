// the track's own AI line, one lap of it, as the two files road_row.js takes: profile (a row a metre) and up
const fs=require('fs');const A=fs.readFileSync('track/TRACK_G/LAYOUT_G/ai/fast_lane.ai');const n=A.readInt32LE(4),P=[];for(let i=0;i<n;i++){const o=16+i*20;P.push([0,4,8].map(k=>A.readFloatLE(o+k)))}
const e=16+n*20+4,U=P.map((_,i)=>[9,10,11].map(k=>A.readFloatLE(e+i*72+k*4)));const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// where the second lap comes back onto the first
let j0=0,b=1e9;const a0=800;for(let k=3000;k<n;k++){const d=D(P[k],P[a0]);if(d<b){b=d;j0=k}}const lap=j0-a0;console.log('one lap',lap,'points, shut to',b.toFixed(2),'m');
const Q=[];for(const f of fs.readdirSync('for_bravo/grid')){const t=fs.readFileSync('for_bravo/grid/'+f,'utf8').split('\n').filter(l=>l[0]==='S').map(l=>l.split('\t').map(Number));for(let i=0;i<t.length;i+=25)Q.push([t[i][10],t[i][11],t[i][12],t[i][15],t[i][16],t[i][17]])}
const near=(L,q)=>{let b=1e9,j=0;for(let k=0;k<L.length;k++){const d=D(L[k],q);if(d<b){b=d;j=k}}return[b,j]};
const halves=[P.slice(0,lap),P.slice(lap,lap+lap)],hu=[U.slice(0,lap),U.slice(lap,lap+lap)];
// where the two laps part, which of them he drives
let part=[];for(let i=0;i<lap;i++){const d=near(halves[1],halves[0][i])[0];if(d>3)part.push(i)}console.log('first lap leaves the second at points',part[0],'..',part[part.length-1],part.length);
const R=halves.map(h=>{const r=Q.map(q=>near(h,q)[0]).sort((x,y)=>x-y);return r});R.forEach((r,i)=>console.log('lap',i+1,'his moments: middle',r[r.length>>1].toFixed(1),'9 in 10',r[r.length*.9|0].toFixed(1),'over 15 m',(r.filter(x=>x>15).length/r.length).toFixed(3),'over 30 m',(r.filter(x=>x>30).length/r.length).toFixed(3)));
const best=R[0].filter(x=>x>15).length<=R[1].filter(x=>x>15).length?0:1,L=halves[best],V=hu[best];for(let i=1;i<V.length;i++){const q=V[i][0]*V[i-1][0]+V[i][1]*V[i-1][1]+V[i][2]*V[i-1][2];if(q<0)V[i]=V[i].map(v=>-v)}let flips=0;for(let i=1;i<V.length;i++)if(V[i][0]*V[i-1][0]+V[i][1]*V[i-1][1]+V[i][2]*V[i-1][2]<.5)flips++;
const s=[0];for(let i=1;i<=L.length;i++)s.push(s[i-1]+D(L[i%L.length],L[i-1]));const T=s[L.length],N=Math.round(T),out=[],up=['rows '+N];let k=0;for(let r=0;r<N;r++){const x=r/N*T;while(s[k+1]<x)k++;const w=(x-s[k])/Math.max(1e-9,s[k+1]-s[k]),m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*w);const p=m(L[k],L[(k+1)%L.length]);let u=m(V[k],V[(k+1)%L.length]);const l=Math.hypot(...u);u=u.map(v=>v/l);out.push([r,...p.map(v=>v.toFixed(3)),'400.0','0.0','900.0',0,1].join());up.push([r,...u.map(v=>v.toFixed(6))].join())}
fs.writeFileSync('ai_profile.csv','s_m,x,y,z,speed_kmh,floor_kmh,ceiling_kmh,air,holds\n'+out.join('\n')+'\n');fs.writeFileSync('ai_up.csv',up.join('\n')+'\n');
let tn=0;for(let i=2;i<L.length-2;i++){const a=L[i].map((v,k)=>v-L[i-2][k]),c=L[i+2].map((v,k)=>v-L[i][k]);const q=(a[0]*c[0]+a[1]*c[1]+a[2]*c[2])/Math.hypot(...a)/Math.hypot(...c);tn=Math.max(tn,Math.acos(Math.min(1,q))*57.3)}
console.log('took lap',best+1,'length',T.toFixed(0),'m; normals that leap',flips,'; sharpest turn in 3 m',tn.toFixed(0),'degrees; normals pointing down',V.filter(u=>u[1]<0).length);
