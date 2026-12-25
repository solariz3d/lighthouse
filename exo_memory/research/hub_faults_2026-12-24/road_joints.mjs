// node road_joints.mjs <a T-180 checkout>: every road with a sharp point in it, and every two roads that meet end to end at an angle. Plan view only: not heights, widths, or a road that ends at another's side
import { pathToFileURL } from 'node:url'; import path from 'node:path';
const m = await import(pathToFileURL(path.join(process.argv[2], 'app/home/world/outside/network.js')).href);
const R=m.ROADS;console.log(R.length,'roads');
const ang=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];const d=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1);return Math.acos(Math.max(-1,Math.min(1,d)))*180/Math.PI};
const pt=q=>[q[0],q[q.length>2?q.length-1:1]];
for(const r of R){const p=r.p;let w=0,at=null;for(let i=1;i<p.length-1;i++){const a=ang(p[i-1],p[i],p[i+1]);if(a>w){w=a;at=p[i]}}if(w>12)console.log('KINK IN',r.name,'|',w.toFixed(0),'deg at',at.slice(0,2).map(x=>x.toFixed(0)).join(','),'w',r.w,'dark',!!r.dark)}
// ends that meet end to end at an angle
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){for(const ei of [0,1])for(const ej of [0,1]){const A=R[i].p,B=R[j].p;if(R[i].closed||R[j].closed||A.length<2||B.length<2)continue;const a=ei?A.at(-1):A[0],a1=ei?A.at(-2):A[1],b=ej?B.at(-1):B[0],b1=ej?B.at(-2):B[1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<3){const t=ang(a1,a,b1);if(t>4)console.log('JOINT',R[i].name,'+',R[j].name,'|',t.toFixed(0),'deg at',a.slice(0,2).map(x=>x.toFixed(0)).join(','),'w',R[i].w,R[j].w)}}}
