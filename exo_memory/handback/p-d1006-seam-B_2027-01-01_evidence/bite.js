// how often each of the game's own rules acts, in the record of the night's drives; seconds of the lap
const {tsv,D}=require('./turb.js'),fs=require('fs');const LIM=9200,G={old:[2.857,2,1.667,1.333,1.053,.87].map(x=>x*2.333),his:[2.5,1.818,1.538,1.25,1,.87].map(x=>x*2.5)};
const revs=(v,g,B)=>v/(.395+.057*(v/.395)*1e-3)*30/Math.PI*B[g-1];
const LIPS=[];const out=[];
const files=fs.readdirSync(D).filter(f=>f.endsWith('.tsv')&&!/^(t3test|kmore|hcalm)/.test(f));
// lips: rows where phase turns to air in any drive at a place more than once
for(const f of files){const r=tsv(D+f).filter(x=>x.t>0&&x.v>5),B=/_box/.test(f)||r[0].t<0?G.his:G.old;const o={T:0,runup:0,air:0,landing:0,over:0,burnerless:0,gasnot:0,brakenot:0,sticknot:0,hand:0,neutral:0,longn:0,lowwait:0,lowlip:0,held_up:0,jacks:0,wheels0:0};let since=9,n=0,w=0;const ev=[];
 for(let i=0;i<r.length-1;i++){const p=r[i],dt=Math.min(.05,r[i+1].t-p.t);if(!(dt>0))continue;o.T+=dt;if(p.phase===2)o.runup+=dt;if(p.phase===3)o.air+=dt;if(p.phase===4)o.landing+=dt;
  const foot=Math.max(-1,Math.min(1,p.foot)),gr=p.phase===1;if((p.override>0)!==(p.p_burner>0)){o.over+=dt;if(gr)o.burnerless+=dt}
  if(gr&&Math.abs(Math.max(0,foot)-p.p_gas)>.03)o.gasnot+=dt;if(gr&&Math.abs(Math.max(0,-foot)-p.p_brake)>.03)o.brakenot+=dt;if(Math.abs(Math.max(-1,Math.min(1,p.stick))-p.p_stick)>.03)o.sticknot+=dt;if(p.p_jacks>0)o.jacks+=dt;
  if(p.load0+p.load1+p.load2+p.load3<=0)o.wheels0+=dt;
  if(p.gear<1){n+=dt;o.neutral+=dt;since=0}else{if(n>.3){o.longn+=n;ev.push([n.toFixed(2),p.row|0,(p.v*3.6)|0])}n=0;since+=dt;
   if(p.gear>1&&since>=.25){const lower=p.rpm*B[p.gear-2]/B[p.gear-1],road=revs(p.v*Math.cos(0),p.gear-1,B),dn=lower<LIM*(p.p_brake>.05?.95:.85)&&road<LIM*1.04;if(dn&&p.p_gear>=p.gear){o.lowwait+=dt;if(p.p_brake<=.05)o.lowlip+=dt;w+=dt}else w=0}}}
 out.push([f.slice(0,-4),o,ev])}
const K=Object.keys(out[0][1]);console.log('drive'.padEnd(15),K.join(' '));for(const[n,o]of out)console.log(n.padEnd(15),K.map(k=>o[k].toFixed(k==='T'?0:2).padStart(k.length)).join(' '));
console.log('neutral over 0.3 s: s/row/kmh');for(const[n,,e]of out)if(e.length)console.log(n,e.slice(0,6).map(x=>x.join('/')).join(' '));
