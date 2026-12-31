// what the car's own brakes and air must give (true row lengths, the slope taken out), asked and had: node need.cjs <th|cw|sk> <car folder's data> <share> <cache.json|-> [rows...]
const fs=require('fs'),[,,k,d,sh,c,...rows]=process.argv,s=+sh,F=w=>d+'/'+fs.readdirSync(d).find(f=>f.startsWith('t180_'+w+'_'));
const S=require('C:/consonance-scratch/e-d994/driver/real/speeds.js'),car=S.tyre(S.read(fs.readFileSync('Z:/consonance/a-d997/can/t180_car.txt','utf8')),d);
const R=S.road(F('profile'),F('up')),n=R.length,w=i=>((i%n)+n)%n,len=R.map((r,i)=>Math.hypot(...S.sub(R[w(i+1)].pos,r.pos)));
const Q=fs.readFileSync(F('speeds'),'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number)),v=Q.map(q=>Math.max(s*q[1],Math.min(q[2],q[1]))/3.6);
const N=20,dec=(at,i)=>{let D=0,h=0;for(let e=0;e<N;e++){if(R[w(i+e)].air)return NaN;D+=len[w(i+e)];h+=R[w(i+e)].T[1]/N}return(at(i)**2-at(i+N)**2)/2/D-9.81*h},ask=i=>v[w(i)];
const by=[];if(c!=='-')for(const x of JSON.parse(fs.readFileSync(c)).A)if(x[2]===1)(by[x[1]]??=[]).push(x);
const mean=(i,j,D=4)=>{const z=[];for(let e=-D;e<=D;e++)for(const x of by[w(i+e)]||[])z.push(x[j]);return z.length?z.reduce((a,b)=>a+b)/z.length:NaN},had=i=>mean(i,3)/3.6;
const hold=i=>{let h=0;for(let e=0;e<=N;e+=4)h=Math.max(h,S.brakeable(car,R,w(i+e),v[w(i+e)]));return h};
const line=i=>{let t=`${i} need ${dec(ask,i).toFixed(1)} of ${hold(i).toFixed(1)} held | ${(v[w(i)]*3.6).toFixed(0)}>${(v[w(i+N)]*3.6).toFixed(0)} slope ${(R[w(i)].T[1]*100).toFixed(0)}% row ${len[w(i)].toFixed(2)} m`;if(by.length){t+=` | had ${dec(had,i).toFixed(1)} at ${mean(i,3).toFixed(0)} pedal ${mean(i+N/2,13,10).toFixed(2)} most ${Math.max(...[...Array(N)].map((_,e)=>mean(i+e,13,1)||0)).toFixed(2)} press ${(mean(i+N/2,8,10)/9.81).toFixed(1)}`}return t};
const all=[];for(let i=0;i<n;i++){const q=dec(ask,i);if(q>0)all.push([i,q])}const T=[];for(const x of all.sort((a,b)=>b[1]-a[1])){if(T.every(y=>Math.abs(y[0]-x[0])>150))T.push(x);if(T.length>=10)break}
console.log(`== ${k} ${sh}, hardest ten`);for(const[i]of T.sort((a,b)=>a[0]-b[0]))console.log(line(i));
for(const z of rows){const[a,b]=z.split('-').map(Number);console.log('zone '+z);for(let i=a;i<=b;i+=20)console.log(line(i))}
if(by.length){let m=[],bands={};for(let i=0;i<n;i++){const q=dec(had,i),u=mean(i,3),p=mean(i+N/2,13,10);if(!(q>5)||!(p>.1))continue;const b=Math.floor(u/50)*50;(bands[b]??=[]).push([q,q/p,i])}for(const b in bands){const z=bands[b].sort((x,y)=>y[0]-x[0]);const r=z.map(x=>x[1]).sort((x,y)=>x-y);console.log(`had from ${b} km/h: most ${z[0][0].toFixed(1)} at ${z[0][2]}, for a whole pedal reckoned half ${r[r.length>>1].toFixed(0)}, ${z.length} rows`)}
let over=[];for(let i=0;i<n;i++){const e=had(i)-v[w(i)];if(e*3.6>4)over.push([i,e*3.6])}let g=[];for(const[i,e]of over){const l=g[g.length-1];if(l&&i-l[1]<30){l[1]=i;l[2]=Math.max(l[2],e)}else g.push([i,i,e])}console.log('over the ask by more than 4 km/h:',g.map(x=>`${x[0]}-${x[1]} +${x[2].toFixed(0)}`).join(', ')||'nowhere')}
