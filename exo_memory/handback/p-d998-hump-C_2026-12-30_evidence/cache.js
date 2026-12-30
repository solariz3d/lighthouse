// the passes once, kept: only the moments near the places, so that every later look is quick
const{his,ours,R}=require('./passes.js');const P=[1707,1826,2227,2276,4340,5538,5819,8512,8603,8883],out=[];
for(const a of ours().concat(his()))for(const p of P)for(let i=1;i<a.S.length;i++){const b=a.S[i-1],s=a.S[i];if(!(b.k>=0&&b.row<p&&s.row>=p&&s.row-b.row<30&&s.v>25))continue;const Q=a.S.filter(q=>q.t>s.t-6&&q.t<s.t+4&&q.k>=0&&q.v&&Math.abs(q.row-p)<400).map(q=>({t:+(q.t-s.t).toFixed(4),k:q.k,row:+q.row.toFixed(3),pos:q.pos,v:q.v,off:q.off,slide:q.slide,stick:q.stick,gas:q.gas,brake:q.brake,on:q.ld?q.ld.filter(x=>x>0).length:-1}));out.push({who:a.name,p,v:s.v,off:s.off,Q})}
require('fs').writeFileSync('cache.json',JSON.stringify(out));console.log(out.length,'passes');
