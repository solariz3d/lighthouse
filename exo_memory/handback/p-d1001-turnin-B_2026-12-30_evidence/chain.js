// what holds the turn-in: per bend the rise of the slide the line asks here, of the one the hands ask (read ahead and evened), and of the one there; the lags, the stick's rate and its end.  node chain.js a1 a2
process.env.NO_COLOR='1';const fs=require('fs'),C=require('./cars.js'),D='C:/consonance-scratch/b-d994/driver/real/',{road,dot,cross,sub}=require(D+'hands_laps.js');
const P={press:.446,speed:.353,bend:.3,nose:28.9},push=(s,p,v)=>Math.tanh(s/P.bend)*(P.press*p+P.speed*v)+P.nose*Math.sin(s),sl=(w,p,v)=>{let lo=0,hi=.6;for(let i=0;i<22;i++){const m=(lo+hi)/2;push(m,p,v)<Math.abs(w)?lo=m:hi=m}return Math.sign(w)*hi*57.3};
const med=(a,p=.5)=>{const s=a.filter(Number.isFinite).sort((x,y)=>x-y);return s[Math.floor(p*(s.length-1))]},F=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'-';
for(const n of process.argv.slice(2)){const c=C[n],R=road(c.line,c.up);const SAG=[],W=k=>R.w(k);for(let k=0;k<R.n;k++)SAG[k]=dot(sub(R.T[W(k+8)],R.T[W(k-8)]),R.U[k])/16;
 let G=JSON.parse(fs.readFileSync(`rec_${n}.json`));const cn={};G.forEach(s=>cn[s.lap]=(cn[s.lap]||0)+1);const L=+Object.keys(cn).sort((a,b)=>cn[b]-cn[a])[0];G=G.filter(s=>s.lap===L);
 for(const s of G){const need=(k,h)=>{let b=0;for(let j=-h;j<=h;j++)b+=R.BEND[W(k+j)]/(2*h+1);const p=Math.max(1,s.v*s.v*SAG[W(k)]+9.81*R.U[W(k)][1]);return sl(s.v*s.v*b+9.81*R.E[W(k)][1],p,s.v)};
  s.line=need(s.k,0);s.ask=need(Math.floor(s.k+s.v*.1+.5),Math.floor(s.v*.1+.5));s.sd=s.slide*57.3}
 const free=G.map(s=>s.wheels?0:0);
 // turn-ins: |line| goes from under 3 to a peak over 8 and |sd| too, same sign, no light wheels
 const T=[];const N=G.length,load=s=>Array.isArray(s.wheels)?s.wheels.reduce((a,b)=>a+Math.max(0,b),0):s.press;
 const rise=(key,i0,i1,sg)=>{let pk=0;for(let i=i0;i<i1;i++)pk=Math.max(pk,sg*G[i][key]);let b=-1;for(let i=i0;i<i1;i++)if(sg*G[i][key]>=.9*pk){b=i;break}let a=b;while(a>0&&sg*G[a][key]>3)a--;let h=a;while(h<b&&sg*G[h][key]<pk/2)h++;return{pk,a:G[a].t,b:G[b].t,half:G[h].t,ia:a,ib:b}};
 for(let i=1;i<N;i++){const s=G[i],q=G[i-1];if(Math.abs(s.line)>3&&Math.abs(q.line)<=3){const sg=Math.sign(s.line);let e=i;while(e<N&&sg*G[e].line>3&&G[e].t-s.t<1.2)e++;let mx=0;for(let j=i;j<e;j++)mx=Math.max(mx,sg*G[j].line);if(mx<8)continue;let z=0;for(let j=i;j<Math.min(N,e);j++)if(G[j].press<4)z++;
   const x=rise('line',i,e,sg),y=rise('ask',Math.max(0,i-40),e,sg);let e2=Math.min(N-1,e+30);const w=rise('sd',i,e2,sg);if(w.pk<5)continue;let fast=0,end=0,m=0;for(let j=Math.max(1,y.ia);j<=w.ib;j++){m++;const r=Math.abs(G[j].stick-G[j-1].stick)/(G[j].t-G[j-1].t);if(r>2.9)fast++;if(Math.abs(G[j].stick)>.97)end++}
   T.push({k:s.k,v:s.v*3.6,light:z,x,y,w,fast:fast/m,end:end/m})}}
 const show=(nm,Z)=>console.log(n,nm.padEnd(12),'n',Z.length,'| 3deg->90%: line',F(med(Z.map(t=>t.x.b-t.x.a))),'ask',F(med(Z.map(t=>t.y.b-t.y.a))),'slide',F(med(Z.map(t=>t.w.b-t.w.a))),'| half reached after the line: ask',F(med(Z.map(t=>t.y.half-t.x.half))),'slide',F(med(Z.map(t=>t.w.half-t.x.half))),'| peak: line',F(med(Z.map(t=>t.x.pk)),1),'ask',F(med(Z.map(t=>t.y.pk)),1),'slide',F(med(Z.map(t=>t.w.pk)),1),'| stick at its rate',F(med(Z.map(t=>t.fast))*100,0)+'% (9 in 10:',F(med(Z.map(t=>t.fast),.9)*100,0)+'%) at its end',F(med(Z.map(t=>t.end))*100,0)+'%');
 show('all',T);const Q=T.filter(t=>!t.light);show('none light',Q);show('  <220',Q.filter(t=>t.v<220));show('  220-300',Q.filter(t=>t.v>=220&&t.v<300));show('  >300',Q.filter(t=>t.v>=300));
 // over the whole lap: best shift of the slide against the line's ask and the gain there
 const Y=G.filter((s,i)=>s.press>4);const at=(t,lo=0,hi=N-1)=>{while(hi-lo>1){const m=(lo+hi)>>1;G[m].t<=t?lo=m:hi=m}return G[lo]};const o=[];for(let d=-.2;d<=.301;d+=.02){let a=0,b=0,xx=0,yy=0,c=0;for(let i=0;i<Y.length;i+=3){const q=at(Y[i].t-d),l=q.line,z=Y[i].sd;xx+=l*l;yy+=z*z;c+=l*z}o.push([d,c/Math.sqrt(xx*yy),c/xx])}o.sort((a,b)=>b[1]-a[1]);console.log(n,'lap: slide goes with the line',F(o[0][1],3),'at a lag of',F(o[0][0]),'s, gain',F(o[0][2]));
 console.log(n,'stick past 97 %',F(100*G.filter(s=>Math.abs(s.stick)>.97).length/N,1)+'% of the lap');
 fs.writeFileSync(`turnins_${n}.json`,JSON.stringify(Q.map(t=>({k:t.k,v:t.v}))));}
