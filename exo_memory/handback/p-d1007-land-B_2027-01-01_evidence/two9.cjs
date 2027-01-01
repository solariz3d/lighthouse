const fs=require('fs'),zlib=require('zlib'),T='C:/consonance-scratch/b-d988/app/home/world/',L=require(T+'outside/land.js'),P=require(T+'areas/plan.js'),HD=require(T+'outside/hidden_line.js');
const op=(f)=>{const p=zlib.gunzipSync(fs.readFileSync(f));return L.parseLand(p.buffer.slice(p.byteOffset,p.byteOffset+p.byteLength));},A=op('Z:/consonance/b-d1007/before.bin'),B=op('Z:/consonance/b-d1007/b9.bin');
const tile=(l,x,z)=>l.tiles.filter(t=>x>=t.x0&&x<t.x0+t.step*128&&z>=t.z0&&z<t.z0+t.step*128).map(t=>t.step).join();
console.log('dam place: tile step before',tile(A,1255,2687),'after',tile(B,1255,2687),'ground',A.at(1255,2687).toFixed(1),B.at(1255,2687).toFixed(1),'own metres',P.toLocal(P.AREAS.dam,1255,2687).map(v=>v.toFixed(0)).join(),JSON.stringify(P.AREAS.dam.footprint));
let w=0,n=0,at;const see=(x,z)=>{const d=Math.abs(A.at(x,z)-B.at(x,z));n++;if(d>w){w=d;at=[x,z]}};
for(const l of HD.LOTS)for(let u=-11;u<=11;u+=2)for(let v=-14;v<=14;v+=2)see(...P.toWorld(l,u,v));for(const e of Object.values(HD.ENDS))for(let u=-40;u<=40;u+=4)for(let v=-40;v<=40;v+=4)if(Math.hypot(u,v)<40)see(e.x+u,e.z+v);
console.log('hidden canyon, lots and ends:',n,'points, moved at most',w.toFixed(3),'m at',at&&at.map(Math.round).join());
console.log('points',A.tiles.length*129*129,'->',B.tiles.length*129*129,'triangles',A.tiles.length*128*128*2,'->',B.tiles.length*128*128*2);
