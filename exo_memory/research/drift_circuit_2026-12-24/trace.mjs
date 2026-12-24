// a pen drawing over a known map -> every line of it as a graph in world metres. node trace.mjs <drawing.png> <map.png> <half m> <cx> <cz> <out.json>
import fs from 'node:fs';import {png} from './pix.mjs';
const [f,g,half,cx,cz,out]=process.argv.slice(2).map((v,i)=>i>1&&i<5?+v:v),A=png(f),B=png(g),{W,H}=A;
const lum=(P,x,y)=>{const i=3*(y*P.W+x);return .3*P.d[i]+.6*P.d[i+1]+.1*P.d[i+2]};
// where the map lies in the drawing: scale and shift that make the two pictures agree best
let best=[1e9];const cost=(S,tx,ty,st)=>{let n=0,s=0;for(let y=4;y<H*.55;y+=st)for(let x=4;x<W-4;x+=st){const u=Math.round((x-tx)/S),v=Math.round((y-ty)/S);if(u<0||v<0||u>=B.W||v>=B.H)continue;s+=Math.min(40,Math.abs(lum(A,x,y)-lum(B,u,v)));n++}return n?s/n:1e9};
for(let S=.61;S<.655;S+=.002)for(let tx=-14;tx<=14;tx+=2)for(let ty=-14;ty<=14;ty+=2){const c=cost(S,tx,ty,9);if(c<best[0])best=[c,S,tx,ty]}
for(const d of[1,.4,.15]){const[,S0,X0,Y0]=best;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let e=-3;e<=3;e++){const p=[S0+a*.0006*d,X0+b*d*.6,Y0+e*d*.6],c=cost(...p,5);if(c<best[0])best=[c,...p]}}
const [c0,S,TX,TY]=best;console.log('fit',c0.toFixed(2),'scale',S.toFixed(4),'shift',TX.toFixed(2),TY.toFixed(2),'one dot =',(2*half/B.W/S).toFixed(2),'m');
const red=(P,i)=>P.d[i]>195&&P.d[i+1]<95&&P.d[i+2]<95;
const m=new Uint8Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(!red(A,3*(y*W+x)))continue;let own=true;const u=Math.round((x-TX)/S),v=Math.round((y-TY)/S);for(let b=-5;b<=5&&own;b++)for(let a=-5;a<=5;a++){const p=u+a,q=v+b;if(p>=0&&q>=0&&p<B.W&&q<B.H&&red(B,3*(q*B.W+p))){own=false;break}}if(own)m[y*W+x]=1}
// thin to one dot (Zhang and Suen)
const N=[-W,-W+1,1,W+1,W,W-1,-1,-W-1],k=m.slice();for(let go=true;go;){go=false;for(const st of[0,1]){const del=[];for(let i=W;i<W*H-W;i++){if(!k[i])continue;const p=N.map(d=>k[i+d]);const b=p.reduce((a,v)=>a+v,0);if(b<2||b>6)continue;let t=0;for(let j=0;j<8;j++)if(!p[j]&&p[(j+1)%8])t++;if(t!==1)continue;if(st?(p[0]&&p[2]&&p[6])||(p[0]&&p[4]&&p[6]):(p[0]&&p[2]&&p[4])||(p[2]&&p[4]&&p[6]))continue;del.push(i)}if(del.length){go=true;for(const i of del)k[i]=0}}}
// graph: joints are clumps of dots with three or more ways out
const nb=(i)=>{const o=[];for(const d of N)if(k[i+d]){if((Math.abs(d)===W+1||Math.abs(d)===W-1)){const v=d<0?-W:W,h=d-v;if(k[i+v]||k[i+h])continue}o.push(i+d)}return o};
const kind=new Map();for(let i=0;i<W*H;i++)if(k[i]){const n=nb(i).length;if(n!==2)kind.set(i,n)}
let nodes=[],nodeOf=new Map();for(const i of kind.keys()){if(nodeOf.has(i))continue;const id=nodes.length,q=[i],all=[];nodeOf.set(i,id);while(q.length){const a=q.pop();all.push(a);for(const b of nb(a))if(kind.has(b)&&!nodeOf.has(b)){nodeOf.set(b,id);q.push(b)}}nodes.push({at:[all.reduce((s,a)=>s+a%W,0)/all.length,all.reduce((s,a)=>s+((a/W)|0),0)/all.length]})}
let edges=[];const used=new Set();for(const[i]of kind)for(const s of nb(i)){if(kind.has(s)||used.has(s))continue;const p=[i,s];used.add(s);let a=i,b=s;while(!kind.has(b)){const n=nb(b).filter(q=>q!==a);if(!n.length)break;a=b;b=n[0];if(p.length>1e5)break;p.push(b);if(!kind.has(b))used.add(b)}if(nodeOf.has(b))edges.push({a:nodeOf.get(i),b:nodeOf.get(b),p:p.map(q=>[q%W,(q/W)|0])})}
const len=(p)=>p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0);
const deg=(n)=>edges.reduce((s,e)=>s+(e.a===n)+(e.b===n),0);
// spurs shorter than the pen is wide are the pen's own ragged edge; joints closer than that are one joint
for(let go=true;go;){go=false;for(const e of edges)if(len(e.p)<9&&e.a!==e.b&&(deg(e.a)===1||deg(e.b)===1)){edges=edges.filter(q=>q!==e);go=true;break}}
const M=2*half/B.W,world=([x,y])=>[+(cx+half-((x-TX)/S+.5)*M).toFixed(1),+(cz+half-((y-TY)/S+.5)*M).toFixed(1)];
const live=nodes.map((n,i)=>({i,at:n.at,deg:deg(i)})).filter(n=>n.deg);
edges.sort((a,b)=>len(b.p)-len(a.p));console.log(edges.length,'pieces',live.filter(n=>n.deg>2).length,'joints',live.filter(n=>n.deg===1).length,'loose ends',(edges.reduce((s,e)=>s+len(e.p),0)*M/S).toFixed(0),'m');
for(const n of live)if(n.deg===1)console.log(' loose end at',n.at.map(Math.round).join());
for(const e of edges)console.log(String(e.a).padStart(3),'-',String(e.b).padEnd(3),(len(e.p)*M/S).toFixed(0).padStart(5)+' m',e.p[0].join(),'..',e.p[(e.p.length/2)|0].join(),'..',e.p.at(-1).join());
fs.writeFileSync(out,JSON.stringify({fit:{S,TX,TY},nodes:Object.fromEntries(live.map(n=>[n.i,{px:n.at,at:world(n.at),deg:n.deg}])),edges:edges.map(e=>({a:e.a,b:e.b,px:e.p,p:e.p.map(world)}))}));
