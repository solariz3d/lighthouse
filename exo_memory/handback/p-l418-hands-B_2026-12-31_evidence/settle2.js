// settle.js: from the game's record of drives 0 to 2: how the nose answers the stick, by the weight on the wheels. Run forward 0.3 s from the true state with the stick as it stood
const D='C:/consonance-scratch/b-l418/driver/real/',{road}=require(D+'hands_laps.js'),{drive}=require(D+'hands_game.js');
const C='C:/consonance-scratch/e-l418-out/drive1/car/line/t180_',T='_thunderhead_raceway__no_dogbowls.csv',R=road(C+'profile'+T,C+'up'+T),E='C:/consonance-scratch/e-l418-out/',G=9.81;
const DOWN=+process.argv[2],MORE=+process.argv[3];const S=[];for(const r of ['drive0/runs/C-1-t90q','drive1/runs/C-1-throw09','drive2/runs/C-1-throw08']){const A=drive(E+r,R,{from:13});let end=A.findIndex(s=>s.ok&&Math.abs(s.off)>8);if(end<0)end=A.length;S.push(A.slice(0,end))}
const A=[[30,3.6,-1.7],[50,3.2,-.6],[70,3.4,.6],[90,4.6,2.5],[110,4.9,2.5],[135,4.7,2.5]],ans=v=>{if(v<=30)return A[0].slice(1);for(let i=1;i<6;i++)if(v<=A[i][0]){const f=(v-A[i-1][0])/20;return[A[i-1][1]+f*(A[i][1]-A[i-1][1]),A[i-1][2]+f*(A[i][2]-A[i-1][2])]}return[4.7,2.5]};
const wt=s=>s.press+DOWN*s.v+MORE*s.v*s.v,HZ=0.3,W=[];
for(const Q of S)for(let i=0;i<Q.length;i+=3){let j=i;while(j<Q.length&&Q[j].t-Q[i].t<HZ)j++;if(j>=Q.length)break;const P=Q.slice(i,j+1);if(P.every(s=>s.ok&&s.v>45&&s.v<130&&wt(s)>3&&Math.abs(s.slide)<.9))W.push({P,w:P.reduce((a,s)=>a+wt(s),0)/P.length})}
// told: yaw' = (gain*(-keen*stick - home*slide) + b - yaw)/tau, b the middle of what is left (per window: what the road itself gives), slide from the record
const err=(Z,tau,gain)=>{let e=0,n=0;for(const {P} of Z){let y0=P[0].yaw,y1=0,m0=[y0],m1=[0];for(let i=1;i<P.length;i++){const s=P[i-1],dt=P[i].t-s.t,[k,h]=ans(s.v);const a=1-Math.exp(-dt/tau);y0+=(gain*(-k*s.stick-h*s.slide)-y0)*a;y1+=(1-y1)*a;m0.push(y0);m1.push(y1)}
 let p=0,q=0;for(let i=0;i<P.length;i++){p+=m1[i]*(P[i].yaw-m0[i]);q+=m1[i]*m1[i]}const b=Math.max(-3,Math.min(3,p/q));for(let i=0;i<P.length;i++){e+=(P[i].yaw-m0[i]-b*m1[i])**2;n++}}return Math.sqrt(e/n)};

const far=w=>(12+3.2*w/G)/57.3;for(const z of W){z.f=z.P.reduce((a,s)=>a+Math.abs(s.slide)/far(wt(s)),0)/z.P.length;const k=z.P.reduce((a,s)=>a+s.stick*Math.sign(s.slide),0)/z.P.length;z.home=k>0.05}
// b left out here (0) and told beside it: how much of the stick's answer comes, by how far out the nose is
const fit=Z=>{let B=[9];for(const tau of [.05,.1,.15,.2,.3,.5])for(const g of [0,.2,.35,.5,.7,.85,1,1.2,1.5]){const e=err(Z,tau,g);if(e<B[0])B=[e,tau,g]}return B};
console.log('share of far | weight | windows | tau, gain | out by | tau .1 gain 1');
for(const [a,b] of [[0,.2],[.2,.4],[.4,.6],[.6,.8],[.8,1],[1,1.6]])for(const [c,d] of [[3,45],[45,85],[85,220]]){let Z=W.filter(z=>z.f>=a&&z.f<b&&z.w>=c&&z.w<d);const n=Z.length;Z=Z.filter((_,i)=>i%Math.ceil(n/300)===0);if(n<12){console.log(a,b,'|',c,d,'| only',n);continue}const B=fit(Z);console.log(`${a}-${b} | ${c}-${d} | ${n} | ${B[1]} ${B[2]} | ${B[0].toFixed(3)} | ${err(Z,.1,1).toFixed(3)}`)}
// the moment itself
const Q=S[1].filter(s=>s.ok&&s.k>=1696&&s.k<=1766);let y=Q[0].yaw,l=-9;console.log('row stick yaw | told by ANSWER | share of far | weight');for(let i=1;i<Q.length;i++){const p=Q[i-1],dt=Q[i].t-p.t,[k,h]=ans(p.v);y+=(-k*p.stick-h*p.slide-y)*(1-Math.exp(-dt/.1));if(Q[i].k-l>=6){l=Q[i].k;console.log(l,Q[i].stick.toFixed(2),Q[i].yaw.toFixed(1),'|',y.toFixed(1),'|',(Math.abs(Q[i].slide)/far(wt(Q[i]))).toFixed(2),'|',wt(Q[i]).toFixed(0))}}
