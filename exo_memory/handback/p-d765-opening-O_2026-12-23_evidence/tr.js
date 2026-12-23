const fs=require('fs');const E=JSON.parse(fs.readFileSync('C:/consonance-scratch/o-d765-out/trace-base.json','utf8')).traceEvents;
const m=new Map(),open=new Map();const add=(n,d)=>{const e=m.get(n)||{n:0,ms:0,max:0};e.n++;e.ms+=d/1000;e.max=Math.max(e.max,d/1000);m.set(n,e)};
for(const e of E){const k=e.pid+':'+e.tid;if(e.ph==='X')add(e.name,e.dur||0);else if(e.ph==='B'){if(!open.has(k))open.set(k,[]);open.get(k).push(e)}else if(e.ph==='E'){const o=(open.get(k)||[]).pop();if(o)add(o.name,e.ts-o.ts)}}
console.log([...m].filter(([n])=>/compil|cache|pipeline|shader|DXC|FXC|HLSL|D3D|Blob|Load|Store|Tint/i.test(n)).sort((a,b)=>b[1].ms-a[1].ms).slice(0,28).map(([n,e])=>`${n}: ${e.n} times, ${e.ms.toFixed(0)} ms summed, longest ${e.max.toFixed(0)}`).join('\n'));
const w=JSON.parse(fs.readFileSync('C:/consonance-scratch/o-d765-out/why-base.json'));
for(const k of ['v','p']){const sets=w.map((r)=>new Set(r.pipes.filter((p)=>p.from<r.open).map((p)=>p[k]))),same=[...sets[0]].filter((x)=>sets[1].has(x)).length;console.log(k==='v'?'vertex':'fragment','texts: first',sets[0].size,'second',sets[1].size,'in both',same)}
const r=w[1],P=r.pipes.filter((p)=>p.from<r.open),cap=P.filter((p)=>p.from<9000),com=P.filter((p)=>p.from>=9000);
const nm=(p)=>{const q=/_(\d+)$/.exec(p.name||'');return(q&&r.names[q[1]])||p.name};console.log('capture wave',cap.length,'different texts',new Set(cap.map((p)=>p.p)).size,'| compile wave',com.length,'different',new Set(com.map((p)=>p.p)).size);
const A=new Set(cap.map(nm)),B=new Set(com.map(nm));console.log('surfaces in both waves',[...A].filter((x)=>B.has(x)).length,'only capture',[...A].filter((x)=>!B.has(x)).join(', ').slice(0,900));
