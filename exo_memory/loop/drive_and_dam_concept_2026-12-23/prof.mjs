import fs from 'fs';const B='./src/app/home/world/';const land=await import(B+'outside/land.js');const D=Math.PI/180;
const old=fs.readFileSync(B+'outside/land.bin'),q=0.0075/land.H_STEP;
for(const m of ['now','H','A','S']){const f=m==='now'?old:fs.readFileSync(`t/land_${m}.bin`);const L=land.parseLand(f.buffer.slice(f.byteOffset,f.byteOffset+f.length),[]);const k=m==='now'?q:1;const at=(x,z)=>(L.at(x,z)+40)*k-40;
const X=(d,s)=>[d*Math.cos(60*D)+s*Math.cos(150*D),d*Math.sin(60*D)+s*Math.sin(150*D)];
let ang=[],tops=[];for(let b=-180;b<180;b+=1.5){let a=0,t=0;for(let r=1000;r<4200;r+=15){const h=at(r*Math.cos(b*D),r*Math.sin(b*D));a=Math.max(a,(h-10)/r);t=Math.max(t,h)}ang.push(Math.atan(a)/D);tops.push(t)}ang.sort((a,b)=>a-b);tops.sort((a,b)=>a-b);
let steep=0,n=0,top=0,rock=0;for(let i=0;i<60000;i++){const x=((i*0.7548776662)%1-.5)*9000,z=((i*0.5698402910)%1-.5)*9000,h=at(x,z);if(h<60)continue;rock++;const s=Math.hypot(at(x+4,z)-h,at(x,z+4)-h)/4;if(s>1.2)steep++;if(s<.35&&h>tops[Math.floor(tops.length*.5)]*.8)top++}
console.log('\n'+m,'| rock skyline from the hub, degrees up: middle',ang[ang.length>>1].toFixed(1),'top',ang.at(-1).toFixed(1),'| height: middle',tops[tops.length>>1].toFixed(0),'top',tops.at(-1).toFixed(0),'| of the rock: cliff',(100*steep/rock).toFixed(0)+'%','flat top',(100*top/rock).toFixed(0)+'%');
console.log('  across the dam 2750:',[-400,-300,-260,-220,-180,-140,-110,-80,0,80,110,140,180,220,260,300,400].map(s=>s+':'+at(...X(2750,s)).toFixed(0)).join(' '));}
