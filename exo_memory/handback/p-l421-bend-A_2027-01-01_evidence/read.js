// read.js <pattern> [from row] [goal row]: of the cars that reach `from`, how many reach `goal`; where the others are lost, and what they did in the bend
const fs=require('fs');const re=new RegExp(process.argv[2]||'.'),FROM=+(process.argv[3]||8200),GOAL=+(process.argv[4]||8600),n=9393;
const med=a=>{a=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN};
console.log('job'.padEnd(34),'cars through   km/h at 8200 8250 8300 8350 8400 8450  most nose(signed) foot>.95% 8300-8450 stick | lost: middle row, how');
for(const f of fs.readdirSync('out').filter(f=>re.test(f)).sort()){const L=fs.readFileSync('out/'+f,'utf8').trim().split('\n'),h=L[0].split('\t'),ix=Object.fromEntries(h.map((x,i)=>[x,i]));const cars={};
 for(const l of L.slice(1)){const v=l.split('\t');(cars[v[1]]=cars[v[1]]||[]).push(v)}
 let inn=0,thr=0;const lost=[],how={},sp={},nose=[],flat=[],st=[];
 for(const c of Object.values(cars)){const r0=c.map(v=>+v[ix.on]);const lap=r0[r0.length-1]>n+100?n*Math.floor((r0[r0.length-1]-4000)/n+.0):0;const R=c.map(v=>{let x=+v[ix.on];return x>n?x-n:x});const last=R[R.length-1];if(!R.some(x=>x>=FROM)&&last<FROM)continue;inn++;const e=+c[c.length-1][ix.ended];if(last>=GOAL)thr++;else{lost.push(last);how[e]=(how[e]||0)+1}
  for(const m of[8200,8250,8300,8350,8400,8450]){const k=R.findIndex(x=>x>=m);if(k>=0)(sp[m]=sp[m]||[]).push(c[k][ix.speed]*3.6)}
  const B=c.filter((v,i)=>R[i]>=8300&&R[i]<8450);if(B.length){let b=0;for(const v of B){const q=v[ix.nose]*57.3;if(Math.abs(q)>Math.abs(b))b=q}nose.push(b);flat.push(B.filter(v=>v[ix.foot]>.95).length/B.length*100);st.push(med(B.map(v=>+v[ix.stick])))}}
 console.log(f.replace('.tsv','').padEnd(34),String(thr).padStart(3)+'/'+String(inn).padEnd(4),[8200,8250,8300,8350,8400,8450].map(m=>med(sp[m]||[]).toFixed(0).padStart(4)).join(' '),' nose',med(nose).toFixed(0).padStart(4),' flat',med(flat).toFixed(0).padStart(3),' stick',med(st).toFixed(2).padStart(5),'| lost',lost.length?med(lost).toFixed(0):'-',JSON.stringify(how))}
