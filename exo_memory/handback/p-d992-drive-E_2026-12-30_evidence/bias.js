// what pushed the car off its line: per moment the push there was, the push the hands counted on, and what they asked for
const fs=require('fs'),W='C:/consonance-scratch/e-d992/',L='C:/consonance-scratch/l416-base/lines/',id='thunderhead_raceway__no_dogbowls';
const H=require(W+'driver/real/hands_laps.js'),{read}=require(W+'driver/real/hands_drive.js'),{dot,cross,sub,unit}=H;
const R=H.road(L+`t180_profile_${id}.csv`,L+`t180_up_${id}.csv`),D='Z:/consonance/e-d992/first/runs/E-52-first-drive/';
const cols=fs.readFileSync(D+'rec/rec_0000.tsv','utf8').split(/\r?\n/).find(l=>l.startsWith('H\tcols_S')).split('\t')[2].split(',');const c=k=>1+cols.indexOf(k);
const A=[];for(const f of fs.readdirSync(D+'rec').sort())for(const l of fs.readFileSync(D+'rec/'+f,'utf8').split(/\r?\n/)){const p=l.split('\t');if(p[0]==='A'&&p[2]==='1'&&+p[1]>13.8&&+p[1]<27.4&&p.length>cols.length)A.push({t:+p[1],p:[+p[c('x')],+p[c('y')],+p[c('z')]],pitch:+p[c('pitch')],roll:+p[c('roll')],hdg:+p[c('hdg')]})}
const S=read(fs.readFileSync(D+'custom_shaders_patch.log','utf8')).S.filter(x=>x.t>0&&x.t<14.1);
// a second-degree fit over 0.16 s each way: place, speed, acceleration
const fit=(t)=>{const q=A.filter(a=>Math.abs(a.t-t)<0.16);if(q.length<8)return null;const out=[[],[],[]];for(let j=0;j<3;j++){let m=Array.from({length:3},()=>[0,0,0,0]);for(const a of q){const x=a.t-t,b=[1,x,x*x];for(let r=0;r<3;r++){for(let s=0;s<3;s++)m[r][s]+=b[r]*b[s];m[r][3]+=b[r]*a.p[j]}}
 for(let i=0;i<3;i++){const d=m[i][i];m[i]=m[i].map(v=>v/d);for(let r=0;r<3;r++)if(r!==i){const g=m[r][i];m[r]=m[r].map((v,z)=>v-g*m[i][z])}}out[0][j]=m[0][3];out[1][j]=m[1][3];out[2][j]=2*m[2][3]}return out};
const SET={press:.446,speed:.353,bend:.30,nose:28.9};
console.log('row off kmh slide° | push needed for the bend at the line | push there WAS | PUSH formula at that slide | wanted extra (off,head) | lean of car up against road up');
const t0=13.294;for(const s of S.filter((x,i)=>i%8==0&&x.row>150)){const f=fit(s.t+t0);if(!f)continue;const k=R.w(Math.round(s.row)),u=R.U[k],e=R.E[k],v=Math.hypot(...f[1]);const was=dot(f[2],e)+9.81*e[1],need=v*v*R.BEND[k]+9.81*e[1];
 const sag=dot(sub(R.T[R.w(k+8)],R.T[R.w(k-8)]),u)/16,press=v*v*sag+9.81*u[1],F=Math.tanh(s.slide/SET.bend)*(SET.press*press+SET.speed*v)+SET.nose*Math.sin(s.slide);
 const g=unit(f[1]),h=Math.atan2(dot(cross(R.T[k],g),u),dot(R.T[k],g)),sw=1.1,extra=-v*2*.9*sw*h-sw*sw*s.off_m;
 console.log(s.row.toFixed(0),s.off_m,s.kmh.toFixed(0),(s.slide*57.3).toFixed(1),'|',need.toFixed(1),'|',was.toFixed(1),'|',F.toFixed(1),'|',extra.toFixed(1),'| miss',(was-need-extra).toFixed(1),'press',press.toFixed(0),'turn*v',(s.turn*s.v||s.turn*v).toFixed(1),'path in road',(dot(cross(g,f[2]),u)).toFixed(1))}
