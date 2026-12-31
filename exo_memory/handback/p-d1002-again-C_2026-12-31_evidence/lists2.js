// the grip run's six lists: the plain run's ten roads in its order. Eight roads at the list's grip (car file, Alpha's table, felt grip); Nordic, and the test track while Alpha has not said its tables stand, as in the plain run
const fs=require('fs'),A='Z:/consonance/a-d1002/tables/',O='Z:/consonance/c-d1002/again/',old=new Set(['ohyeah2389_nordic','sakura_speedway',...(process.argv[2]||'t180b_test_track_100').split(',')])
const L=fs.readFileSync('Z:/consonance/a-d1002/roads_all_tyres.txt','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#'))
for(const g of [0.75,0.8,0.85,0.9,0.95,1]){let made=0
 const rows=L.slice(1).map(l=>{const r=l.split('|');if(old.has(r[0]))return l;if(g===1)return r[4]==='1'?l:[r[0],r[1],A+'cars/friction_1.txt',r[3],1].join('|')
  const d=A+`grips/${r[0]}@${g}`;if(!fs.existsSync(d+'/done'))throw new Error('not made: '+d);made++;return [r[0],r[1],A+`cars/friction_${g}.txt`,d,g].join('|')})
 for(const r of rows){const p=r.split('|');if(!fs.existsSync(p[2])||!fs.existsSync(p[3]+`/t180_speeds_${p[0]}.csv`))throw new Error('not there: '+r)}
 fs.writeFileSync(O+`g_${g}.txt`,[L[0],...rows].join('\n')+'\n');console.log(g,made,'of Alpha')}
