// which of the export's eight sheets the new land changes, and how much of each; and which tiles
const L=require('C:/consonance-scratch/e-d797-seams/app/home/world/outside/land.js'),A=require('C:/consonance-scratch/e-d980-base/app/test/landfile.js').openedLand(),B=require('C:/consonance-scratch/e-d797-seams/app/test/landfile.js').openedLand();
const {sheets}=require('C:/consonance-scratch/e-d797-seams/src/export/worldland.js').sheetsOf(B);const key=t=>[t.x0,t.z0,t.step??t.size].join(),old=new Map(A.tiles.map(t=>[key(t),t]));
const h=(t)=>t.heights||t.h||t.y;console.log(Object.keys(B.tiles[0]).join());
for(const s of sheets){const T=B.tiles.filter(t=>t.x0>=s.x0&&t.x0<s.x0+7680&&t.z0>=s.z0&&t.z0<s.z0+3840);let same=0,ch=0,fresh=0;for(const t of T){const o=old.get(key(t));if(!o){fresh++;continue}const a=h(o),b=h(t);let d=0;for(let i=0;i<b.length;i++)d=Math.max(d,Math.abs(a[i]-b[i]));d>.02?ch++:same++}console.log(s.name,T.length,'tiles: as before',same,'changed',ch,'new cut',fresh)}
