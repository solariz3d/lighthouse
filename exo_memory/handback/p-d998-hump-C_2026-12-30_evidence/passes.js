// his passes and ours in one shape: per moment t,row,off,high,v,slide,nose(pitch against the road),turn,stick,gas,brake,burn,jack,ld[4] N
const fs=require('fs'),path=require('path');const{road,dot,cross,sub,unit}=require('C:/consonance-scratch/c-d994/driver/real/hands_laps.js');
const LN='Z:/consonance/e-d997/whole/th80o/line/',T='thunderhead_raceway__no_dogbowls';const R=road(LN+'t180_profile_'+T+'.csv',LN+'t180_up_'+T+'.csv');
const DEG=57.2958;
function lay(S){let last=-1;for(const s of S){let b=1e9,bk=-1;const lo=last<0?0:last-30,hi=last<0?R.n:last+60;for(let q=lo;q<hi;q++){const d=sub(R.at(q),s.pos),e=dot(d,d);if(e<b){b=e;bk=R.w(q)}}
  if(b>2500){last=-1;s.k=-1;continue}last=s.k=bk;const d=sub(s.pos,R.at(bk));s.row=bk+dot(d,R.T[bk]);s.off=dot(d,R.E[bk]);s.high=dot(d,R.U[bk]);const u=R.U[bk],fl=q=>unit(sub(q,u.map(z=>z*dot(q,u)))),ang=(p,q)=>Math.atan2(dot(cross(p,q),u),dot(p,q))*DEG;
  s.v=Math.hypot(...s.vel);if(s.v<8)continue;s.slide=ang(fl(s.vel),fl(s.fwd));s.head=ang(R.T[bk],fl(s.vel));s.hdg=ang(R.T[bk],fl(s.fwd));s.nose=Math.asin(dot(s.fwd,u))*DEG;s.rise=dot(s.vel,u)}
 return S}
const D='C:/consonance-scratch/lib-s125/his_1230/';
function his(){const out=[];for(const f of fs.readdirSync(D).filter(x=>/tsv$/.test(x)).sort()){let cS,cF;const S=[],F=[];for(const l of fs.readFileSync(D+f,'utf8').split(/\r?\n/)){const p=l.split('\t');if(p[0]==='H'){if(p[1]==='cols_S')cS=p[2].split(',');if(p[1]==='cols_F')cF=p[2].split(',')}
   const mk=c=>{const g=k=>+p[1+c.indexOf(k)];return{t:g('t'),pos:[g('x'),g('y'),g('z')],vel:[g('vx'),g('vy'),g('vz')],stick:g('steer')/180,gas:g('gas'),brake:g('brake'),clutch:g('clutch'),burn:g('btn')&32?1:0,jack:g('btn')&31,btn:g('btn')}};
   if(p[0]==='S'&&cS){const o=mk(cS),g=k=>+p[1+cS.indexOf(k)];o.fwd=[g('lx'),g('ly'),g('lz')];o.gear=g('gear');S.push(o)}
   if(p[0]==='F'&&cF){const o=mk(cF),g=k=>+p[1+cF.indexOf(k)];o.ld=['ldFL','ldFR','ldRL','ldRR'].map(g);o.tr=['trFL','trFR','trRL','trRR'].map(g);F.push(o)}}
  // the fast frames hold no heading: taken between the slow ones
  let i=0;for(const o of F){while(i<S.length-2&&S[i+1].t<o.t)i++;const a=S[i],b=S[i+1],u=Math.max(0,Math.min(1,(o.t-a.t)/(b.t-a.t)));o.fwd=unit(a.fwd.map((x,q)=>x+(b.fwd[q]-x)*u));o.gear=a.gear}
  const inF=new Set(F.map(o=>Math.round(o.t*25)));const A=F.concat(S.filter(s=>!inF.has(Math.round(s.t*25)))).sort((a,b)=>a.t-b.t);out.push({name:'his '+f.slice(11,17),S:lay(A)})}return out}
const DR='Z:/consonance/e-d997/whole/drives/';
function ours(which=['1-thunderhead','4-three-laps']){const out=[];for(const w of which){const run=DR+w+'/runs/'+fs.readdirSync(DR+w+'/runs')[0];let c;const S=[];for(const f of fs.readdirSync(run+'/rec').filter(x=>/^rec_\d+\.tsv$/.test(x)).sort())for(const l of fs.readFileSync(run+'/rec/'+f,'latin1').split(/\r?\n/)){const p=l.split('\t');if(p[0]==='H'&&p[1]==='cols_S')c=p[2].split(',');if(p[0]!=='A'&&p[0]!=='S'||!c||p[2]!=='1'||p.length<=c.length)continue;const g=k=>+p[1+c.indexOf(k)];S.push({t:g('t'),pos:[g('x'),g('y'),g('z')],hd:g('hdg'),vd:g('vdir'),pitch:g('pitch'),stick:g('steer'),gas:g('gas'),brake:g('brake'),gear:g('gear'),ld:[0,1,2,3].map(i=>g('lk'+i)),tr:[0,1,2,3].map(i=>g('tr'+i))})}
  const L=fs.readFileSync(run+'/custom_shaders_patch.log','latin1').split(/\r?\n/).flatMap(l=>l.split(' | ')).map(l=>l.replace(/^.*?(REAL\t)/,'$1')).filter(l=>/^REAL\t\d/.test(l)).map(l=>l.split('\t'));
  const Q=[];for(const s of S)if(!Q.length||s.t-Q[Q.length-1].t>=.0045)Q.push(s);for(let i=0;i<Q.length;i++){const p=Q[Math.max(0,i-2)],q=Q[Math.min(Q.length-1,i+2)],s=Q[i];s.vel=sub(q.pos,p.pos).map(z=>z/Math.max(1e-3,q.t-p.t));const h=s.hd/DEG,e=s.pitch/DEG;s.fwd=[Math.sin(h)*Math.cos(e),Math.sin(e),Math.cos(h)*Math.cos(e)]}
  out.push({name:'ours '+w[0],S:lay(Q),L})}return out}
module.exports={R,lay,his,ours,DEG};
