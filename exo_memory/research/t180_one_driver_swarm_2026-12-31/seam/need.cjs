const fs=require('fs'),O='C:/consonance-scratch/l-one/driver/one/';const Z=require(O+'togo.js'),D=180/Math.PI,G=9.81;
const id='thunderhead_raceway__no_dogbowls',{car,road}=Z.open({car:'fine/car.json',carjs:O+'car.js',dir:'fine',id});
const tsv=f=>{const L=fs.readFileSync(f,'utf8').trim().split(/\r?\n/),h=L[0].split('\t');return L.slice(1).map(l=>{const c=l.split('\t'),o={};h.forEach((k,i)=>o[k]=+c[i]);return o})};
const his=tsv('C:/consonance-scratch/lib-research-1231/data/new_2026-12-30_044329_thunderhead.tsv').filter(r=>r.t>=18.82&&r.t<=120.045&&r.row);
const g=[];
const needAt=(row,d,v)=>{road.at(row,d,g);const n=(g[0]*v*v-g[2])/G,p=Math.max(0,g[1]*v*v+g[3])/G;return[n,p]};
const nose=(n,p,v,f=3)=>{n=Math.abs(n)*G;for(let a=0;a<45;a+=.1)if(car.hold(a/D,p*G,v,f)[0]>=n)return a;return 45};
const lap=JSON.parse(fs.readFileSync('fine/lap.json','utf8')),n=9629;
const md=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN};
const one=tsv('../JOIN/drive1/runs/C-1-e_d418_one1/record.tsv');
console.log('rows | HIM: d(off) kmh nose | bend needs: measured hold, by ROAD at his place | nose the car file asks for each || TABLE: d kmh nose, needs, asks || DRIVE 1: d kmh nose need asks');
for(let r=440;r<1700;r+=60){const a=his.filter(q=>q.row>=r&&q.row<r+60),b=lap.filter(q=>q.row%n>=r&&q.row%n<r+60),c=one.filter(q=>q.row>=r&&q.row<r+60);
 const A=a.map(q=>needAt(q.row,q.off,q.kmh/3.6)),B=b.map(q=>needAt(q.row%n,q.d,q.v)),C=c.map(q=>needAt(q.row,q.d,q.v));
 console.log(r,'|',md(a.map(q=>q.off)).toFixed(1),md(a.map(q=>q.kmh)).toFixed(0),md(a.map(q=>Math.abs(q.slide))).toFixed(1),'|',md(a.map(q=>Math.abs(q.hold_g))).toFixed(1),md(A.map(x=>Math.abs(x[0]))).toFixed(1),'press',md(a.map(q=>q.press_g)).toFixed(1),md(A.map(x=>x[1])).toFixed(1),'|',md(a.map(q=>nose(q.hold_g,q.press_g,q.kmh/3.6))).toFixed(1),md(a.map((q,i)=>nose(A[i][0],A[i][1],q.kmh/3.6))).toFixed(1),
 '||',md(b.map(q=>q.d)).toFixed(1),md(b.map(q=>q.v*3.6)).toFixed(0),md(b.map(q=>Math.abs(q.nose)*D)).toFixed(1),md(B.map(x=>Math.abs(x[0]))).toFixed(1),md(b.map((q,i)=>nose(B[i][0],B[i][1],q.v))).toFixed(1),
 '||',md(c.map(q=>q.d)).toFixed(1),md(c.map(q=>q.v*3.6)).toFixed(0),md(c.map(q=>Math.abs(q.nose)*D)).toFixed(1),md(C.map(x=>Math.abs(x[0]))).toFixed(1),md(c.map((q,i)=>nose(C[i][0],C[i][1],q.v))).toFixed(1))}
