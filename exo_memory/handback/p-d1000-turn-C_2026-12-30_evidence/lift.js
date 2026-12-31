// where wheels go light and the road bends behind it: the slide before, at, and after the lift, his and ours
const DIV=+process.argv[2]||1;
const fs=require('fs'),A=JSON.parse(fs.readFileSync('laps.json')),{R}=require('./passes9.js');const n=R.n,B=R.BEND,w=k=>((Math.round(k)%n)+n)%n;
const need=x=>{let s=0;for(let d=-8;d<=8;d++)s+=B[w(x[1]+d)];return(x[2]/3.6)**2*s/17+9.81*R.E[w(x[1])][1]};
const med=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},f=(x,d=0)=>Number.isFinite(x)?x.toFixed(d):'-';
const L=[];const at=[-1,-.8,-.6,-.5,-.4,-.3,-.2,-.1,0,.1,.2,.3,.45,.6,.8];
for(const a of A){const r=a.r;let last=-9;for(let i=1;i<r.length;i++){if(r[i][9]<0||r[i][9]>2||Math.abs(r[i][0]-last)<.6){if(r[i][9]>=0&&r[i][9]<=2)last=r[i][0];continue}
  if(r[i][0]<last&&last-r[i][0]<2)continue;let j=i;while(j<r.length-1&&r[j][9]>=0&&r[j][9]<=2&&r[j][0]-r[i][0]<2)j++;last=r[j][0];if(r[j][0]-r[i][0]<.03)continue;
  const t0=r[i][0],near=t=>{let b=null;for(let k=Math.max(0,i-400);k<Math.min(r.length,i+400);k++)if(!b||Math.abs(r[k][0]-t0-t)<Math.abs(b[0]-t0-t))b=r[k];return Math.abs(b[0]-t0-t)<.05?b:null};
  const aft=[.1,.2,.3,.4,.5,.6].map(near).filter(Boolean).map(need);if(aft.length<5)continue;const N=med(aft),g=Math.sign(N);if(Math.abs(N)<18)continue;
  const bef=[-1,-.8,-.6].map(near).filter(Boolean).map(x=>g*need(x));const S=at.map(t=>{const x=near(t);return x?g*x[3]:NaN}),NN=at.map(t=>{const x=near(t);return x?g*need(x):NaN}),ST=at.map(t=>{const x=near(t);return x?-g*x[4]:NaN});
  let on=NaN;for(let k=i;k>0&&t0-r[k][0]<1.5;k--)if(g*r[k][3]<3){on=t0-r[k][0];break}
  let light=0;for(let k=i;k<r.length&&r[k][0]-t0<.8;k++)if(r[k][9]>=0&&r[k][9]<=2)light+=Math.min(.05,r[k][0]-r[k-1][0]);
  L.push({who:a.name.slice(0,3),row:Math.round(r[i][1]),v:r[i][2],N:Math.abs(N),bef:med(bef),S,NN,ST,on,light,held:med(S.slice(-4))})}}
for(let i=L.length-1;i>=0;i--)if(L[i].S.some(x=>Math.abs(x)>75)||L[i].v<100)L.splice(i,1);
const G=[];for(const e of L.sort((a,b)=>a.row-b.row)){const l=G.find(h=>Math.abs(h.row-e.row)<35);l?l.z.push(e):G.push({row:e.row,z:[e]})}
const show=(nm,z)=>{console.log(nm.padEnd(10),'n',String(z.length).padStart(2),'km/h',f(med(z.map(e=>e.v))),'light',f(med(z.map(e=>e.light)),2),'bend after',f(med(z.map(e=>e.N))),'| nose out since',f(med(z.map(e=>e.on)),2),'s');console.log('   slide ',at.map((t,i)=>f(med(z.map(e=>e.S[i]))).padStart(4)).join(''));console.log('   asked ',at.map((t,i)=>f(med(z.map(e=>e.NN[i]))).padStart(4)).join(''));console.log('   stick%',at.map((t,i)=>f(100*med(z.map(e=>e.ST[i]))/(nm.startsWith("our")?DIV:1)).padStart(4)).join(''))};
console.log('s from lift',at.map(t=>String(t).padStart(4)).join(''));
for(const who of['his','our']){show(who+' ALL',L.filter(e=>e.who===who));show(who+' new bend',L.filter(e=>e.who===who&&e.bef<12))}
for(const h of G){const a=h.z.filter(e=>e.who==='his'),b=h.z.filter(e=>e.who==='our');if(a.length+b.length<3)continue;console.log('--- '+h.row);if(a.length)show('his',a);if(b.length)show('our',b)}
