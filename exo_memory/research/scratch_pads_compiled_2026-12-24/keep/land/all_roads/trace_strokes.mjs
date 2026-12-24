// his pen's strokes, each walked through its own middle by way of points read off the picture -> world metres, with the ground under them as it is now
import fs from 'node:fs';import zlib from 'node:zlib';import {pathToFileURL} from 'node:url';import {png} from './pix.mjs';
const A=png('his58.png'),{W,H}=A,S=.9705,TX=3.035,TY=-63.85,M=12700/1700,wx=(x)=>6350-((x-TX)/S+.5)*M,wz=(y)=>5600-((y-TY)/S+.5)*M;
const ok=(i)=>{const r=A.d[3*i],g=A.d[3*i+1],b=A.d[3*i+2];return r>205&&g<85&&b<80&&!(Math.abs(r-201)<6&&Math.abs(g-54)<6)};
const D=new Int16Array(W*H).fill(-1);let fr=[];for(let i=0;i<W*H;i++)if(!ok(i)){D[i]=0;fr.push(i)}while(fr.length){const n=[];for(const i of fr)for(const d of[1,-1,W,-W])if(i+d>=0&&i+d<W*H&&D[i+d]<0){D[i+d]=D[i]+1;n.push(i+d)}fr=n}
const near=([x,y])=>{let b=[1e9];for(let v=-7;v<=7;v++)for(let u=-7;u<=7;u++){const i=(y+v)*W+x+u;if(D[i]>0){const c=Math.hypot(u,v)-Math.min(D[i],6)*.9;if(c<b[0])b=[c,i]}}if(b[0]>1e8)throw new Error('no pen at '+x+','+y);return b[1]};
const go=(a,b)=>{const c=new Map([[a,0]]),from=new Map(),Q=[[0,a]];while(Q.length){let k=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[k][0])k=i;const[d,i]=Q[k];Q[k]=Q.at(-1);Q.pop();if(i===b)break;if(d>c.get(i))continue;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const j=i+v*W+u;if(D[j]<=0)continue;const e=d+Math.hypot(u,v)*(1+4/(D[j]*D[j]));if(e<(c.get(j)??1e9)){c.set(j,e);from.set(j,i);Q.push([e,j])}}}if(!from.has(b)&&a!==b)throw new Error('gap '+[a%W,(a/W)|0]+' to '+[b%W,(b/W)|0]);const p=[b];while(p.at(-1)!==a)p.push(from.get(p.at(-1)));return p.reverse()};
const STROKES={
 north:[[1246,103],[1252,115],[1238,121],[1205,108],[1188,107],[1200,117],[1186,118],[1172,104],[1152,91],[1158,102],[1148,102],[1137,94],[1115,110],[1111,140],[1120,152],[1137,125],[1150,121],[1144,140],[1160,146],[1187,140],[1198,151],[1213,153],[1221,167],[1245,169],[1275,163],[1281,152],[1286,117],[1300,116],[1317,130],[1307,145],[1308,166],[1316,166],[1319,150],[1340,138],[1347,129],[1365,145],[1385,146],[1397,146],[1397,163],[1387,182],[1405,210],[1383,236],[1386,257],[1377,295],[1345,318],[1315,325],[1283,350]],
 northfoot:[[1221,167],[1240,182],[1275,174],[1300,185],[1345,191],[1328,196],[1300,189],[1277,193],[1288,199],[1274,211],[1281,221]],
 spur:[[1263,291],[1268,303],[1258,306],[1265,311],[1285,300],[1275,277],[1267,262],[1268,253],[1272,262],[1282,281],[1300,285],[1292,277],[1285,273],[1303,273],[1312,285],[1312,308],[1322,318],[1345,318]],
 eastlink:[[1014,584],[1070,573],[1105,545],[1130,495],[1190,459],[1275,453]],
 panels:[[1060,575],[1100,571],[1140,558],[1180,555],[1222,570]],
 townlink:[[899,387],[886,434]],
 west:[[419,609],[424,655],[434,708],[422,733]],westarm:[[424,655],[390,691]]};
const J='C:/consonance-scratch/p-l405-join/app/home/world/outside/',L=await import(pathToFileURL(J+'land.js').href),raw=zlib.gunzipSync(Buffer.concat([1,2].map(n=>fs.readFileSync(J+`land_${n}.bin`)))),land=L.parseLand(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
const out={};for(const[n,w]of Object.entries(STROKES)){const q=w.map(near),p=[];for(let i=1;i<q.length;i++)p.push(...go(q[i-1],q[i]).slice(i>1?1:0));let P=p.map(i=>[wx(i%W),wz((i/W)|0)]);
 for(let r=0;r<14;r++)P=P.map((v,i)=>i&&i<P.length-1?[(P[i-1][0]+2*v[0]+P[i+1][0])/4,(P[i-1][1]+2*v[1]+P[i+1][1])/4]:v);
 const s=[P[0]];for(const v of P)if(Math.hypot(v[0]-s.at(-1)[0],v[1]-s.at(-1)[1])>=20)s.push(v);s.push(P.at(-1));let len=0;for(let i=1;i<s.length;i++)len+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);const h=s.map(v=>land.at(v[0],v[1]));
 out[n]=s.map(v=>v.map(Math.round));console.log(n.padEnd(10),(len/1000).toFixed(2)+' km','from',out[n][0].join(),'to',out[n].at(-1).join(),'ground',h[0].toFixed(0),'to',h.at(-1).toFixed(0),'low',Math.min(...h).toFixed(0),'top',Math.max(...h).toFixed(0))}
fs.writeFileSync('his58_lines.json',JSON.stringify(out));
