// how hard a road falls away: at each row the bend of the height along the road's own up (over 20 m), as the speed above which a car on it carries nothing. node crest.js <road> <from> <to> <step>
const fs=require('fs'),[k,a,b,st]=process.argv.slice(2),L='Z:/consonance/a-d1002/ground/road/line/',rd=f=>fs.readFileSync(L+f,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number))
const p=rd('t180_profile_'+k+'.csv'),u=rd('t180_up_'+k+'.csv'),n=p.length,at=i=>p[((i%n)+n)%n]
const free=i=>{const w=10,P=at(i),A=at(i-w),B=at(i+w),up=u[((i%n)+n)%n].slice(-3),d=j=>P[j+1]*0+0;const c=[1,2,3].map(j=>(A[j]+B[j]-2*P[j]));const s=(Math.hypot(P[1]-A[1],P[2]-A[2],P[3]-A[3])+Math.hypot(B[1]-P[1],B[2]-P[2],B[3]-P[3]))/2;const kap=(c[0]*up[0]+c[1]*up[1]+c[2]*up[2])/s/s;return kap<0?3.6*Math.sqrt(9.81*Math.max(up[1],0)/-kap):Infinity}
let m=[];for(let i=+a;i<=+b;i+=+st)m.push(i+':'+(free(i)===Infinity?'-':free(i).toFixed(0)));console.log(k,m.join(' '))
