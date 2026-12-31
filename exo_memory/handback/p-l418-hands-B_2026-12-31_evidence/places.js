// places.js <data folder> <track> <n>: bends that need 12 degrees or more with light wheels in them or up to 0.3 s before: the angle needed there beside `far` at the least weight
const D='C:/consonance-scratch/b-l418/driver/real/',fs=require('fs'),{road}=require(D+'hands_laps.js');const [,,C,T,n=5]=process.argv,G=9.81;
const R=road(`${C}/t180_profile_${T}.csv`,`${C}/t180_up_${T}.csv`),L=fs.readFileSync(`${C}/t180_speeds_${T}.csv`,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
const N=R.n,V=L.map(l=>+l[1]/3.6),wt=[],nd=[];for(let k=0;k<N;k++){const a=R.T[R.w(k-8)],b=R.T[R.w(k+8)],v=V[k],sag=a.reduce((s,x,i)=>s+(b[i]-x)*R.U[k][i],0)/16;wt.push(Math.max(1,v*v*sag+G*R.U[k][1])+.17*v+.0009*v*v);nd.push(v*v*R.BEND[k]+G*R.E[k][1])}
const far=w=>12+3.2*w/G,ang=(x,w)=>{const W=w/G,top=G*1.08*W**.943,q=Math.min(1,Math.abs(x)/top);return far(w)*(1-(1-q)**(1/2.4))};
const P=[];for(let k=0;k<N;k++){const a=ang(nd[k],wt[k]);if(a<12)continue;let lo=1e9,at=k;for(let j=k-Math.floor(.3*V[k]);j<=k;j++){const q=(j+N)%N;if(wt[q]<lo){lo=wt[q];at=q}}P.push([a/far(lo),k,at,lo,a])}
P.sort((x,y)=>y[0]-x[0]);const out=[];for(const p of P)if(p[1]>400&&p[1]<N-400&&out.every(q=>Math.abs(q[1]-p[1])>350)){out.push(p);if(out.length>=+n)break}
console.log(T,N,'rows;',P.filter(p=>p[0]>1).length,'rows of',P.length,'in bends past `far` of the light place');for(const p of out)console.log(`row ${p[1]} ${(V[p[1]]*3.6).toFixed(0)} km/h needs ${p[4].toFixed(0)} deg; light at ${p[2]}: ${p[3].toFixed(0)} m/s2, far ${far(p[3]).toFixed(0)} deg; share ${p[0].toFixed(2)}`);
