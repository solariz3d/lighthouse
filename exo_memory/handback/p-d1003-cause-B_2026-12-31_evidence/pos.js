// pos.js <out dir> : time and place of the older drives and the player's recording, for the road under them
const F=require('Z:/consonance/b-d1002/carfile/driver/one/fit.js'),fs=require('fs'),S='C:/consonance-scratch/',L=[['his_1230_2026-12-30_044329_thunderhead_raceway',S+'lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv']]
for(const n of ['0','1','2','3','4','5','6','7','8','9'])L.push(['e-l418-out_drive'+n,S+'e-l418-out/drive'+n]);for(const n of ['2b','2c','82','84','84b','fell'])L.push(['e-l420-out_drive'+n,S+'e-l420-out/drive'+n])
for(const [n,f] of L){try{const A=F.read(f).A;fs.writeFileSync(process.argv[2]+'/'+n+'.pos',A.map(s=>[s.t,...s.pos].join(' ')).join('\n'));console.log(n,A.length)}catch(e){console.log(n,'none',e.message.slice(0,100))}}
