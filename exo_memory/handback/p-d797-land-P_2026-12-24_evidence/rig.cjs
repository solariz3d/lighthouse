// the Needle's ground on the land as baked, on a 1.25 m grid, in node: no bake, no browser
const R='C:/consonance-scratch/b-d797-needle/',W=R+'app/home/world/',fs=require('fs'),vm=require('vm');
const LF=require(W+'outside/landfile.js'),L=require(W+'outside/land.js');
const raw=require('zlib').gunzipSync(Buffer.concat(LF.HALVES.map(n=>fs.readFileSync(W+'outside/'+n)))),land=L.parseLand(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
const src=fs.readFileSync(R+'tools/hub-land.cjs','utf8'),noise=vm.runInNewContext('(()=>{'+src.slice(src.indexOf('const P = new Uint8Array(512)'),src.indexOf('const fbm ='))+';return noise})()',{Math,Uint8Array,Float64Array,Array});
const ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const J=JSON.parse(fs.readFileSync('C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_line_2026-12-24.json')).line;let s=0;
const ROAD={p:J.map(q=>[q[0],q[2]]),y:J.map(q=>q[1]),lean:J.map(q=>q[3]),w:J.map(q=>2*q[4]),s:J.map((q,i)=>i?s+=Math.hypot(q[0]-J[i-1][0],q[2]-J[i-1][2]):0)};
if(!process.env.MODEL){const O='C:/consonance-scratch/o-d797-line/app/home/world/outside/',Q=require(O+'circuit_line.js').layCircuit(require(O+'roadline.js').layRoad);for(const k of['p','y','s','w','lean'])ROAD[k]=Array.from(Q[k]);}
const N=require('C:/consonance-scratch/p-d797-land/tools/land/needle.cjs')({noise,ss,mix,ROAD}),S=require(W+'areas/circuit_needle/shape.js');
const D=1.25,B=N.BOX,nx=Math.round((B.x1-B.x0)/D)+1,nz=Math.round((B.z1-B.z0)/D)+1,H=new Float32Array(nx*nz);
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=B.x0+i*D,z=B.z0+j*D;H[j*nx+i]=N.late(x,z,land.at(x,z));}
const at=(x,z)=>{const a=(x-B.x0)/D,b=(z-B.z0)/D;if(a<0||b<0||a>=nx-1||b>=nz-1)return land.at(x,z);const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=j*nx+i,q=H[k+1],r=H[k+nx];return u+v<=1?H[k]+(q-H[k])*u+(r-H[k])*v:H[k+nx+1]+(r-H[k+nx+1])*(1-u)+(q-H[k+nx+1])*(1-v);};
module.exports={R,W,land,noise,ss,mix,ROAD,N,S,D,B,nx,nz,H,at,arch:S.archOf(ROAD)};
