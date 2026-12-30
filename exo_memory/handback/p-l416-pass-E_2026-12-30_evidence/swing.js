// how the car stands across the road when two touch: the angle of its nose to the road, at each touch. node swing.js run:cars
const fs=require('fs');const BB='C:/consonance-scratch/c-l405-rec/consonance/benches/world/race-paths/',R=require(BB+'read.js'),L='C:/consonance-scratch/l416-base/lines/',T='thunderhead_raceway__no_dogbowls.csv',G='C:/consonance-scratch/l416-game/runs/';
const l=R.line(L+'t180_profile_'+T,L+'t180_up_'+T,''),N=l.n;const o=[];
for(const a of process.argv.slice(2)){const[run,nc]=a.split(':'),g=Array.from({length:+nc},(_,i)=>R.record(G+run,i+1,l)),at=(k,t)=>g[k].track.reduce((p,q)=>Math.abs(q.t-t)<Math.abs(p.t-t)?q:p);
for(let i=0;i<+nc;i++)for(let j=i+1;j<+nc;j++){let last=-9;for(const t of g[i].hits)if(t-last>1&&g[j].hits.some(q=>Math.abs(q-t)<0.15)){last=t;const x=at(i,t),y=at(j,t),d=((y.row-x.row)%N+1.5*N)%N-N/2;o.push([Math.abs(d),Math.abs(y.off-x.off),Math.hypot(x.p[0]-y.p[0],x.p[1]-y.p[1],x.p[2]-y.p[2])]);}}}
o.sort((p,q)=>p[1]-q[1]);for(const[d,w,h]of o)console.log(`along ${d.toFixed(1)} across ${w.toFixed(1)} in a straight line ${h.toFixed(1)} m`);
