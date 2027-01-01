// node sum.js <version>..: one line each from again_l/judge: whole laps (as of 192), middle lap, button, nose at the touch, share of time with the nose over 20, lost before the line, falls between 4,000 and 8,100, worst rows
const fs=require('fs'),J=__dirname.replace(/\\/g,'/')+'/judge/',mid=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:NaN
for(const v of process.argv.slice(2)){const b=JSON.parse(fs.readFileSync(J+v+'.json')),o=[];let W=0,C=0,F=0;const fall={}
 for(const k of['H','G']){const n=Object.keys(b).find(x=>x.startsWith(k+' thunder'));if(!n)throw new Error(v+' '+k+' missing');const q=b[n],S=i=>q.reduce((x,r)=>x+r.s[i],0),t=q.flatMap(r=>r.times),f=q.flatMap(r=>r.falls),c=q.reduce((x,r)=>x+r.cars,0)
  W+=t.length;C+=c;F+=t.length+f.filter(r=>r>=4000&&r<8100).length;f.forEach(r=>{const h=Math.floor(r/100)*100;fall[h]=(fall[h]||0)+1})
  o.push(`${k} ${t.length}/${c} ${mid(t).toFixed(1)}s button ${(S(2)/S(0)*100).toFixed(0)}% touch ${mid(q.flatMap(r=>r.touch||[])).toFixed(0)} over20 ${(S(3)/S(0)*100).toFixed(0)}%${k==='H'?' early '+q.reduce((x,r)=>x+r.early,0):''}`)}
 console.log(`${v.padEnd(16)} W ${(W/C*192).toFixed(0)} of 192 (${W}/${C}) F ${(F/C*192).toFixed(0)} | ${o.join(' | ')} | ${Object.entries(fall).sort((x,y)=>y[1]-x[1]).slice(0,5).map(x=>x.join(':')).join(' ')}`)}
