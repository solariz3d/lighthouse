// the same stretches of road: his button and ours, 250 m pieces; only where both are flat with the nose under 15 degrees for half the piece
const {tsv,D}=require('./turb.js'),his=require('./his.js'),J=require('./jet.js');
const ours=f=>tsv(D+f).filter(r=>r.t>0);const ref=ours('big2r_again.tsv');const N=9386;
const h=his('C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv').filter(r=>r.t>18.8&&r.t<121);
for(const r of h){let b=1e9;for(const q of ref){const d=(q.x-r.x)**2+(q.z-r.z)**2+(q.y-r.y)**2;if(d<b){b=d;r.row=q.row}}r.far=Math.sqrt(b)}
require('fs').writeFileSync('his_rows.json',JSON.stringify(h));
const piece=(r,burn)=>{const o={};for(let i=0;i<r.length-1;i++){const dt=r[i+1].t-r[i].t;if(!(dt>0&&dt<.1))continue;const k=Math.floor(r[i].row/250)*250,p=o[k]??={T:0,S:0,B:0,v:0,s:0};p.T+=dt;p.v+=r[i].kmh*dt;const flat=(r[i].gas??0)>.95&&Math.abs(r[i].nose)<.262;if(flat){p.S+=dt;p.B+=r[i].burn*dt}p.s+=flat*dt}return o};
const F=['big2r_again','e_d421_big2r','e_d421_box','e_d421_p2own3','e_d421_wcb24'];
const us=F.map(f=>piece(ours(f+'.tsv').map(r=>({t:r.t,row:r.row,kmh:r.v*3.6,gas:r.p_gas,nose:r.nose,burn:r.p_burner>0}))));
const he=piece(h.map(r=>({...r,burn:+r.burn})));console.log('row | he: s, km/h, flat-straight s, button s |',F.join(' '),': button s of flat-straight s, km/h');
let hs=0,hb=0,u=F.map(()=>[0,0]);for(const k of Object.keys(he).map(Number).sort((a,b)=>a-b)){const p=he[k];if(p.S<.4)continue;hs+=p.S;hb+=p.B;console.log(String(k).padStart(5),p.T.toFixed(2),(p.v/p.T).toFixed(0),p.S.toFixed(2),p.B.toFixed(2),'|',us.map((o,i)=>{const q=o[k];if(!q)return'  -  ';u[i][0]+=q.S;u[i][1]+=q.B;return q.B.toFixed(2)+'/'+q.S.toFixed(2)+' '+(q.v/q.T).toFixed(0)}).join(' | '))}
console.log('button share on those pieces: he',(hb/hs).toFixed(2),'ours',u.map(x=>(x[1]/x[0]).toFixed(2)).join(' '));
// how long a press lasts
const hold=r=>{const o=[];let t=null;for(const q of r){if(q.burn&&t===null)t=q.t;if(!q.burn&&t!==null){o.push(q.t-t);t=null}}o.sort((a,b)=>a-b);return`presses ${o.length}, middle ${o.length?o[o.length>>1].toFixed(2):'-'} s, under 0.1 s: ${o.filter(x=>x<.1).length}`};
console.log('he',hold(h));for(const f of F)console.log(f,hold(ours(f+'.tsv').map(r=>({t:r.t,burn:r.p_burner>0}))));
