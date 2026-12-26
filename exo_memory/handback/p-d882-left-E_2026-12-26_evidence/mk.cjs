// run in the copy's app/home/world: "<name> -- slow": the last part of the way in the whole time, four times slower
const fs=require('fs');let s=fs.readFileSync('idleshots.js','utf8').replace(/\r\n/g,'\n');const a='for (const s of SHOTS) for (const [k, x] of';if(s.split(a).length!==2)throw Error('anchor');
s=s.replace(a,()=>`{ const part = (a, b, u) => a.map((q, i) => (typeof q === 'number' && typeof b[i] === 'number' ? q + (b[i] - q) * u : q));
  for (const [n, u] of [['over the mirrors', 0.7], ['down the lane of the farms', 0.5], ['through an arch of the aqueduct', 0.7], ['out of the alcove', 0.15]]) { const s = SHOTS.find((q) => q.name === n); SHOTS.push({ ...s, name: n + ' -- slow', cam: [part(s.cam[0], s.cam[1], u), part(s.cam[0], s.cam[1], u + 0.25)], look: [part(s.look[0], s.look[1], u), part(s.look[0], s.look[1], u + 0.25)] }); } }
`+a);fs.writeFileSync('idleshots.js',s);
