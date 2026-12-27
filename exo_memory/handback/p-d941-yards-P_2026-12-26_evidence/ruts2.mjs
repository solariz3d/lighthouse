import url from 'url'; import fs from 'fs';
const W='file:///C:/consonance-scratch/p-d805-yard/app/home/world/'; const [Y,N,P]=await Promise.all(['hub/roads_yards.js','outside/network.js','areas/plan.js'].map(f=>import(W+f)));
for (const name of ['station town','drive-in']) { const f=N.FLATS.find(q=>q.name===name), r=N.ROADS.find(q=>q.name==='rim road'), m=Y.yardOf({yard:Y.YARDS[name],place:f,road:r,land:{at:()=>f.y,normalAt:()=>[0,1,0]}});
 const lp=r.p.map(q=>P.toLocal(f,...q)).filter(q=>Math.abs(q[0])<130&&Math.abs(q[1])<200); console.log(name,f.w,f.d,'road',lp.filter((_,i)=>i%4==0).map(q=>q.map(v=>v.toFixed(0)).join()).join(' '));
 // map: v value on a grid
 const c=new Map(); let zs=[1e9,-1e9]; for(let i=0;i<m.position.length/3;i++){const x=m.position[3*i],z=m.position[3*i+2],v=Math.abs(m.road[4*i]); c.set(Math.round(x/2.5)+','+Math.round(z/2.5),v);}
 const ks=[...c.keys()].map(k=>k.split(',').map(Number)), far=name==='drive-in'?[-116/2.5,12/2.5]:[45/2.5,100/2.5];
 for(let z=Math.round(far[0]);z<=far[1];z++){let l='';for(let x=-32;x<=32;x++){const v=c.get(x+','+z);l+=v===undefined?' ':v<1?'#':v<2.6?'.':v<9?'-':'~';}console.log(String(Math.round(z*2.5)).padStart(5),l);} }
