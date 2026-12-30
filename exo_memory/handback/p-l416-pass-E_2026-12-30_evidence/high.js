// node high.js: on the banks, how much road is free above the line and below it for a second car's middle (the room file: the edge less 2.85 m), and where it is enough to go past above (2.4 m beside)
const fs=require('fs');const q=fs.readFileSync('C:/consonance-scratch/l416-game/cars/room/t180_room_thunderhead_raceway__no_dogbowls.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number));
// bank_deg: which sign lifts which side? the line rides the high edge (Charlie), so on banks the mean room must be larger on the low side
const B=q.filter(r=>Math.abs(r[3])>8);const s=(f)=>f.reduce((p,x)=>p+x,0)/f.length;const pos=B.filter(r=>r[3]>0),neg=B.filter(r=>r[3]<0);
console.log('bank > 8 deg: left/right room',s(pos.map(r=>r[1])).toFixed(1),s(pos.map(r=>r[2])).toFixed(1),'| bank < -8: left/right',s(neg.map(r=>r[1])).toFixed(1),s(neg.map(r=>r[2])).toFixed(1));
const hiLeft=s(pos.map(r=>r[1]))<s(pos.map(r=>r[2]));const hi=r=>(r[3]>0)===hiLeft?r[1]:r[2],lo=r=>(r[3]>0)===hiLeft?r[2]:r[1];
console.log('rows on banks',B.length*5,'m; above: mean',s(B.map(hi)).toFixed(2),'| 2.4 m or more above on',(B.filter(r=>hi(r)>=2.4).length/B.length*100).toFixed(0)+' %, below on',(B.filter(r=>lo(r)>=2.4).length/B.length*100).toFixed(0)+' %');
let run=null;for(const r of q){const ok=Math.abs(r[3])>8&&hi(r)>=2.4;if(ok){run=run||[r[0],r[0],0,0];run[1]=r[0];run[2]=Math.max(run[2],hi(r));run[3]=r[3];}else if(run){if(run[1]-run[0]>=60)console.log(`  above is room at ${run[0]}-${run[1]}, up to ${run[2].toFixed(1)} m, bank ${run[3]}`);run=null;}}
