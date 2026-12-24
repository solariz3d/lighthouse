// his own pen lines as a track: each way walked along his ink, eased, opened only where a car could not turn, wider in the tight corners
import fs from 'node:fs';import zlib from 'node:zlib';import {pathToFileURL} from 'node:url';
const R='C:/Users/nname/Downloads/t180-fresh/app/home/world/',O=R+'outside/',imp=f=>import(pathToFileURL(f)),L=await imp(O+'land.js'),raw=zlib.gunzipSync(Buffer.concat((fs.existsSync(O+'land.bin')?['land']:['land_1','land_2']).map(n=>fs.readFileSync(O+n+'.bin')))),land=L.parseLand(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),P=await imp(R+'areas/plan.js');
const T=JSON.parse(fs.readFileSync('trace.json')),{S,TX,TY}=T.fit,K=1.0573,MIN=+(process.argv[2]||12.5),W=([x,y])=>[-3400-((x-TX)/S+.5)/1.5,2350-((y-TY)/S+.5)/1.5],M=([x,y])=>[(x-TX)/S,(y-TY)/S];
const ink=new Set(T.edges.flatMap(e=>e.px.map(([x,y])=>y*2000+x))),near=([x,y])=>{let b=[1e9];for(const i of ink){const c=Math.hypot(i%2000-x,((i/2000)|0)-y);if(c<b[0])b=[c,i]}if(b[0]>16)throw Error('no ink at '+x+','+y);return b[1]};
const walk=(a,b)=>{const D=new Map([[a,0]]),F=new Map(),Q=[[0,a]];while(Q.length){let k=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[k][0])k=i;const[c,i]=Q[k];Q[k]=Q.at(-1);Q.pop();if(i===b)break;if(c>D.get(i))continue;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const j=i+v*2000+u;if(!ink.has(j)||j===i)continue;const e=c+Math.hypot(u,v)*(Math.max(Math.abs(u),Math.abs(v))>1?1.6:1);if(e<(D.get(j)??1e9)){D.set(j,e);F.set(j,i);Q.push([e,j])}}}const p=[b];while(p.at(-1)!==a){const q=F.get(p.at(-1));if(q===undefined)throw Error('gap');p.push(q)}return p.reverse().map(i=>[i%2000,(i/2000)|0])};
const J='jump';
const C={
 lap:[12,1,[190,684],[247,672],[525,611],[695,578],[793,497],[711,393],[655,357],[604,329],[451,330],[312,383],[226,403],[189,471],[198,506],[145,527],[141,575],[165,619],[161,646],[157,658],J],
 'way in':[12,0,[53,703],[112,700],[139,695],[247,672]],
 'way out':[10,0,[165,619],[161,646],[122,684],[92,691],[58,690]],
 'east ring':[11,0,[520,311],[604,329],[620,383],[594,431],[562,478],[572,532],[628,567],[692,564],[719,553],[750,476],[711,393],[655,357]],
 'ring to straight':[10,0,[750,476],[722,553],[704,577],[640,589]],
 'east hook':[10,0,[750,440],[711,393],[681,389],[650,405],[695,425],[690,457],[656,447],[629,472],[639,502],[660,524],[709,504],[690,484],[660,500],[639,502],[629,476]],
 'ring to hook':[10,0,[562,478],[594,432],[628,434],[656,447],[690,457]],
 'middle hairpins':[10,0,[226,403],[312,383],[360,388],[451,360],[476,372],[395,406],[500,440],[408,475],[411,493],[462,514],[521,512],[566,532],[628,567]],
 'centre box':[10,0,[462,514],[521,512],[478,561],[417,580],[430,603],[512,590],[554,537],[572,532],[628,567]],
 'box to sweep':[10,0,[512,590],[430,603],[405,594],[389,606],[353,644],[247,672]],
 'big sweep':[11,0,[226,403],[189,471],[215,483],[245,418],[287,410],[392,484],[398,531],[395,582],[366,628],[353,644],[247,672]],
 'sweep to centre':[10,0,[340,425],[392,484],[411,493],[462,514]],
 'sweep to west':[10,0,[398,531],[395,582],[366,628],[334,630],[306,619],[298,602],[303,560]],
 'west ring':[11,0,[189,471],[198,506],[282,523],[303,560],[298,602],[266,615],[238,610],[223,632],[188,628],[165,619]],
 'wiggle east':[9,0,[303,560],[298,602],[306,619],[299,638],[275,641],[266,615],[238,610]],
 'wiggle middle':[9,0,[188,628],[213,634],[223,632],[249,659],[275,641],[299,638]],
 'wiggle west':[9,0,[161,646],[165,619],[188,628],[187,668],[213,634],[238,610],[266,615]],
 'west hook':[10,0,[282,523],[201,506],[158,531],[194,567],[216,575],[208,599],[160,598],[165,619]],
 'west hook inside':[9,0,[158,531],[194,567],[182,588],[158,589],[165,619]],
 pocket:[9,0,[226,403],[189,471],[166,484],[184,505],[145,527],[141,575]],
 'west loop':[10,0,[145,527],[141,575],[100,587],[71,626],[50,647],[22,630],[45,613],[71,627],[91,656],[92,691],[62,690]],
};
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),rad=(a,b,c)=>{const k=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));return d(a,b)*d(b,c)*d(a,c)/(2*k+1e-9)},even=(p,s)=>{const o=[p[0]];let c=0;for(let i=1;i<p.length;i++){let a=p[i-1];const b=p[i];let l=d(a,b);while(c+l>=s){const t=(s-c)/l;a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];o.push(a);l=d(a,b);c=0}c+=l}if(d(o.at(-1),p.at(-1))>s*.3)o.push(p.at(-1));return o};
const all=[],out={};let total=0;
for(const[n,[w,loop,...c]]of Object.entries(C)){let q=c.filter(v=>v!==J).map(v=>{const i=near(v);return i}),p=[];const lead=c.includes(J)?1:0;for(let i=1;i<q.length;i++)p.push(...walk(q[i-1],q[i]).slice(i>1?1:0));if(lead)p.push(p[0]);
 p=even(p.map(W),2.5);if(loop)p.pop();const N=()=>p.length,at=i=>loop?p[(i+N())%N()]:p[Math.max(0,Math.min(N()-1,i))];
 for(let r=0;r<16;r++)p=p.map((v,i)=>!loop&&(i===0||i===N()-1)?v:[0,1].map(z=>(at(i-1)[z]+2*v[z]+at(i+1)[z])/4));
 for(let r=0;r<500;r++){const bad=new Set();for(let i=0;i<N();i++)if((loop||(i>3&&i<N()-4))&&rad(at(i-3),p[i],at(i+3))<MIN)for(let k=-7;k<=7;k++)bad.add((i+k+N())%N());if(!bad.size)break;p=p.map((v,i)=>!bad.has(i)||(!loop&&(i===0||i===N()-1))?v:[0,1].map(z=>(at(i-1)[z]+2*v[z]+at(i+1)[z])/4))}
 if(loop)p.push(p[0]);const rr=p.map((v,i)=>i>3&&i<p.length-4?rad(p[i-4],v,p[i+4]):99);let wd=rr.map(r=>w+4*Math.max(0,Math.min(1,(32-r)/16)));for(let r=0;r<30;r++)wd=wd.map((v,i)=>((wd[i-1]??v)+2*v+(wd[i+1]??v))/4);
 let m=0,f=1e9,hi=0,t=[1e9];p.forEach((v,i)=>{if(i)m+=d(v,p[i-1]);if(rr[i]<t[0])t=[rr[i],v.map(Math.round).join()];const[a,b]=P.toLocal(P.AREAS.solarfarm,...v);f=Math.min(f,Math.hypot(Math.max(0,Math.abs(a)-794),Math.max(0,Math.abs(b)-590)));for(let a=0;a<16;a++)hi=Math.max(hi,land.at(v[0]+14*Math.cos(a*.3927),v[1]+14*Math.sin(a*.3927)))});
 out[n]={m:Math.round(m),p:p.map((v,i)=>[+v[0].toFixed(1),+v[1].toFixed(1),+wd[i].toFixed(1)])};all.push({p:p.map(v=>[(-3400-v[0])*1.5,(2350-v[1])*1.5]),wd,rr});console.log(n.padEnd(17),String(Math.round(m)).padStart(5)+' m  tightest',t[0].toFixed(0),'at',t[1],' fence',f.toFixed(0),' ground to',hi.toFixed(0))}
