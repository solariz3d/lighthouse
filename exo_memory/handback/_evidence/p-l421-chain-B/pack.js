// node pack.js <what.json> <new folder>: the day's practice as one folder that runs anywhere. what.json: from, roads, page, teacher, ways [..], begins, starts, exe (folder), day (day.js), settings (an object, paths as they are in the parcel)
// Roads, cars, versions and lists are copied under short names, every path in them made one of the parcel's; the built cars' folders are left out (with a teacher nobody opens them). files.json: path, bytes, sha256. It refuses a word that must not travel.
'use strict';const fs=require('fs'),path=require('path'),crypto=require('crypto')
const[w0,out]=process.argv.slice(2),w=JSON.parse(fs.readFileSync(w0,'utf8'));if(fs.existsSync(out))throw new Error(out+' is there already')
const put=(f,t)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t);return f},copy=(a,f)=>put(f,fs.readFileSync(a))
const version=(at,home)=>{const n=home+'/'+path.basename(at);for(const f of['weights.txt','learner.txt'])copy(at+'/'+f,n+'/'+f);put(n+'/version.txt',fs.readFileSync(at+'/version.txt','utf8').split(/\r?\n/).filter(l=>/^(name|seed|decisions|rounds|lost_costs|kept_out|last_round|note) /.test(l)).join('\n')+'\n');return n}
const cars={},roads=fs.readFileSync(w.roads,'utf8').split(/\r?\n/).filter(l=>l&&l[0]!=='#').map(l=>{if(l.startsWith('figures|'))return'figures|'+copy(l.slice(8),'car/figures.txt');const[id,dir,car,,g]=l.split('|')
 for(const e of['road.txt','road0.txt','ends.txt','blows.txt']){const f=`t180_one_${id}_${e}`;if(fs.existsSync(dir+'/'+f))copy(dir+'/'+f,'road/'+f);else if(e.startsWith('road'))throw new Error(f+' is not there')}
 const c=cars[car]=cars[car]||copy(car,'car/'+path.basename(car));return[id,'road',c,'-',g].join('|')})
put('roads.txt',roads.join('\n')+'\n');put('roads_judge.txt',[roads[0],roads.find(r=>r.startsWith(w.judged+'|'))].join('\n')+'\n')
copy(w.page,'page.txt');copy(w.begins,'begins.txt');copy(w.starts,'starts.txt');copy(w.day,'day.js');for(const e of['practise.exe','laps.exe'])copy(w.exe+'/'+e,'exe/'+e)
const s=w.settings;s.from=version(w.from,'start');s.options.teacher=version(w.teacher,'teacher');s.options.ways=w.ways.map(f=>copy(f,path.basename(f))).join(',');s.options.begins='begins.txt';put('settings.json',JSON.stringify(s,null,1)+'\n')
const all=[];(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?walk(p):all.push(p)}})(out)
const no=[/[A-Z]:[\\/](consonance|users)/i,/\\users\\|\/users\//i,/@gmail|@outlook|@hotmail/i,/gh[pousr]_[A-Za-z0-9]{20}|github_pat_[A-Za-z0-9]|sk-ant-|BEGIN [A-Z ]*PRIVATE KEY|api[_-]?key/,/steamid|765611\d{11}/i],bad=[]
for(const f of all){const t=fs.readFileSync(f).toString('latin1');for(const n of no){const m=n.exec(t);if(m)bad.push(path.relative(out,f)+': '+n.source+' at '+m.index)}if(/log\.txt$/i.test(f))bad.push(f)}
if(bad.length){console.error('must not travel:\n'+bad.join('\n'));process.exitCode=1}
const list=all.map(f=>{const b=fs.readFileSync(f);return{path:path.relative(out,f).replace(/\\/g,'/'),bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')}}).sort((a,b)=>a.path<b.path?-1:1);put('files.json',JSON.stringify(list,null,1)+'\n')
console.log(`${list.length} files, ${(list.reduce((a,f)=>a+f.bytes,0)/2**20).toFixed(1)} MB`)
