// the mean frame of every held reading, and what holds the gate now by part. node means.cjs (in the folder of the runs)
const fs=require('fs');const S=n=>JSON.parse(fs.readFileSync(n+'.json')).spells;
for(const id of ['hub','gate','drive'])for(const n of ['day1-A','day2-B','day3-B','day4-A'])console.log(id,n,S(n).filter(s=>s.id===id).map(s=>`median ${s.median} mean ${s.mean} own ${s.scriptOwn} draws ${s.draws}`).join(' | '));
const g=S('day2-B').find(s=>s.id==='gate').list.parts;const by={};for(const k in g){by[k]=g[k][0]}
console.log('gate, new, most draws:',Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,14).map(e=>e.join(' ')).join('; '));
