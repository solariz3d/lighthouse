const fs=require('fs'),J='C:/consonance-scratch/e-d761-judge/';let s=20261222;const rnd=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;
const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const key=require('./key.cjs').map((x,i)=>({...x,id:'K'+(i+1)})),c=[1,2,3,4,5].flatMap(i=>require('./cand'+i+'.cjs')).map(x=>({...x,k:'cand',tree:'t1'}));
const N=8,b=Array.from({length:N},()=>[]);let p=0;for(const g of [sh(key.filter(x=>x.k==='false')),sh(key.filter(x=>x.k==='true')),sh(c)])for(const x of g)b[p++%N].push(x);
let q=0;const map={};b.forEach((l,i)=>{sh(l);let t='';for(const x of l){const id='Q'+String(++q).padStart(2,'0');map[id]={batch:i+1,id:x.id,k:x.k,title:x.title,at:x.at,tree:x.tree};t+=`## ${id}\nclaim: ${x.title}\nwhere: ${J}${x.tree}/${x.at}\nseverity claimed: ${x.sev}\nsteps: ${x.steps}\nlost: ${x.lost}\n\n`}fs.writeFileSync(J+`batch_${i+1}.md`,t)});
fs.writeFileSync('map.json',JSON.stringify(map,null,1));b.forEach((l,i)=>console.log(i+1,l.length,l.map(x=>x.k[0]).join('')));
