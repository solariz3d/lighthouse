// node prove.cjs sums <pack>: writes SUMS.sha256   |   node prove.cjs compare <unpacked>: every file against the source it was copied from
const fs=require('fs'),path=require('path'),crypto=require('crypto'),[w,P]=process.argv.slice(2);
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),walk=(d,r='')=>fs.readdirSync(path.join(d,r),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d,r+e.name+'/'):[r+e.name]);
if(w==='sums'){const L=walk(P).filter(f=>f!=='SUMS.sha256').sort();fs.writeFileSync(P+'/SUMS.sha256',L.map(f=>sha(P+'/'+f)+'  '+f).join('\n')+'\n');console.log(L.length,'files summed');}
else{const S=new Map(fs.readFileSync(__dirname+'/sources.tsv','utf8').trim().split('\n').map(l=>l.split('\t'))),A=walk(P),own=A.filter(f=>!S.has(f)),bad=[...S].filter(([f,s])=>!fs.existsSync(P+'/'+f)||sha(P+'/'+f)!==sha(s));
console.log(S.size,'files against their sources,',bad.length,'differ',bad.map(b=>b[0]).join(' '));console.log('of the pack itself:',own.join(' '));if(bad.length)process.exitCode=1;}
