// surf.cjs <checkout> <out.v8> [land file]: every road's drawn surface and the land beside it, as the meshes world/two-grounds takes for floors; and the ways to drive
const [R0,OUT,LAND]=process.argv.slice(2),R=R0.replace(/\/?$/,'/'),fs=require('fs'),v8=require('v8');globalThis.self=globalThis;globalThis.requestAnimationFrame=(f)=>setTimeout(f,0);
(async()=>{const t0=Date.now(),say=(s)=>console.log(((Date.now()-t0)/1000).toFixed(0)+' s: '+s),U='file:///'+R+'app/home/world/outside/',L=await import(U+'land.js'),F=await import(U+'landfile.js'),MADE=await import(U+'made.js'),ASK=await import(U+'made_ask.js'),G=await import(U+'ground.js'),N=await import(U+'network.js'),mouths=G.mouthsHere();
const land=L.parseLand(await F.openLand(LAND?[fs.readFileSync(LAND)]:F.HALVES.map(q=>fs.readFileSync(U.slice(8)+q))),mouths);say('land');
const first=MADE.firstOf({land,seed:ASK.SEED,keep:ASK.KEEP,mouths}),kept=first.kept.roads;say('roads: '+Object.keys(kept));
const {roadPieces}=require(R+'src/export/worldroads.js'),meshes=[];
const add=(name,p)=>{for(const q of p){const n=q.positions.length/3;meshes.push({name,pos:q.positions,idx:q.indices})}};
for(const [k,v] of Object.entries(kept)){if(!v||!v.lengths)continue;add('1ROAD_'+k+'_ROADS_0',roadPieces(v,{paved:k==='1',lift:0,dressed:true}))}
say(meshes.length+' pieces, '+meshes.reduce((s,m)=>s+m.idx.length/3,0)+' triangles');
const ways=N.ROADS.map(r=>({name:r.name,w:r.w,p:r.p}));fs.writeFileSync(OUT,v8.serialize({meshes}));fs.writeFileSync(OUT+'.ways.json',JSON.stringify(ways));say('done, '+Math.round(process.memoryUsage().rss/1e6)+' MB');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
