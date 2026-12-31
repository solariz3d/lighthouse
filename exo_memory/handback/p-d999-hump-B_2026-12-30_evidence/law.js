// load on a wheel against its spring depth in the game's record, off humps and on them: node law.js <name>
const fs=require('fs');process.env.NO_COLOR='1';const n=process.argv[2],c=require('./cars.js')[n];const G=JSON.parse(fs.readFileSync(`rec_${n}.json`));const m=+/^TOTALMASS=([\d.]+)/m.exec(fs.readFileSync(c.car+'car.ini','utf8'))[1];
const by={};for(const s of G)(by[s.k]=by[s.k]||[]).push(s);const P=[];
for(const x of fs.readFileSync(c.run+'/custom_shaders_patch.log','latin1').split('REAL\t').slice(1)){const z=x.split(/[|\n]/)[0].split('\t');if(z.length<32)continue;const k=Math.round(+z[1]);const s=(by[k]||[])[0];if(!s||k<300)continue;const l=[28,29,30,31].map(i=>4*(+z[i])/m);if(l.some(q=>!Number.isFinite(q)))continue;P.push({s,l,z})}
const o=[`${n} moments ${P.length}`];const B={};for(const p of P)for(let i=0;i<4;i++){const b=Math.round(p.s.springs[i]/.01);(B[b]=B[b]||[]).push(p.l[i])}
o.push('spring depth cm: load middle (1 in 4, 3 in 4), count');for(const b of Object.keys(B).map(Number).sort((a,b)=>a-b)){const a=B[b].sort((x,y)=>x-y);if(a.length>4)o.push(`${b}: ${a[a.length>>1].toFixed(0)} (${a[a.length>>2].toFixed(0)}, ${a[(3*a.length)>>2].toFixed(0)}) ${a.length}`)}
fs.writeFileSync(`law_${n}.txt`,o.join('\n'));
