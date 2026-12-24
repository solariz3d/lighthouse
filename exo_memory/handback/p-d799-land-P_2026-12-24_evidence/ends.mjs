
const N=await import('file:///C:/consonance-scratch/p-d799-land/app/home/world/outside/network.js');
const w=['the north-east road','to the spur road','to the north rim','the spur road','the north rim','the north descent','over the river','the high round','drift track, way in'];
for(const n of w){const r=N.ROADS.find(q=>q.name===n);if(!r)continue;for(const [e,i] of [['start',0],['end',r.p.length-1]]){const p=r.p[i];let b=[1e9];for(const o of N.ROADS){if(o===r)continue;for(let k=1;k<o.p.length;k++){const A=o.p[k-1],B=o.p[k],dx=B[0]-A[0],dz=B[1]-A[1],t=Math.min(1,Math.max(0,((p[0]-A[0])*dx+(p[1]-A[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(p[0]-A[0]-t*dx,p[1]-A[1]-t*dz);if(d<b[0])b=[d,o.name,o.y?o.y[k-1]+t*(o.y[k]-o.y[k-1]):null];}}
 console.log(`${n}, ${e} ${p.map(Math.round)} y ${r.y[i].toFixed(1)}: ${b[1]}, ${b[0].toFixed(1)} m from its middle, height there ${b[2]===null?'none of its own':b[2].toFixed(1)}`);}}
