// near straights of a road file as straights.js makes them for Thunderhead: radius over 500 m by the middle, over 30 m. node near.js <road.txt> <out>
const fs=require('fs'),T=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/),n=+T.find(l=>l.startsWith('n=')).slice(2),e=+T.find(l=>l.startsWith('every=')).slice(6)
const Q=T.filter(l=>/^-?\d/.test(l)).map(l=>l.split(',').slice(0,3).map(Number)),m=Q.length
const P=Array.from({length:n},(_,i)=>{const u=i/e,k=Math.floor(u),a=Q[k%m],b=Q[(k+1)%m];return a.map((x,j)=>x+(b[j]-x)*(u-k))})
const rad=i=>{const w=15,a=P[(i-w+n)%n],b=P[i],c=P[(i+w)%n],u=b.map((v,k)=>v-a[k]),v=c.map((x,k)=>x-b[k]),nu=Math.hypot(...u),nv=Math.hypot(...v),d=Math.min(1,u.reduce((s,x,k)=>s+x*v[k],0)/nu/nv),an=Math.acos(d);return an<1e-6?1e9:(nu+nv)/2/an}
const r=P.map((_,i)=>rad(i)>500);fs.writeFileSync(process.argv[3],r.map(x=>x?1:0).join('\n')+'\n');console.log(n,m,'near straight',(100*r.filter(x=>x).length/n).toFixed(0)+' %')
