const fs=require('fs');const SINCE=Date.parse('2026-11-20T00:00:00Z');
const isDeny={ 'push-gate.jsonl':o=>/^deny/.test(o.decision),'delete-gate.jsonl':o=>o.decision==='deny','graph-write-gate.jsonl':o=>o.decision==='deny','tier-gate.jsonl':o=>o.decision==='deny','wake-gate.jsonl':o=>o.decision==='deny','send-gate.jsonl':o=>o.decision==='deny','reply-slot.jsonl':o=>o.blocked===true,'sources-gate.jsonl':o=>o.decision==='deny'};
const out=process.argv[2];const rows=[];
for(const f in isDeny){const L=fs.readFileSync(f,'utf8').split('\n');let n=0,tot=0,all=0;
 L.forEach((l,i)=>{if(!l)return;let o;try{o=JSON.parse(l)}catch{return};const t=Date.parse(o.t||o.ts);if(!(t>=SINCE))return;all++;if(isDeny[f](o)){n++;rows.push({f,line:i+1,o})}});
 console.log(f,'rows since 11-20:',all,'denials:',n)}
fs.writeFileSync(out,rows.map(r=>JSON.stringify(r)).join('\n'));
