// every 400 m of the south road from the seat, on and back by turns, and both ways through each hairpin -> eyes_1.json, eyes_2.json
import * as N from 'file:///C:/consonance-scratch/b-d812-begin/app/home/world/outside/network.js'; import fs from 'fs';
const NAMES={a:'the rim loop, south',b:'the rim loop, south to the gap',c:'the rim loop, south past the gap',e:'the loop at the edge'}, out={};
for(const [k,name] of Object.entries(NAMES)){const R=N.ROADS.find(r=>r.name===name),s=N.runs(R.p),L=s.at(-1),put=(m,back,ahead=60)=>{m=Math.round(Math.min(L-5,Math.max(5,m)));const room=Math.floor(back?m:L-m)-2;ahead=Math.min(ahead,room);if(ahead<8)return;const id=`${k}${String(m).padStart(5,'0')}${back?'b':''}`;out[id]=`${name} @ ${m}${back?' back':''} ahead ${ahead}`;};
 let back=false;for(let m=60;m<L-40;m+=400){put(m,back);back=!back;} put(L-40,false);
 const h=R.p.slice(1).map((q,i)=>Math.atan2(q[1]-R.p[i][1],q[0]-R.p[i][0])),t=h.map((v,i)=>{let d=0;for(let j=i+1;j<h.length&&s[j]-s[i]<150;j++){let e=h[j]-h[j-1];e=Math.atan2(Math.sin(e),Math.cos(e));d+=e;}return Math.abs(d);});
 let hp=[];for(let i=0;i<t.length;i++){if(t[i]<2.3)continue;let j=i;while(j<t.length&&t[j]>=2.3)j++;const mid=(s[i]+s[j-1])/2+75;hp.push(mid);i=j;}
 for(const m of hp){put(m-55,false,30);put(m+55,true,30);} console.log(name,L.toFixed(0),'hairpins at',hp.map(v=>v.toFixed(0)).join(' '));}
const K=Object.keys(out).sort(),half=Math.ceil(K.length/2);fs.writeFileSync('eyes_1.json',JSON.stringify(Object.fromEntries(K.slice(0,half).map(k=>[k,out[k]])),null,1));fs.writeFileSync('eyes_2.json',JSON.stringify(Object.fromEntries(K.slice(half).map(k=>[k,out[k]])),null,1));console.log(K.length);
