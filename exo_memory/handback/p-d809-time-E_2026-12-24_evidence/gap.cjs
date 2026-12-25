const fs=require('fs');const L=(f,id,k=0)=>JSON.parse(fs.readFileSync(f)).spells.filter(s=>s.id===id)[k];
const D=L('gate6-D.json','gate'),B=L('road1-B.json','gate'),A=L('road2-A.json','gate'),C=L('gate5-C.json','gate');
for(const[n,s]of[['D earlier map',D],['A main',A],['B join',B],['C no rock',C]])console.log(n,s.median,'own',s.scriptOwn,'card',s.card,'draws',s.draws,'mean',s.mean,'tick',s.tick);
const ks=new Set([D,A,B].flatMap(s=>Object.keys(s.list.parts)));const n=(s,k)=>(s.list.parts[k]||[0])[0];
console.log('part: D A B');[...ks].map(k=>[k,n(D,k),n(A,k),n(B,k)]).filter(r=>r[1]!==r[3]||r[1]!==r[2]).sort((a,b)=>Math.abs(b[3]-b[1])-Math.abs(a[3]-a[1])).slice(0,45).forEach(r=>console.log(r.slice(1).join(' '),r[0]));
console.log('D gate reads',JSON.parse(fs.readFileSync('gate6-D.json')).spells.map(s=>s.id+' '+s.median).join(', '));
