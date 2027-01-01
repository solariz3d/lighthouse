// panels.cjs: gaps between set-backs of a bed's face along 80 lines, m, for a few choices of WIDE/LEAST/OFTEN and how the corner is drawn
const fs=require('fs'),src=fs.readFileSync('C:/consonance-scratch/c-d988/tools/land/faces.cjs','utf8'),ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
for(const [W,L,O] of [[260,46,130],[420,80,200],[520,110,260]]){const m={exports:{}};new Function('module',src.replace('WIDE = 260, LEAST = 46, OFTEN = 130',`WIDE = ${W}, LEAST = ${L}, OFTEN = ${O}`))(m);const F=m.exports({ss,mix}),gaps=[];
 for(let n=0;n<80;n++){const a=n*0.7,x0=(n*977)%9000-4500,z0=(n*613)%9000-4500;let last=0;for(let s=10;s<1500;s+=2){const f=(q)=>F.panel(0,x0+q*Math.cos(a),z0+q*Math.sin(a));if(Math.abs(f(s)-f(s-10))>3&&s-last>12){gaps.push(s-last);last=s;}}}
 gaps.sort((a,b)=>a-b);const q=p=>gaps[Math.floor(p*gaps.length)];console.log(W,L,O,'gaps, lower quarter/middle/upper:',q(.25),q(.5),q(.75),'number',gaps.length);}
