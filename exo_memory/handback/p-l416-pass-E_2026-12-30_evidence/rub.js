// node rub.js <run>:<cars>...: every touch: side by side, or into a tail; how hard (speed lost by each in the half second after, beyond what the same driver loses there alone is not taken out), who left the road after
const BB='C:/consonance-scratch/c-l405-rec/consonance/benches/world/race-paths/',R=require(BB+'read.js'),L='C:/consonance-scratch/l416-base/lines/',T='thunderhead_raceway__no_dogbowls.csv',G='C:/consonance-scratch/l416-game/runs/';
const l=R.line(L+'t180_profile_'+T,L+'t180_up_'+T,''),N=l.n;
for(const a of process.argv.slice(2)){const[run,nc]=a.split(':'),g=Array.from({length:+nc},(_,i)=>R.record(G+run,i+1,l)),at=(k,t)=>g[k].track.reduce((p,q)=>Math.abs(q.t-t)<Math.abs(p.t-t)?q:p);let n=0;
for(let i=0;i<+nc;i++)for(let j=i+1;j<+nc;j++){let last=-9;for(const t of g[i].hits)if(t-last>1&&g[j].hits.some(q=>Math.abs(q-t)<0.15)){last=t;n++;const x=at(i,t-0.06),y=at(j,t-0.06),d=((y.row-x.row)%N+1.5*N)%N-N/2,lat=y.off-x.off,b=d>0?[i,x,j,y]:[j,y,i,x];
const kind=Math.abs(lat)>=1.6?'side by side':'INTO THE TAIL';const v=k=>`${at(k,t-0.1).kmh.toFixed(0)} > ${at(k,t+0.5).kmh.toFixed(0)}`;
console.log(`${run} ${t.toFixed(1)} s row ${x.row.toFixed(0)}: car ${b[0]+1} behind ${b[2]+1}, ${kind} (${Math.abs(d).toFixed(1)} m along, ${Math.abs(lat).toFixed(1)} across) | ${b[0]+1}: ${v(b[0])} km/h, ${b[2]+1}: ${v(b[2])} | off the road within 5 s: ${[i,j].filter(k=>g[k].left.some(z=>z.t>=t&&z.t<t+5)).map(k=>k+1).join(',')||'nobody'}`);}}
if(!n)console.log(run,'no touch between two cars');}
