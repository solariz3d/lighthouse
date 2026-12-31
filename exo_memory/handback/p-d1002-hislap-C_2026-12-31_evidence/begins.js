// the starts: every moment of the lap from which the practice car stays on the road for 1 s and is no more than 10 km/h down, on the ground; not for any repository
const fs=require('fs'),H=__dirname+'/',rd=f=>{const L=fs.readFileSync(f,'utf8').trim().split('\n').map(l=>l.split('\t')),h=L.shift();return L.map(r=>Object.fromEntries(h.map((k,i)=>[k,+r[i]])))}
const T=rd(H+'tab/2026-12-30_044329_thunderhead_raceway.tab'),by=new Map(T.map((r,i)=>[r.t.toFixed(2),i])),out=[]
for(const m of rd(H+'look.tsv')){if(!(m.put&&!m.air&&!m.lost_1&&m.kmh_1>-10))continue
 let i=by.get(m.t.toFixed(2));if(i===undefined)i=T.findIndex(r=>Math.abs(r.t-m.t)<.007);const r=T[i];if(!r||Math.abs(r.row-m.row)>1.5)throw new Error('row '+m.t)
 const rate=(T[i+1].nose-T[i-1].nose)/(T[i+1].t-T[i-1].t);out.push(['thunderhead_raceway__no_dogbowls',r.row,r.d,r.v,r.way,r.nose,rate.toFixed(3),r.stick].join('\t'))}
fs.writeFileSync(H+'begins.txt',out.join('\n')+'\n');const v=out.map(l=>l.split('\t'));console.log(out.length,'starts, km/h',Math.round(v.reduce((a,r)=>a+r[3]*3.6,0)/v.length),'nose over 20:',v.filter(r=>Math.abs(r[5])>.349).length)
