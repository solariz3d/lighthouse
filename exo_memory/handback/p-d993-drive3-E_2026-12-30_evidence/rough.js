// how rough the road was for the real car: the sideways push our tyres (fit2.js, D993 B) do not explain, by rows. node rough.js
const W='C:/consonance-scratch/e-d992/driver/real/',{drive}=require(W+'hands_game.js'),{road,cross,unit,dot}=require(W+'hands_laps.js'),id='_thunderhead_raceway__no_dogbowls.csv',U='C:/consonance-scratch/l416-base/lines/t180_up'+id;
const T={grip:.829,arm:.765,peak:.078,nose:37,home:12.2,damp:1.51},tyre=(s,p)=>{const x=Math.abs(s)/p,f=x<1?x*(1.5-.5*x*x):.7+.3/(1+2*(x-1));return s<0?-f:f};
const push=(s)=>{const vx=-s.v*Math.sin(s.slide),vz=s.v*Math.cos(s.slide),y=s.yaw;let p=0;const most=T.grip*(.446*s.press+.353*s.v);for(let i=0;i<4;i++){const z=i<2?1.715:-1.715,x=i%2?-.9:.9,is=-s.wheels[i]/57.29578,sl=Math.atan2(vx+y*z,vz-y*x)+is;p+=-most/4*tyre(sl,T.peak)*Math.cos(-is+s.slide)}return p+T.nose*Math.sin(s.slide)};
const rms=(a)=>Math.sqrt(a.reduce((q,x)=>q+x*x,0)/a.length),mean=(a)=>a.reduce((q,x)=>q+x,0)/a.length;
const say=(name,A,a,b)=>{const Z=A.filter(s=>s.ok&&s.k>a&&s.k<b&&s.press>3&&s.v>20),r=Z.map(s=>s.push-push(s)),t=Z.map(s=>s.t);
 const sm=(w)=>{const o=[];let i=0,j=0,sum=0;for(let k=0;k<Z.length;k++){while(j<Z.length&&t[j]<=t[k]+w/2)sum+=r[j++];while(t[i]<t[k]-w/2)sum-=r[i++];o.push(sum/(j-i))}return o};
 console.log(`${name} rows ${a}-${b}: ${Z.length} moments; left over, m/s2: raw ${rms(r).toFixed(1)}, over 0.1 s ${rms(sm(.1)).toFixed(1)}, over 0.3 s ${rms(sm(.3)).toFixed(1)}, standing ${mean(r).toFixed(1)}; the push itself ${rms(Z.map(s=>s.push)).toFixed(1)}`)};
const H2=road('Z:/consonance/e-d992/second/line/t180_profile'+id,U),L='Z:/consonance/e-d993/third/line/',H3=road(L+'t180_profile'+id,L+'t180_up'+id);
for(const span of[.035,.05]){console.log('span',span);const A2=drive('Z:/consonance/e-d992/second/runs/E-53-second-drive',H2,{from:13,span}),A3=drive('Z:/consonance/e-d993/third/runs/E-54-third-drive',H3,{from:13,span});
say('second',A2,150,1712);say('third ',A3,150,1712);say('third ',A3,1712,4230);say('third ',A3,4230,4640);say('third ',A3,4640,5150)}
