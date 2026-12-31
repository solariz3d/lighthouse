// the end of the kerb at the stop: for each end corner, how high its top stands over the nearest OTHER top surface just before it
const fs=require('fs');let s=fs.readFileSync('across.cjs','utf8').split('const seen=')[0];
s+=`
const at=W.findIndex(w=>w.t>58.255),F=frame(at),o=W[at].p,A=[...new Set([...near(o),...near(o.map((x,i)=>x+F.f[i]*5))])];
const loc=p=>{const d=sub(p,o);return[dt(d,F.f),dt(d,F.s),dt(d,F.up)-F.base]};
const top=(a,s,no)=>{let r=-9,nm='';for(const q of A){const [p0,p1,p2]=q.t.map(loc);const d=(p1[1]-p2[1])*(p0[0]-p2[0])+(p2[0]-p1[0])*(p0[1]-p2[1]);if(Math.abs(d)<1e-9)continue;const u=((p1[1]-p2[1])*(a-p2[0])+(p2[0]-p1[0])*(s-p2[1]))/d,v=((p2[1]-p0[1])*(a-p2[0])+(p0[0]-p2[0])*(s-p2[1]))/d;if(u<0||v<0||u+v>1)continue;const z=u*p0[2]+v*p1[2]+(1-u-v)*p2[2];if(z>r&&z<1.5){r=z;nm=q.n.replace('1ROAD_','').slice(0,4)}}return r<-8?'   -    ':r.toFixed(2)+nm};
console.log('heights of the top surface in the car frame at 58.26 s, m; across: side; down: metres ahead');const S=[-1.4,-1,-0.6,0,0.6,0.8,1,1.2,1.4,1.7,2,2.5,3];console.log('ahead',S.join('  '));
for(let a=-1;a<=6.01;a+=0.25)console.log(a.toFixed(2).padStart(5),S.map(x=>top(a,x)).join(' '));`;
fs.writeFileSync('step_run.cjs',s);
