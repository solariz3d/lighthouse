// sum.cjs <label> : one line a start from pace's JSON on stdin: home, median, best, and where cars fell (by 250 rows)
let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{for(const l of s.split('\n').filter(x=>x[0]==='{')){const d=JSON.parse(l),h={};for(const f of d.falls){const k=Math.floor(f/250)*250;h[k]=(h[k]||0)+1}
console.log(process.argv[2].padEnd(22),d.road.slice(0,6),String(d.times.length).padStart(3)+'/'+d.cars,'med',(d.times[d.times.length>>1]||0).toFixed(1),'best',(d.times[0]||0).toFixed(1),' fell',Object.entries(h).map(([k,v])=>k+':'+v).join(' '))}})
