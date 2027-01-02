// bends.cjs <trace a> <trace b> [start=0] [step=250]: median time over each stretch for every car that passed it, both drivers; medians of speed, most nose and least room in it
const fs=require('fs');const [a,b,st='0',step='250']=process.argv.slice(2),S=+step
const read=f=>{const c={};for(const l of fs.readFileSync(f,'utf8').trim().split('\n').slice(1)){const v=l.split('\t').map(Number);if(v[0]!==+st||v[2]<0)continue;(c[v[1]]??=[]).push(v)}return Object.values(c)}
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN}
const A=read(a),B=read(b),max=Math.max(...A.flat().map(v=>v[2]))
const seg=(D,k)=>{const o={t:[],n:[],r:[],v:[],in:0,lost:0};for(const c of D){const w=c.filter(v=>v[2]>=k&&v[2]<k+S+10);if(!w.length)continue;o.in++;const e=w.find(v=>v[14]&&v[2]<k+S);if(e){o.lost++;continue}const z=w.at(-1);if(z[2]<k+S-1)continue;o.t.push(z[4]-w[0][4]);o.v.push(Math.min(...w.map(v=>v[5]*3.6)));o.n.push(Math.max(...w.map(v=>Math.abs(v[6]*57.3))));o.r.push(Math.min(...w.map(v=>Math.min(v[11],v[12]))))}return o}
let sum=0;console.log('from   row | s a     s b    b-a   | least km/h | most nose | least room m | lost a, b')
for(let k=0;k<max-S/2;k+=S){const p=seg(A,k),q=seg(B,k),d=med(q.t)-med(p.t);if(Number.isFinite(d))sum+=d;const row=A[0].find(v=>v[2]>=k)?.[3]
console.log(String(k).padStart(5),String(Math.round(row)).padStart(5),'|',med(p.t).toFixed(2),med(q.t).toFixed(2),d.toFixed(2).padStart(6),'|',med(p.v).toFixed(0),med(q.v).toFixed(0),'|',med(p.n).toFixed(0),med(q.n).toFixed(0),'|',med(p.r).toFixed(1),med(q.r).toFixed(1),'|',p.lost+'/'+p.in,q.lost+'/'+q.in)}
console.log('sum b-a',sum.toFixed(2))
