const J=require('./jet.js'),his=require('./his.js'),fs=require('fs'),d='C:/consonance-scratch/lib-s125/his_1230/';
const fs2=fs.readdirSync(d).filter(x=>x.endsWith('.tsv'));const E={on:[],off:[]};let chg=0,cl=0,clchg=0;
for(const f of fs2){const r=his(d+f);for(const[n,rule]of[['on',true],['off',false]]){const s=J.make();for(let i=1;i<r.length;i++){const dt=r[i].t-r[i-1].t;if(dt<=0||dt>.3){Object.assign(s,J.make());continue}const k=Math.max(1,Math.round(dt/.003));for(let j=0;j<k;j++)J.step(s,r[i-1],rule,dt/k);if(r[i].t>r[0].t+5&&r[i].kmh>60)E[n].push(Math.abs(s.boost-r[i].boost))}}
 const g=[];for(let i=1;i<r.length;i++)if(r[i].gear!==r[i-1].gear)g.push(r[i].t);chg+=g.length;
 for(let i=1;i<r.length;i++)if(r[i].kmh>40&&r[i].clutch<=.5){const dt=Math.min(.2,r[i].t-r[i-1].t);cl+=dt;if(g.some(t=>Math.abs(t-r[i].t)<.45))clchg+=dt}}
for(const n in E){const a=E[n].sort((x,y)=>x-y);console.log('clutch rule',n,'boost miss: middle',a[a.length>>1].toFixed(4),'90 %',a[a.length*.9|0].toFixed(4),'n',a.length)}
console.log('clutch half down s',cl.toFixed(1),'of it within 0.45 s of a gear change',clchg.toFixed(1),'changes of the gear figure',chg);
const r=his(d+'2026-12-30_044329_thunderhead_raceway.tsv');const i0=r.findIndex(x=>x.t>10.45);for(let i=i0;i<i0+22;i++)console.log([r[i].t,r[i].kmh,r[i].gear,r[i].rpm,r[i].clutch,+r[i].burn,r[i].boost].join(' '));
