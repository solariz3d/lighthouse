// far.cjs <trace>..: metres made before a car is lost (or its lap is whole), mean over cars, by start
const fs=require('fs');for(const f of process.argv.slice(2)){const c={};for(const l of fs.readFileSync(f,'utf8').trim().split('\n').slice(1)){const v=l.split('\t').map(Number);const k=v[0]+'_'+v[1];c[k]=Math.max(c[k]??0,v[2])}
const s={};for(const k in c)(s[k.split('_')[0]]??=[]).push(c[k]);const m=a=>a.reduce((x,y)=>x+y,0)/a.length;console.log(f.split('/').pop().padEnd(24),'mean',m(Object.values(c)).toFixed(0),'m | by start',Object.values(s).map(a=>m(a).toFixed(0)).join(' '))}
