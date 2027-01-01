// the coach's line on a road: may leave the true middle by SIDE m to bend less (the rule of driver/lines/roadline.js, everywhere on the lap), and keeps to the middle round a gap.
//   node ease.cjs <folder with road file and line/> <id> <out folder>
const fs=require('fs'),path=require('path'),M=require('C:/consonance-scratch/l-one/driver/one/road.js'),room=require('C:/consonance-scratch/l-one/driver/race/room.js');const SIDE=2.5,KEEP=4.5,GAP=60,E=4;
const [,,dir,id,out]=process.argv,r=M.load(dir,id),f=(d,x)=>path.join(d,'line',`t180_${x}_${id}.csv`),R=M.frames(room.readLine(f(dir,'profile'),f(dir,'up'))),n=R.length,m=Math.floor(n/E);
const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
const air=k=>R[((k%n)+n)%n].air,S=[];for(let k=0;k<m;k++){const q=R[k*E];let near=false;for(let j=-GAP;j<=GAP;j+=2)if(air(k*E+j))near=true;const p=r.places[Math.min(k,r.places.length-1)];S.push({p:q.p,L:q.L,lo:near?0:Math.min(0,Math.max(-SIDE,p.right+KEEP)),hi:near?0:Math.max(0,Math.min(SIDE,p.left-KEEP)),d:0})}
const w=k=>((k%m)+m)%m,P=k=>{const s=S[w(k)];return add(s.p,s.L,s.d)};
// Gauss and Seidel over the sum of the squared second differences, each offset held in its room
for(let it=0;it<4000;it++)for(let k=0;k<m;k++){const s=S[k];if(s.lo===s.hi)continue;const a=P(k-2),b=P(k-1),c=P(k+1),e=P(k+2),base=s.p;let g=0;for(let i=0;i<3;i++)g+=s.L[i]*(-a[i]+4*b[i]+4*c[i]-e[i]-6*base[i]);s.d=Math.max(s.lo,Math.min(s.hi,s.d+1.4*(g/6-s.d)))}
// a smooth way between the stations, the road's own height and lean under it, then rows of 1 m
const B=(t,i)=>{const t2=t*t,t3=t2*t;return[(1-3*t+3*t2-t3)/6,(4-6*t2+3*t3)/6,(1+3*t+3*t2-3*t3)/6,t3/6][i]},dAt=x=>{const k=Math.floor(x/E),t=x/E-k;let d=0;for(let i=0;i<4;i++)d+=B(t,i)*S[w(k-1+i)].d;return d};
const rows=R.map((q,k)=>{if(q.air)return{p:q.p,air:1};const d=dAt(k),h=r.at(k,d)[7],s=(r.at(k,d+.9)[7]-r.at(k,d-.9)[7])/1.8;return{p:add(add(q.p,q.L,d),q.U,h),air:0,s:unit(add(q.L,q.U,s))}});
const len=rows.map((q,k)=>Math.hypot(...add(rows[(k+1)%n].p,q.p,-1))),lap=len.reduce((a,b)=>a+b,0),N=Math.round(lap),pr=[],up=[];let i=0,at=0;
for(let k=0;k<N;k++){const want=k*lap/N;while(at+len[i]<want&&i<n-1){at+=len[i];i++}const a=rows[i],b=rows[(i+1)%n],t=(want-at)/len[i],p=add(a.p.map(x=>x*(1-t)),b.p,t),fly=a.air||b.air&&t>0;pr.push([k,...p.map(x=>x.toFixed(4)),300,0,300,fly?1:0,1].join(','));
 if(!fly){const c=rows[(i-1+n)%n],e=rows[(i+2)%n],T=unit(add((e.air?b:e).p,(c.air?a:c).p,-1)),l=b.s?unit(add(a.s.map(x=>x*(1-t)),b.s,t)):a.s,U=unit([T[1]*l[2]-T[2]*l[1],T[2]*l[0]-T[0]*l[2],T[0]*l[1]-T[1]*l[0]]);up.push([k+1,...U.map(x=>x.toFixed(6))].join(','))}}
fs.mkdirSync(path.join(out,'line'),{recursive:true});fs.writeFileSync(f(out,'profile'),['s_m,x,y,z,speed_kmh,floor_kmh,ceiling_kmh,air,holds',...pr].join('\n')+'\n');fs.writeFileSync(f(out,'up'),[`rows ${N}`,...up].join('\n')+'\n');
const o=S.map(s=>Math.abs(s.d)).sort((a,b)=>a-b);console.log(N,'rows; beside the middle',o[m>>1].toFixed(2),'in the middle case,',o[m-1].toFixed(2),'most; signs of up:',Math.min(...up.map(l=>+l.split(',')[2])).toFixed(2),'lowest up y; old',Math.min(...R.filter(q=>q.U).map(q=>q.U[1])).toFixed(2));
