import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; const U=(p)=>pathToFileURL('C:/consonance-scratch/c-l406-east/app/home/world/'+p).href;
const P=await import(U('areas/plan.js')),{curve}=await import(U('outside/network.js')),L=await import(U('areas/links.js')); const D=P.AREAS.dam,deg=180/Math.PI,f=v=>+v.toFixed(1);
const old=curve([[1195,2182],...[[44,-290],[40,0],[40,300]].map(([x,z])=>P.toWorld(P.AREAS.farms,x,z)),P.polar(63.5,1200),P.polar(52.5,690),P.polar(46,136),P.polar(42,74)],24);
const open=curve([[1262,1078],[1000,850],[640,520],[290,215],P.polar(43,136),P.polar(42,74)],24);
const rock=[[1330,2090],[1420,1800],[1400,1400],[1262,1078]];
fs.writeFileSync('C:/consonance-scratch/lib-l406/course/lines.json',JSON.stringify({A_today:old,new_open:open,new_rock:rock}));
let s=0;for(let i=1;i<open.length;i++)s+=Math.hypot(open[i][0]-open[i-1][0],open[i][1]-open[i-1][1]); let t=0;for(let i=1;i<rock.length;i++)t+=Math.hypot(rock[i][0]-rock[i-1][0],rock[i][1]-rock[i-1][1]); let o=0;for(let i=1;i<old.length;i++)o+=Math.hypot(old[i][0]-old[i-1][0],old[i][1]-old[i-1][1]);
console.log('open arches m',f(s),'in rock m',f(t),'column 3 arches m',f(o));
const loop=[-107,412]; for(const [n,ex,ez] of [['gate',-14,54],['middle',0,0],['far roof',-55,-30],['west roof',50,-20],['drive half way',-60,230],['circle by the loop',...loop]]){const da=Math.atan2(D.z-ez,D.x-ex)*deg,half=Math.atan2(D.footprint.w/2,Math.hypot(D.x-ex,D.z-ez))*deg; const c=(q)=>{let m=99;for(const [x,z] of q){const r=Math.hypot(x-ex,z-ez),a=Math.atan2(z-ez,x-ex)*deg;let d=Math.abs(((a-da+540)%360)-180)-half-Math.atan2(4,r)*deg; m=Math.min(m,d)}return f(m)}; console.log(n,'dam half width',f(half),'deg; gap between dam and nearest arch: new',c(open),'column 3',c(old));}
