// sideways push asked for each unit of press (road over 6 m), at the speed asked and at other shares: node ratio.cjs <name> <id> <share> <rows,...>
const fs=require('fs'),[N,I,sh,Q]=process.argv.slice(2),rd=k=>fs.readFileSync(`${N}/line/t180_${k}_${I}.csv`,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
const P=rd('profile').map(c=>c.map(Number)),n=P.length,w=r=>((r%n)+n)%n,U=new Map(rd('up').map(c=>[w(+c[0]-1),c.slice(1,4).map(Number)])),V=rd('speeds'),d=(p,q)=>p.reduce((s,x,i)=>s+x*q[i],0);
const g=(r,f,h=6)=>{r=w(r);const a=P[w(r-h)],m=P[r],b=P[w(r+h)],k=[1,2,3].map(i=>(a[i]+b[i]-2*m[i])/(h*h)),u=U.get(r)||[0,1,0],v=Math.max(f*V[r][1],+V[r][2])/3.6,t=[1,2,3].map(i=>(b[i]-a[i])/(2*h)),e=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];return[Math.abs(v*v*d(k,e)+9.81*e[1]),v*v*d(k,u)+9.81*u[1]]};
const avg=(r,f)=>{let s=0,p=0;for(let q=r-6;q<=r+6;q++){const x=g(q,f);s+=x[0];p+=x[1]}return s/p};
for(const r of Q.split(',').map(Number))console.log(`${N} row ${r}: `+[.4,+sh,.8,1].map(f=>`at ${f}: ${avg(r,f).toFixed(2)}`).join('  '));
const over=[];for(let r=0;r<n;r++){const a=avg(r,+sh);if(a>.8&&g(r,+sh)[1]>20&&P[r][7]!==1){if(over.length&&r-over[over.length-1][1]<30){const o=over[over.length-1];o[1]=r;o[2]=Math.max(o[2],a)}else over.push([r,r,a])}}
console.log(`${N}: stretches with more than 0.8 sideways for 1 of press: ${over.length}: `+over.sort((a,b)=>b[2]-a[2]).slice(0,9).map(o=>`${o[0]}-${o[1]} (${o[2].toFixed(2)})`).join(', '));
