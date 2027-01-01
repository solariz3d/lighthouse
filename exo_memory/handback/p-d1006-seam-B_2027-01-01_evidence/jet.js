// the car's own turbine sums (its script_turbojet.lua and script.lua), run over presses; 3 ms a step
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),map=(x,a,b,c,d)=>c+(d-c)*clamp((x-a)/(b-a),0,1),R=Math.PI/180;
function make(){return{w:850,th:0,ab:0,hf:299,hc:299,push:0,boost:0}}
// p: gas clutch burn nose(rad) kmh ground ; rule: clutch rule on
function step(s,p,rule=true,dt=.003){const a=Math.abs(p.nose)*map(p.kmh,2,20,.1,1),c=rule&&1-p.clutch>.01?Math.pow(1-p.clutch,.2):0;
 let base=map(p.gas*map(a,30*R,60*R,0,1),0,1,.05,1);base=Math.min(Math.max(base,c,p.gas*.4),1);let T,A;
 if(p.burn){T=1;A=s.th>.9?1:0}else{A=c>.95?1:0;T=base*(p.ground?1:.5)}
 const k=Math.min(1,.45*dt*60);s.th+=(T-s.th)*k;s.ab+=(A-s.ab)*k;
 const m=p.kmh/1225,sp=1+.2*Math.pow(m,.75),drop=1+(.6-1)*Math.abs(Math.cos(p.nose)),core=s.w*3.15*s.th*sp,thr=core*drop;
 s.w+=(Math.min(thr*Math.pow(1-clamp(s.w/2000,0,1),1.2),1e4)-.07*s.w)/.18*dt;s.w=Math.max(.1,s.w);
 const bu=s.ab*6000*drop;s.core=core;s.bu=bu;s.push=(core+bu)/850;s.boost=.5+(thr*1e-5+s.w*.001)/2;return s}
module.exports={make,step,clamp,map,R};
