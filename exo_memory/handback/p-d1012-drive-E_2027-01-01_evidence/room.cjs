// room.cjs <trace>..: least room to the road's edge in practice, each car's own least in two stretches: middle car and worst tenth, m; from a stand and flying together
const fs=require('fs'),Q=[['Switchback hump',3600,3690],['out of the Cup',7540,7660],['Taper Turns',8150,8700]];
for(const f of process.argv.slice(2)){const [h,...L]=fs.readFileSync(f,'utf8').trim().split('\n').map(l=>l.split('\t')),I=Object.fromEntries(h.map((k,i)=>[k,i])),c=Q.map(()=>({}));
for(const v of L){const r=+v[I.row],m=Math.min(+v[I.left],+v[I.right]);Q.forEach(([,a,b],i)=>{if(r>=a&&r<b){const k=v[0]+'_'+v[1];c[i][k]=Math.min(c[i][k]??99,m)}})}
console.log(f.split('_s2_').pop().padEnd(14),Q.map(([n],i)=>{const a=Object.values(c[i]).sort((x,y)=>x-y);return `${n}: ${a[a.length>>1]?.toFixed(2)}, ${a[Math.floor(a.length/10)]?.toFixed(2)} (${a.length})`}).join(' | '))}
