// what the road under our line holds, by the length of its waves (mm, half height), at each place's next 90 m, and the speed at which each length rings the car
const{E,R,W,S,RI}=require('./sweep.js'),B=require('./bounce.js');const{dot,sub}=S,n=E.length;
for(const p of [1707,1826,2235,4330,5530,8512,8603]){const N=90,h=[];for(let i=0;i<N;i++){const e=E[(p+i)%n];h.push(e.h?(e.h[0]+e.h[1])/2:0)}const m=h.reduce((a,b)=>a+b)/N;
 console.log('rows',p,'to',p+N,':',[8,10,12,14,17,20,24,30].map(L=>{let c=0,s=0;h.forEach((x,i)=>{const q=.5-.5*Math.cos(2*Math.PI*i/(N-1));c+=q*(x-m)*Math.cos(2*Math.PI*i/L);s+=q*(x-m)*Math.sin(2*Math.PI*i/L)});return L+' m '+(4*1000*Math.hypot(c,s)/N).toFixed(0)+' mm ('+(L*3.1*3.6).toFixed(0)+' km/h)'}).join(', '))}
// the same rows 2235 to 2310 after the blow, steady speed: light with the pedals out of it, and with the hump at 2226-2242 taken away
const E0=B.E.slice(),f=o=>o.T.toFixed(2)+' '+o.n,V=[130,150,170,190,210,230,250,280,310];const ST={gap:.1,end:100000};
console.log('light after 2242, km/h',V.join(' '));console.log(' as it is     ',V.map(v=>f(B.tell(B.go(()=>v/3.6,2242,2242+v/3.6*1.0,B.two,ST)))).join(' | '));
for(let k=2222;k<=2242;k++)B.E[k]={...E0[k],h:[0,0]};console.log(' hump taken out',V.map(v=>f(B.tell(B.go(()=>v/3.6,2242,2242+v/3.6*1.0,B.two,ST)))).join(' | '));for(let k=2222;k<=2242;k++)B.E[k]=E0[k];
for(let k=2243;k<=2330;k++)B.E[k]={...E0[k],h:[0,0]};console.log(' only the hump ',V.map(v=>f(B.tell(B.go(()=>v/3.6,2242,2242+v/3.6*1.0,B.two,ST)))).join(' | '));
