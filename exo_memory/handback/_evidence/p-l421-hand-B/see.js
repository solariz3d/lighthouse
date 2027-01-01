// see.js: per version from the spawn: through the bend; at each row band the speed, the pupil's foot and brake share, the copy's foot there, share of moments near him
const fs=require('fs'),med=a=>{a=a.filter(isFinite).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},R=(process.argv[3]||'8225,8250,8275,8300,8325,8350,8375,8400,8425').split(',').map(Number)
for(const v of fs.readFileSync(process.argv[2]||'jobs.txt','utf8').trim().split('\n').map(l=>l.split('|')[0])){const L=fs.readFileSync(`out/${v}.tsv`,'utf8').trim().split('\n'),h=L[0].split('\t'),i=Object.fromEntries(h.map((x,k)=>[x,k])),rows=L.slice(1).map(l=>l.split('\t'))
 const last={};for(const r of rows)last[r[1]]=+r[i.on];const c=Object.values(last)
 console.log(`${v}: through ${c.filter(x=>x>=8600).length}/${c.length}`)
 for(const[n,f]of[['km/h',b=>med(b.map(r=>r[i.speed]*3.6)).toFixed(0)],['nose',b=>med(b.map(r=>r[i.nose]*57.3)).toFixed(0)],['foot, mean',b=>(b.reduce((a,r)=>a+ +r[i.wishfoot],0)/b.length).toFixed(2)],['brake %',b=>(b.filter(r=>r[i.wishfoot]<-.05).length/b.length*100).toFixed(0)],['copy foot',b=>(b.reduce((a,r)=>a+ +r[i.tfoot],0)/b.length).toFixed(2)],['copy brake%',b=>(b.filter(r=>r[i.tfoot]<-.05).length/b.length*100).toFixed(0)],['near him %',b=>(b.filter(r=>r[i.far]<=1.5).length/b.length*100).toFixed(0)]])
  console.log('  '+n.padEnd(12)+R.map(a=>{const b=rows.filter(r=>+r[i.on]>=a&&+r[i.on]<a+25);return(b.length?f(b):'-').padStart(6)}).join(''))}
console.log('  rows        '+R.map(r=>String(r).padStart(6)).join(''))
