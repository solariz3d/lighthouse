// the running frames by quarter: is a place one speed or two, and does a planted 3 ms come out when like is set against like?
const fs=require('fs');const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))]};const f=x=>x==null?'-':x.toFixed(2);
for(const r of process.argv.slice(2)){let j;try{j=JSON.parse(fs.readFileSync(`round-${r}/lanes.json`))}catch{continue}
 console.log('ROUND',r);
 for(const p of j.raw.lanes){const g=k=>p.plants.flatMap(x=>x[k]?x[k].gaps.slice(1):[]);const n=g('nothing'),s=g('script'),c=g('card'),L=p.long.gaps;
  const h=[0,3,4,5,6,8,10,15,99];console.log(p.id.padEnd(8),'long spell p10/p25/p50/p75/p90',[.1,.25,.5,.75,.9].map(x=>f(q(L,x))).join(' '),'| spread',h.slice(0,-1).map((lo,i)=>`${lo}-${h[i+1]}:${Math.round(100*L.filter(x=>x>=lo&&x<h[i+1]).length/L.length)}%`).join(' '));
  console.log('   planted, change at p10/p25/p50/p75: script',[.1,.25,.5,.75].map(x=>f(q(s,x)-q(n,x))).join(' '),'| card',[.1,.25,.5,.75].map(x=>f(q(c,x)-q(n,x))).join(' '));
  const one=k=>p.plants.map(x=>x[k]&&x[k].script).map(v=>Array.isArray(v)?v.reduce((a,b)=>a+b,0)/v.length:v);console.log('   script a frame, by spell: nothing',one('nothing').map(f).join(' '),'| planted',one('script').map(f).join(' '));
  let runs=0,slow=false;for(const x of L){const now=x>5;if(now!==slow){runs++;slow=now}}console.log('   changes between fast and slow in the long spell:',runs,'of',L.length,'frames');}
 for(const v of j.raw.beside.views){const g=k=>v.running[k].flatMap(x=>x.gaps.slice(1));console.log('cars',v.id,'shipped',[.1,.25,.5,.75].map(x=>f(q(g('a'),x))).join(' '),'| boxes of 30',[.1,.25,.5,.75].map(x=>f(q(g('b'),x))).join(' '))}}
