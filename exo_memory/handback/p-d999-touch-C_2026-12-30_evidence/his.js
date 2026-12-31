// his flights over Thunderhead's jump and ours: node his.js -> his.json, a table
const fs=require('fs');const P=require('Z:/consonance/c-d998/passes.js');const R=P.R,LIP=5322,LAND=(()=>{let k=LIP+1;while(R.air[k%R.n]||0)k++;return k})();
console.log('air rows',LIP,LAND);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const a=R.at(LIP),b=R.at(LAND);let d=[b[0]-a[0],0,b[2]-a[2]];const gap=Math.hypot(d[0],d[2]);d=d.map(x=>x/gap);const e=R.at(LAND+10),slope=Math.atan2(e[1]-b[1],Math.hypot(e[0]-b[0],e[2]-b[2]));
const all=P.ours().concat(P.his()),out=[];
for(const A of all)for(let i=1;i<A.S.length;i++){const p=A.S[i-1],s=A.S[i];const Z=q=>(q.pos[0]-a[0])*d[0]+(q.pos[2]-a[2])*d[2];
 if(!(Z(p)<0&&Z(s)>=0&&Math.hypot(...s.pos.map((x,j)=>x-a[j]))<15&&s.v>40&&dot(s.vel,d)>30))continue;
 const Q=A.S.filter(q=>q.t>s.t-2.5&&q.t<s.t+4.5).map(q=>({t:q.t-s.t,z:Z(q),y:q.pos[1]-a[1],vz:dot(q.vel,d),vy:q.vel[1],v:Math.hypot(...q.vel),pitch:Math.asin(q.fwd[1])*57.2958,gas:q.gas,brake:q.brake,burn:q.burn,jack:q.jack,stick:q.stick,on:q.ld?q.ld.filter(x=>x>0).length:-1,off:q.off}));
 out.push({who:A.name,v:s.v,Q})}
fs.writeFileSync('Z:/consonance/c-d999/his.json',JSON.stringify({gap,slope,drop:a[1]-b[1],out}));
const S=slope*57.2958;console.log('gap',gap.toFixed(1),'slope',S.toFixed(1),'drop',(a[1]-b[1]).toFixed(1));
const spells=(Q,f)=>{const o=[];let s=null;for(const q of Q){if(f(q)){if(s===null)s=q.t;var l=q.t}else if(s!==null){o.push([s,l]);s=null}}if(s!==null)o.push([s,l]);return o.map(x=>x.map(y=>y.toFixed(2)).join('..')).join(' ')};
for(const o of out){const Q=o.Q;const has=Q.some(q=>q.on>=0);let td=null;if(has){const fly=Q.filter(q=>q.on>=0&&q.t>0.3);td=fly.find(q=>q.on>0)}
 // without wheels: the climb rate into the road ends
 if(!td){const into=q=>-(q.vy*Math.cos(slope)-q.vz*Math.sin(slope));let m=null;for(const q of Q)if(q.t>.3&&q.z>gap-5&&(!m||into(q)>into(m)))m=q;td=m}
 if(!td){console.log(o.who,'no touch');continue}
 const near=Q.filter(q=>q.t<td.t&&q.t>td.t-.06),q0=near[Math.floor(near.length/2)]||td;const into=-(q0.vy*Math.cos(slope)-q0.vz*Math.sin(slope));const top=Q.filter(q=>q.t>0&&q.t<td.t).reduce((m,q)=>q.y>m.y?q:m,{y:-99});
 const lip=Q.filter(q=>q.t<=0).pop();let hop='';if(has){const A2=Q.filter(q=>q.on>=0&&q.t>=td.t&&q.t<td.t+2);let T=0,nn=0,run=false,last=0;for(let k=1;k<A2.length;k++){if(A2[k].on<=2){T+=A2[k].t-A2[k-1].t;if(!run)nn++;run=true}else run=false;if(A2[k].on<4)last=A2[k].t-td.t}hop=`light ${T.toFixed(2)} in ${nn}, last off ${last.toFixed(2)}`}
 console.log(`${o.who} ${(o.v*3.6).toFixed(0)}km/h climb ${lip.vy.toFixed(1)} nose ${lip.pitch.toFixed(1)} | top ${top.y.toFixed(1)}m at ${top.t.toFixed(2)} | down ${td.t.toFixed(2)}s ${(td.z-gap).toFixed(1)}m past, into ${into.toFixed(1)} nose-slope ${(q0.pitch-S).toFixed(1)} ${(td.v*3.6).toFixed(0)}km/h | jack ${spells(Q,q=>q.jack)} | burn ${spells(Q,q=>q.burn)} | brake ${spells(Q,q=>q.brake>.05)} | gas0 ${spells(Q,q=>q.gas<.1)} | ${hop}`)}
