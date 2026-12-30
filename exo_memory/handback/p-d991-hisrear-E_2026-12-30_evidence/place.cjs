const {R}=require('./wheelturn.cjs');const {readProfile,placeAll}=require('C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d706-readers-B_2026-12-07_evidence/rec706.js');
const P=readProfile(process.argv[3]);const F=R.slice(0,6690).map(x=>({x:x.pos[0],y:x.pos[1],z:x.pos[2]}));placeAll(F,P);
const s=F.map(q=>P[Math.floor(q.row)]?.s),o=F.map(q=>q.off).sort((a,b)=>a-b);console.log('line',P[P.length-1].s,'m; off the line p50/p99',o[o.length>>1].toFixed(1),o[Math.floor(.99*o.length)].toFixed(1));
for(const l of [626,4000])console.log('at the lap line',s[l]);
for(const t of [69.30,76.77,78.84,81.48,84.87,88.11,110.40,170.64,177.90,182.85,186.03,188.94,191.97]){const i=Math.round(t/.03);console.log(t.toFixed(2),'lap',i>=4000?'second':'first',((i-(i>=4000?4000:626))*.03).toFixed(1)+' s',(s[i]/1000).toFixed(2)+' km','off',F[i].off.toFixed(1))}
