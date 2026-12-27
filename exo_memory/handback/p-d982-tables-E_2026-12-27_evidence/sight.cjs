// sight.cjs: for every place gone from a row, and some that stayed: from how many of the row's eyes does the bare land leave a clear line to it, within the picture; at what height over its ground the best line passes
globalThis.self=globalThis;const {pathToFileURL}=require('url'),W='C:/consonance-scratch/e-d797-seams/app/home/world/';
(async()=>{const im=(f)=>import(pathToFileURL(W+f)),{AREAS,BESIDE}=await im('areas/plan.js'),stops=await im('areas/stops/index.js'),all={...AREAS,...BESIDE,...stops.STOPS},land=require('C:/consonance-scratch/e-d797-seams/app/test/landfile.js').openedLand();
const E=require('./eyes_places.json'),a=require('./shows_before.json'),b=require(W+'areas/shows.json');
const need=(e,p,ox,oz)=>{const X=p.x+ox,Z=p.z+oz,D=Math.hypot(X-e[0],Z-e[2]),g=land.at(X,Z),n=Math.ceil(D/6);let s=-1e9;for(let i=1;i<n;i++){const d=D*i/n;if(d>D-8)break;const y=land.at(e[0]+(X-e[0])*i/n,e[2]+(Z-e[2])*i/n);s=Math.max(s,(y-e[1])/d)}return e[1]+s*D-g};
const infov=(e,p)=>{const v=[p.x-e[0],p.z-e[2]],l=Math.hypot(...v),h=Math.hypot(e[3],e[5])||1;return (v[0]*e[3]+v[1]*e[5])/l/h>Math.cos(50*Math.PI/180)};
for(const r of['hub','roof','protos']){const gone=a[r].filter(p=>!b[r].includes(p)),kept=['motel','mine','cinema','gaswest','lookout'].filter(p=>b[r].includes(p));
 // eyes stand four to a spot: one look of each spot is enough, all round for hub and roof
 const seenSpot=new Set(),es=E[r].filter(e=>{if(r==='protos')return true;const k=e.slice(0,3).map(v=>v.toFixed(1)).join();if(seenSpot.has(k))return false;seenSpot.add(k);return true});
 console.log('##',r,es.length,'eyes');for(const n of[...gone,...kept]){const p=all[n];if(!p||!Number.isFinite(p.x)){console.log(n,'no middle');continue}const f=p.footprint||{r:10},R=Math.min(40,f.r||Math.min(f.w,f.d)/2)*0.7;let best=1e9,under4=0,asked=0;
  for(const e of es){if(r==='protos'&&!infov(e,p))continue;asked++;const h=Math.min(...[[0,0],[R,0],[-R,0],[0,R],[0,-R]].map(([x,z])=>need(e,p,x,z)));best=Math.min(best,h);if(h<4)under4++}
  console.log((gone.includes(n)?'GONE ':'kept ')+n.padEnd(16),(Math.hypot(p.x,p.z)/1000).toFixed(1)+' km','lowest height in sight',best.toFixed(1)+' m','| eyes with 4 m or less',under4+'/'+asked)}}
})().catch(e=>{console.error(e.stack);process.exit(1)});
