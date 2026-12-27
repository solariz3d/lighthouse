// node shut.cjs [ground.kn5]: is the canyon shut on the ground a car HITS (every second point of the land), from the hub and from every road? With a file: the land and everything else in it that is hit, read back.
// Without one: the land's hit meshes as the writer cuts them now. Flooded on a 4 m grid, up at most 45, 50 and 54 degrees between neighbours, down anywhere. A lane cut through the wall has to be found, or the check says nothing.
const T='C:/consonance-scratch/p-d769-small/',file=process.argv[2],F=7640,C=4,N=2*F/C+1,SAB=new SharedArrayBuffer(4*N*N),H=new Float32Array(SAB).fill(-1e9),{Worker}=require("worker_threads");
(async()=>{
 let meshes; if(file){meshes=require(T+'tools/kn5.cjs').readKn5(file).meshes.map(m=>({n:m.name,P:m.pos,I:m.idx}))}
 else{const W=require(T+'tools/world-ac.cjs'),LAND=require(T+'src/export/worldland.js'),L=await W.openLand(),S=LAND.sheetsOf(L);meshes=L.tiles.map(t=>{const h=LAND.tileMeshes(L,t,S).hit;return{n:h.name,P:h.positions,I:h.indices}})}
 let tris=0;const isLand=n=>/^1DESERT_LAND_/.test(n),land=meshes.filter(m=>isLand(m.n));if(land.length<100)throw new Error('only '+land.length+' land meshes');
 const lay=(P,I)=>{for(let q=0;q<I.length;q+=3){tris++;const [a,b,c]=[I[q]*3,I[q+1]*3,I[q+2]*3],ax=P[a],az=P[a+2],bx=P[b],bz=P[b+2],cx=P[c],cz=P[c+2],d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-9)continue;
  const i0=Math.max(0,Math.ceil((Math.min(ax,bx,cx)+F)/C-1e-6)),i1=Math.min(N-1,Math.floor((Math.max(ax,bx,cx)+F)/C+1e-6)),j0=Math.max(0,Math.ceil((Math.min(az,bz,cz)+F)/C-1e-6)),j1=Math.min(N-1,Math.floor((Math.max(az,bz,cz)+F)/C+1e-6));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*C-F,z=j*C-F,u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;const y=u*P[a+1]+v*P[b+1]+w*P[c+1],k=j*N+i;if(y>H[k])H[k]=y}}};
 for(const m of land)lay(m.P,m.I);let holes=0;for(const h of H)if(h<-1e8)holes++;console.log(land.length,'land meshes of',meshes.length,tris,'triangles;',holes,'grid points with no ground (mouths, or a hole)');
 const NET=await import('file:///'+T+'app/home/world/outside/network.js'),cell=(x,z)=>Math.round((z+F)/C)*N+Math.round((x+F)/C),seeds=[cell(0,0)];for(const R of NET.ROADS)for(const [x,z] of R.p)seeds.push(cell(x,z));
if(file){const had=new Set(seeds);for(const m of meshes)if(/^1ROAD_/.test(m.n))for(let k=0;k<m.P.length;k+=3)if(Math.abs(m.P[k])<F-8&&Math.abs(m.P[k+2])<F-8)had.add(cell(m.P[k],m.P[k+2]));seeds.length=0;seeds.push(...[...had].slice(0,1));for(const s of had)if(s!==seeds[0])seeds.push(s);console.log(seeds.length,'places to start from: every drivable surface')}
 // whatever else is hit and lies outside the cliffs would be a ramp or a lid the land knows nothing of
 if(file){const out=new Map();for(const m of meshes)if(!isLand(m.n)){for(let k=0;k<m.P.length;k+=3)if(Math.hypot(m.P[k],m.P[k+2])>6500){const n=m.n.replace(/[_-]?\d+$/,'');out.set(n,(out.get(n)||0)+1)}}console.log('else that is hit past 6.5 km:',[...out].map(([n,c])=>n+' '+c).join(', ')||'nothing')}
 // every flood in a thread of its own, on the one grid
 const body=`const {workerData:{SAB,N,F,C,seeds,deg,lane},parentPort}=require('worker_threads'),H=new Float32Array(SAB),g=lane?(k)=>{const x=(k%N)*C-F,z=((k/N)|0)*C-F;return Math.abs(x+2500)<30&&z<-6000?Math.min(H[k],5):H[k]}:(k)=>H[k];
 const climb=Math.tan(deg*Math.PI/180)*C,from=new Int32Array(N*N).fill(-1),q=new Int32Array(N*N);let a=0,n=0,way=null;for(const k of seeds)if(from[k]===-1){from[k]=-2;q[n++]=k}
 while(a<n&&!way){const k=q[a++],i=k%N,j=(k/N)|0;if(!i||!j||i===N-1||j===N-1){way=[];for(let e=k;e>=0;e=from[e])way.push([(e%N)*C-F,((e/N)|0)*C-F,Math.round(g(e))].join('/'));break}const h=g(k);for(const d of[1,-1,N,-N])if(from[k+d]===-1){const y=g(k+d);if(y>-1e8&&y-h<=climb){from[k+d]=k;q[n++]=k+d}}}
 parentPort.postMessage(way)`;
 const flood=(deg,lane=false)=>new Promise((yes,no)=>new Worker(body,{eval:true,workerData:{SAB,N,F,C,seeds,deg,lane}}).on('message',yes).on('error',no));
 const [a45,a50,a54,lane]=await Promise.all([flood(45),flood(50),flood(54),flood(45,true)]);
 for(const [deg,w] of [[45,a45],[50,a50],[54,a54]])console.log(deg,'degrees:',w?'OPEN, out at '+w[0]+'; the way back in: '+w.slice(0,900).filter((_,i)=>i%25===0).join(' '):'SHUT');
 console.log('a lane cut through the south wall:',lane?'found, out at '+lane[0]:'NOT FOUND, the check says nothing');
})().catch(e=>{console.error(e);process.exitCode=1});
