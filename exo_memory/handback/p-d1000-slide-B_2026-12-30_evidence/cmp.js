// two laps of lap.sh side by side: most metres off in each stretch of 50 rows, where they differ by over 0.5 m.  node cmp.js <lap a> <lap b>
const fs=require('fs');const g=d=>{const m={};for(const f of fs.readdirSync(d).filter(x=>/^part\d+\.json$/.test(x)))for(const x of JSON.parse(fs.readFileSync(d+'/'+f))){if(x[2]===99)continue;const b=Math.floor((x[1]-1)/50)*50;if(!(b in m)||Math.abs(x[2])>Math.abs(m[b]))m[b]=x[2]}return m};
const[a,b]=process.argv.slice(2).map(g),K=Object.keys(a).filter(k=>k in b),mid=m=>K.map(k=>Math.abs(m[k])).sort((p,q)=>p-q)[K.length>>1].toFixed(2);
process.stdout.write(process.argv[2]+': middle '+mid(a)+' for '+mid(b)+' | '+K.filter(k=>Math.abs(Math.abs(a[k])-Math.abs(b[k]))>.5).map(k=>k+': '+a[k].toFixed(1)+' for '+b[k].toFixed(1)).join(', ')+'\n');
