const fs=require('fs');const q=(l,p)=>{const a=[...l].sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(p*a.length))].toFixed(1):'-'};
for(const f of process.argv.slice(2)){let R;try{R=JSON.parse(fs.readFileSync('rows/'+f+'.json'))}catch(e){console.log(f,'NONE');continue}
console.log('## '+f);for(const r of R){const m=r.ms.map(x=>x[0]);const T=r.ms.filter(x=>x[0]>25).map(x=>((r.from+x[1])/1000).toFixed(0));
console.log(r.name.replace(/near, /,'').padEnd(34),'mid',q(m,.5),'p95',q(m,.95),'max',q(m,.9999),'>25:',T.length,[...new Set(T)].join(','),'| draws',r.draws,'tris',(r.tris/1e6).toFixed(2),'page',r.page,r.held,'MB',String(r.card).split(',')[1],r.after.all.in+'/'+r.after.all.of)}}
