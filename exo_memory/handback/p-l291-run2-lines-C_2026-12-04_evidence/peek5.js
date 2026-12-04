// peek5.js (L291 run 2, pane C): car 1 over a time window of a record: slip (heading less the velocity's direction), the slowing in g
// over +-0.1 s, km/h, the target (204) and his speed at the row. Read only. node peek5.js <rec dir> <his_by_row.json> <t0-t1>
'use strict'; const fs=require('fs'),path=require('path');
const dir=process.argv[2], his=JSON.parse(fs.readFileSync(process.argv[3],'utf8')); let cols; const F=[];
for (const f of fs.readdirSync(dir).filter((n)=>/^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir,f),'utf8').split('\n')) { const c=l.split('\t'); if(c[0]==='H'&&c[1]==='cols_S') cols=c[2].trim().split(','); if(c[0]!=='A'||c[2]!=='1') continue; const o={}; cols.forEach((k,i)=>{o[k]=+c[i+1];}); F.push(o); }
F.sort((a,b)=>a.t-b.t); const w=(d)=>((d+540)%360)-180; const at=(t)=>{let lo=0,hi=F.length-1; while(hi-lo>1){const m=(lo+hi)>>1; if(F[m].t<=t) lo=m; else hi=m;} return F[lo];};
const [t0,t1]=process.argv[4].split('-').map(Number);
console.log('t\trow\tkmh\tg\tslip\t204\this');
for (let t=t0;t<=t1+1e-9;t+=0.05){ const r=at(t),a=at(t-0.1),b=at(t+0.1); const g=((b.kmh-a.kmh)/3.6)/(b.t-a.t)/9.81; console.log([r.t.toFixed(2),r.p205,r.kmh.toFixed(0),g.toFixed(1),w(r.hdg-r.vdir).toFixed(1),r.p204.toFixed(0),his[Math.round(r.p205)].toFixed(0)].join('\t')); }
