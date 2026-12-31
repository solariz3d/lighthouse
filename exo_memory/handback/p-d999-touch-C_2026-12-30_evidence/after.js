const J=JSON.parse(require('fs').readFileSync('his.json'));const S=J.slope*57.2958,sl=J.slope;
const td={'ours 1':[2.07],'his 043346':[1.59],'his 043910':[1.76],'his 044329':[1.59,1.75]};const n={};
for(const o of J.out){const L=td[o.who];if(!L)continue;const i=n[o.who]=(n[o.who]??-1)+1;const T=L[i];if(T===undefined)continue;console.log('\n'+o.who,(o.v*3.6|0)+' km/h');
 let l1='',c=0;for(let t=T-.3;t<T+1.05;t+=.05){const q=o.Q.reduce((m,x)=>Math.abs(x.t-t)<Math.abs(m.t-t)?x:m);const past=q.z-J.gap;const h=(q.y+J.drop-past*Math.tan(sl))*Math.cos(sl);
  const a=o.Q.filter(x=>Math.abs(x.t-t)<.04);const q2=a[a.length-1],q1=a[0];const w=(q2.pitch-q1.pitch)/(q2.t-q1.t);
  console.log(`${(t-T).toFixed(2)} past ${past.toFixed(0)} h ${h.toFixed(2)} into ${(-(q.vy*Math.cos(sl)-q.vz*Math.sin(sl))).toFixed(1)} nose ${(q.pitch-S).toFixed(1)} turn ${w.toFixed(0)} on ${q.on} gas ${(+q.gas).toFixed(1)} br ${(+q.brake).toFixed(1)} bu ${q.burn??'-'} v ${(q.v*3.6)|0}`)}}
