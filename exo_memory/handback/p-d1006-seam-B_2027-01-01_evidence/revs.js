// engine turns in the game over what practice says for the same speed and gear, by nose and foot
const {tsv,D}=require('./turb.js');const fs=require('fs');const oldB=[2.857,2,1.667,1.333,1.053,.87].map(x=>x*2.333),hisB=[2.5,1.818,1.538,1.25,1,.87].map(x=>x*2.5);
const rv=(v,g,B)=>v/(.395+.057*(v/.395)*1e-3)*30/Math.PI*B[g-1];const c={};let down={T:0,game:0,prac:0,both:0},up={game:0,prac:0};
const add=(k,x)=>(c[k]??=[]).push(x);
const med=(a,p=.5)=>{a.sort((x,y)=>x-y);return a[a.length*p|0]};
const his=JSON.parse(fs.readFileSync('his_rows.json'));
const nk=n=>n<5?'0-5':n<12?'05-12':n<20?'12-20':n<30?'20-30':n<40?'30-40':n<55?'40-55':'55+';
const foot=p=>p.brake>.3?'brake':p.gas>.95?'flat':p.gas<.1?'off':'part';
for(const f of fs.readdirSync(D).filter(x=>x.endsWith('.tsv'))){const r=tsv(D+f).filter(x=>x.t>10&&x.phase===1),B=/_box/.test(f)?hisB:oldB;let s=0;for(const p of r){s=p.gear<1?0:s+.012;if(s<.15||p.v<25||p.load0+p.load1+p.load2+p.load3<8000)continue;add('ours '+foot({brake:p.p_brake,gas:p.p_gas})+' '+nk(Math.abs(p.nose)*57.3),p.rpm/rv(p.v,p.gear,B))}}
let s=0;for(let i=1;i<his.length;i++){const p=his[i];s=p.gear!==his[i-1].gear||p.clutch<.95?0:s+.02;if(s<.15||p.kmh<90||!p.ground)continue;const g=p.gear;if(g<1)continue;add('he   '+foot(p)+' '+nk(Math.abs(p.nose)*57.3),p.rpm/rv(p.kmh/3.6,g,hisB))}
for(const k of Object.keys(c).sort())if(c[k].length>40)console.log(k.padEnd(18),c[k].length,'revs, game over practice: middle',med(c[k]).toFixed(3),'10/90 %',med(c[k],.1).toFixed(2),med(c[k],.9).toFixed(2));
