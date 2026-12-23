// for a road up a slope of about 33 degrees to a lookout: which rims see the hub, and what else is in the picture
import fs from 'fs';const B='./src/app/home/world/';const land=await import(B+'outside/land.js'),{AREAS}=await import(B+'areas/plan.js');const D=Math.PI/180;
const f=fs.readFileSync(B+'outside/land.bin'),L=land.parseLand(f.buffer.slice(f.byteOffset,f.byteOffset+f.length),[]),k=.0075/land.H_STEP,at=(x,z)=>(L.at(x,z)+40)*k-40;
const see=(x,z,y,X,Z,Y)=>{const R=Math.hypot(X-x,Z-z);for(let s=30;s<R-60;s+=15){const t=s/R;if(at(x+(X-x)*t,z+(Z-z)*t)>y+(Y-y)*t)return false}return true};
const T={hub:[0,0,18],dam:[AREAS.dam.x,AREAS.dam.z,110],river:[334,-20,2],stand:[AREAS.grandstand.x,AREAS.grandstand.z,30],tower:[AREAS.solartower.x,AREAS.solartower.z,120],base:[AREAS.base.x,AREAS.base.z,10],nuclear:[AREAS.nuclear.x,AREAS.nuclear.z,90],farm:[AREAS.solarfarm.x,AREAS.solarfarm.z,20]};
const c=[];for(let b=-180;b<180;b+=1.5)for(let r=1550;r<3300;r+=24){const x=r*Math.cos(b*D),z=r*Math.sin(b*D),y=at(x,z);if(y<150)continue;
 let lo=1e9,hi=-1e9;for(let u=0;u<=90;u+=18)for(let w=-40;w<=40;w+=20){const q=at(x+u*Math.cos(b*D)-w*Math.sin(b*D),z+u*Math.sin(b*D)+w*Math.cos(b*D));lo=Math.min(lo,q);hi=Math.max(hi,q)}if(hi-lo>14)continue;
 // the fall in front of it, toward the hub: how far to the floor, and how much a 33 degree slope would have to fill
 let run=0,fill=0,foot=0;const g=Math.tan(33*D);for(let s=20;s<620;s+=20){const q=at((r-s)*Math.cos(b*D),(r-s)*Math.sin(b*D));fill+=Math.max(0,(y-s*g)-q)*20;foot=q;run=s;if(y-s*g<=q)break}
 const v=Object.entries(T).filter(([n,p])=>see(x,z,y+2,...p)).map(q=>q[0]);if(!v.includes('hub'))continue;c.push({b,r,y,run,foot,fill,v})}
console.log(c.length,'rims see the hub');c.sort((a,b)=>b.v.length-a.v.length||a.fill-b.fill);const pk=[];for(const q of c){if(pk.some(p=>Math.abs(p.b-q.b)<7))continue;pk.push(q);if(pk.length>15)break}
for(const q of pk)console.log(`bearing ${q.b} dist ${q.r} rim ${q.y.toFixed(0)} m, floor ${q.foot.toFixed(0)} at ${q.run} m in front, fill per metre of width ${(q.fill/1000).toFixed(0)}k m2, sees ${q.v.join(' ')}`);
