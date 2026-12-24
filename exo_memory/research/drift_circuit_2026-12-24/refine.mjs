// his drift drawing made a track: each way by points on his picture (dots), joined on tangents, rounded, checked on the ground
import fs from 'node:fs';import zlib from 'node:zlib';import {pathToFileURL} from 'node:url';
const R='C:/Users/nname/Downloads/t180-fresh/app/home/world/',O=R+'outside/',imp=f=>import(pathToFileURL(f)),L=await imp(O+'land.js'),raw=zlib.gunzipSync(Buffer.concat((fs.existsSync(O+'land.bin')?['land']:['land_1','land_2']).map(n=>fs.readFileSync(O+n+'.bin')))),land=L.parseLand(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),P=await imp(R+'areas/plan.js');
const {S,TX,TY}=JSON.parse(fs.readFileSync('trace.json')).fit,m2=([x,y])=>[(x-TX)/S,(y-TY)/S],W=([x,y])=>[-3400-(x+.5)/1.5,2350-(y+.5)/1.5];
const circ=(x,y,r)=>Array.from({length:12},(_,i)=>[x+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6)]);
const hp=(x,y,r,k)=>[-90,-50,-10,10,50,90].map(a=>a*Math.PI/180).map(a=>[x+k*r*Math.cos(a),y+r*Math.sin(a)]);
const snake=[];for(let i=0;i<=12;i++){const x=172+i*11;snake.push([x,628+17*Math.sin((x-172)/90*2*Math.PI)])}
const C={
 lap:{w:12,loop:1,p:[[240,674],[330,655],[420,636],[510,617],[600,598],[690,579],[742,564],[778,535],[792,492],[782,446],[752,408],[705,378],[655,350],[610,325],[565,311],[515,311],[467,325],[420,346],[370,366],[318,379],[265,388],[225,407],[200,440],[190,478],[172,508],[148,532],[138,566],[146,600],[160,630],[172,658],[198,676]]},
 'way in':{w:12,p:[[40,697],[80,698],[120,696],[165,688],[205,681],[240,674]]},
 'way out':{w:10,p:[[146,600],[158,628],[158,658],[138,682],[105,695],[70,698]]},
 'east ring':{w:11,p:[[655,350],[610,325],[618,352],[622,380],[608,412],[580,440],[565,478],[568,515],[592,548],[632,565],[676,564],[716,546],[742,512],[750,468],[738,426],[712,392],[680,365],[655,350]].slice(1)},
 'ring to straight':{w:10,p:[[750,468],[742,512],[722,548],[688,571],[645,587],[600,598]]},
 'east hairpins':{w:10,p:[[750,468],[738,426],[714,399],...hp(674,407,17,-1),...hp(694,441,17,1),[670,463],[650,478],[643,497],[651,516],[670,524]]},
 'east circle':{w:10,loop:1,p:circ(670,497,27)},
 'ring to hairpins':{w:10,p:[[580,440],[602,430],[630,434],[656,444],[678,459],[692,481]]},
 'middle hairpins':{w:10,p:[[265,388],[318,381],[365,380],[410,366],...hp(456,379,18,1),...hp(424,415,18,-1),...hp(474,451,18,1),...hp(430,487,18,-1),[480,511],[525,515],[562,531],[592,551],[632,565]]},
 'centre box':{w:10,p:[[430,505],[470,510],...hp(505,535,21,1),...hp(440,580,24,-1),[500,593],[540,573],[553,543],[570,533],[600,553],[632,566]]},
 'big sweep':{w:11,p:[[200,440],[195,466],[201,481],[214,487],[227,481],[233,467],[236,445],[246,421],[270,409],[300,411],[342,428],[376,460],[396,505],[399,555],[388,600],[350,637],[290,663],[240,674]]},
 'sweep to centre':{w:10,p:[[342,428],[376,462],[402,494],[440,508],[480,511]]},
 'box to sweep':{w:10,p:[[500,593],[440,604],[410,609],[380,622],[340,642],[290,663]]},
 'west ring':{w:11,p:[[195,460],[191,484],[200,501],[222,510],[250,513],[284,527],[303,560],[307,592],[320,620],[346,630],[372,618],[390,595],[399,555]]},
 'west hairpins':{w:10,p:[[284,527],[250,513],[215,513],...hp(181,533,19,-1),...hp(204,571,19,1),[180,594],[164,606],[158,625],[158,650]]},
 snake:{w:9,p:[[140,580],[146,600],[158,624],...snake.slice(1),[312,602],[305,575],[303,560]]},
 'west loop':{w:10,p:[[148,532],[138,560],[120,574],[98,588],[79,618],[80,654],[100,682],[130,694],[165,688]]},
 'west circle':{w:10,loop:1,p:circ(50,632,25)},
};
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),out={},all=[];
for(const[n,c]of Object.entries(C)){let q=c.p.map(m2),N=q.length,g=i=>c.loop?q[(i+N)%N]:q[Math.max(0,Math.min(N-1,i))],p=[];for(let i=0;i<(c.loop?N:N-1);i++){const[A,B,D,E]=[g(i-1),g(i),g(i+1),g(i+2)],k=Math.ceil(d(B,D)/3);for(let s=0;s<k;s++){const t=s/k;p.push([0,1].map(z=>.5*(2*B[z]+(D[z]-A[z])*t+(2*A[z]-5*B[z]+4*D[z]-E[z])*t*t+(3*B[z]-A[z]-3*D[z]+E[z])*t*t*t)))}}if(!c.loop)p.push(q.at(-1));
 for(let r=0;r<28;r++)p=p.map((v,i)=>{if(!c.loop&&(i===0||i===p.length-1))return v;const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return[0,1].map(z=>(a[z]+2*v[z]+b[z])/4)});if(c.loop)p.push(p[0]);
 const w=p.map(W);let m=0,r=[1e9],f=1e9,hi=0;const tight=[];w.forEach((v,i)=>{if(i)m+=d(v,w[i-1]);const[a,b]=P.toLocal(P.AREAS.solarfarm,...v);f=Math.min(f,Math.hypot(Math.max(0,Math.abs(a)-794),Math.max(0,Math.abs(b)-590)));for(let a=0;a<16;a++)hi=Math.max(hi,land.at(v[0]+14*Math.cos(a*.3927),v[1]+14*Math.sin(a*.3927)));
  if(i>4&&i<w.length-5){const[a,b,e]=[w[i-4],v,w[i+4]],K=Math.abs((b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0])),q=d(a,b)*d(b,e)*d(a,e)/(2*K+1e-9);if(q<r[0])r=[q,C[n].p.length,b];if(q<30)tight.push(i)}});
 out[n]={w:c.w,m:Math.round(m),p:w.map(v=>v.map(x=>+x.toFixed(1)))};all.push({n,c,p,tight});console.log(n.padEnd(17),String(Math.round(m)).padStart(5)+' m','tightest',r[0].toFixed(0)+' m','at',r[2]?.map(Math.round).join(),'| fence',f.toFixed(0),'| ground up to',hi.toFixed(0))}
