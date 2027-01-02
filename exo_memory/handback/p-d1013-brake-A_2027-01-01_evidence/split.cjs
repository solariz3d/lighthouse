// split.cjs: every lap of today's drives that reaches the Cup Corner, as a file from the drive's start to that lap's row 8,000 (or its end) -> cup/laps/<drive>.<lap>[_L].tsv
const fs=require('fs');const LOST=new Set(['dd_c.2','dg_b.2','dg_a.2','dg_c.2','dd_b.2']);
for(const n of process.argv.slice(2)){const L=fs.readFileSync(`Z:/consonance/e-d1006/read/e_d906_${n}.tsv`,'utf8').trim().split('\n');const h=L[0].split('\t'),R=h.indexOf('row'),P=h.indexOf('phase');const q=L.slice(1).map(l=>{const w=l.split('\t');return[+w[R],+w[P]]});let lap=1;const ends=[];
for(let i=1;i<q.length;i++){if(q[i-1][0]>8000&&q[i][0]<1000&&q[i][1]===1)lap++;if(q[i][0]>=7300&&q[i-1][0]<7300)ends.push([lap,i])}
for(const[k,i]of ends){let e=i;while(e<q.length&&q[e][0]<8000&&q[e][0]>7000)e++;const nm=`${n}.${k}`;fs.writeFileSync(`cup/laps/${nm}${LOST.has(nm)?'_L':''}.tsv`,[L[0],...L.slice(1,e+1)].join('\n')+'\n');console.log(nm,LOST.has(nm)?'LOST':'',e,'last row',q[Math.min(e,q.length-1)][0].toFixed(0))}}
