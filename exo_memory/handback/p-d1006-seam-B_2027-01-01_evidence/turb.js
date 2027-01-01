// asked against arrived: our drives of the night, and his lap by the car's own sums. straight: nose under 8 degrees on the ground, over 100 km/h, foot flat
const fs=require('fs'),J=require('./jet.js'),his=require('./his.js'),D='C:/consonance-scratch/e-l421-out/read/';
const tsv=f=>{const L=fs.readFileSync(f,'utf8').trim().split(/\r?\n/),h=L[0].split('\t');return L.slice(1).map(l=>{const a=l.split('\t'),o={};h.forEach((k,i)=>{if(i<53)o[k]=+a[i]});return o})};
module.exports={tsv,D};if(require.main!==module)return;
const sum=(n,r)=>{let T=0,o={ask:0,pr:0,burn:0,turb:0,lost:0,late:0,core:0,bu:0,never:0};const s=J.make();let was=0,ho=0,holds=[],rise=[];
 for(let i=0;i<r.length-1;i++){const p=r[i],dt=r[i+1].t-p.t;if(!(dt>0&&dt<.1))continue;const k=Math.round(dt/.003)||1;for(let j=0;j<k;j++)J.step(s,p,false,dt/k);p.sth=s.th;p.sab=s.ab;p.push=s.push;p.pc=s.core/850;p.pb=s.bu/850;
  if(!(Math.abs(p.nose)<8*J.R&&p.ground&&p.kmh>100&&p.gas>.95))continue;T+=dt;o.ask+=p.ask*dt;o.pr+=p.burn*dt;o.burn+=(p.rb??p.sab)*dt;o.turb+=(p.rt??p.sth)*dt;o.core+=p.pc*dt;o.bu+=p.pb*dt}
 const c=x=>(x/T).toFixed(3);console.log(n.padEnd(15),'s',T.toFixed(1).padStart(5),'asked',c(o.ask),'pressed',c(o.pr),'| turbine',c(o.turb),'burner',c(o.burn),'| push m/s2 turbine',(o.core/T).toFixed(2),'burner',(o.bu/T).toFixed(2));return r};
const ours=f=>tsv(D+f).filter(r=>r.t>0).map(r=>({t:r.t,row:r.row,kmh:r.v*3.6,gas:r.p_gas,brake:r.p_brake,ask:+(r.override>0),burn:+(r.p_burner>0),rt:r.turbine,rb:r.burner,nose:r.nose,ground:r.load0+r.load1+r.load2+r.load3>0,clutch:1,core:r.heat_core,frame:r.heat_frame}));
// the sums against the record of our own drives first
let a=[],b=[];for(const f of['big2r_again.tsv','e_d421_box.tsv']){const r=ours(f),s=J.make();for(let i=0;i<r.length-1;i++){const dt=r[i+1].t-r[i].t;if(!(dt>0&&dt<.1))continue;for(let j=0;j<4;j++)J.step(s,r[i],false,dt/4);if(i>200){a.push(Math.abs(s.th-r[i+1].rt));b.push(Math.abs(s.ab-r[i+1].rb))}}}
const q=(a,p)=>a.sort((x,y)=>x-y)[a.length*p|0].toFixed(3);console.log('sums against our record: turbine middle',q(a,.5),'95 %',q(a,.95),'burner',q(b,.5),q(b,.95));
const files=fs.readdirSync(D).filter(f=>f.endsWith('.tsv'));for(const f of files){const r=ours(f);if(r.length>1000)sum(f.slice(0,-4),r)}
const h=his('C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv').filter(r=>r.t>18.8&&r.t<121);h.forEach(r=>{r.ask=+r.burn;r.burn=+r.burn});sum('HE, 101.2 lap',h);