fs.writeFileSync('drift_refined_2026-12-24.json',JSON.stringify({what:'the drift circuit refined from his drawing, 2026-12-24 11:0x: ways in world metres (x, z), w = width in metres',ways:out}));
const path=p=>'M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L'),kerb=[];for(const a of all){let s=null;a.tight.forEach((i,k)=>{if(s===null)s=i;if(a.tight[k+1]!==i+1){if(i-s>3)kerb.push([path(a.p.slice(s,i+1)),a.c.w]);s=null}})}
const g=(k,col,e)=>all.map(a=>`<path d="${path(a.p)}" stroke="${col}" stroke-width="${((a.c.w+e)*1.5).toFixed(1)}"/>`).join('');
const svg=g(0,'#f4ead8',2.6)+kerb.map(([p,w])=>`<path d="${p}" stroke="#fff" stroke-width="${(w+4)*1.5}" stroke-linecap="butt"/><path d="${p}" stroke="#d8232a" stroke-width="${(w+4)*1.5}" stroke-dasharray="7 7" stroke-linecap="butt"/>`).join('')+g(0,'#2b2b30',0);
let h=fs.readFileSync('back/index.html','utf8');h=h.replace(/(<g fill="none"[^>]*>).*?<\/g>/s,(_,a)=>a+svg+'</g>').replace(/<p>.*?<\/p>/s,'<p>Your drawing made into a proper track: even hairpins, clean joins, kerbs on the tight corners. Swap between the two to see what I changed.</p>').replace('>As road<','>The track<').replace('laid as real-width road','refined into a track');fs.writeFileSync('back/index.html',h);