fs.writeFileSync('drift_kept_2026-12-24.json',JSON.stringify({what:'the drift circuit along his own pen lines, 2026-12-24: ways in world metres, each point x, z, width',ways:out}));
const seg=(a,i,j)=>'M'+a.p.slice(i,j+1).map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L'),draw=(col,e)=>all.map(a=>{let s='';for(let i=0;i<a.p.length-1;i+=4){const j=Math.min(a.p.length-1,i+5);s+=`<path d="${seg(a,i,j)}" stroke="${col}" stroke-width="${((a.wd[Math.min(i+2,a.p.length-1)]+e)*1.5).toFixed(1)}"/>`}return s}).join('');
let kerb='';for(const a of all){let s=-1;for(let i=0;i<=a.p.length;i++){const on=i<a.p.length&&a.rr[i]<26;if(on&&s<0)s=i;if(!on&&s>=0){if(i-s>4){const w=((Math.max(...a.wd.slice(s,i))+3.4)*1.5).toFixed(1),g=seg(a,s,i-1);kerb+=`<path d="${g}" stroke="#fff" stroke-width="${w}" stroke-linecap="butt"/><path d="${g}" stroke="#d8232a" stroke-width="${w}" stroke-dasharray="7 7" stroke-linecap="butt"/>`}s=-1}}}
let h=fs.readFileSync('back/index.html','utf8');h=h.replace(/(<g fill="none"[^>]*>).*?<\/g>/s,(_,a)=>a+draw('#f4ead8',2.6)+kerb+draw('#2b2b30',0)+'</g>').replace(/<p>.*?<\/p>/s,'<p>Your own lines this time, uneven corners and all. Only smoothed, opened up where a car could not get round, and wider where you would be sideways.</p>');fs.writeFileSync('back/index.html',h);
