// lays the third pack out: the cars of drives 3 and 5, what they are built from, and the recordings of drives 1, 2, 3 and 5; no film, no log.txt (it holds the account number):  node stage.cjs
const fs=require('fs'),path=require('path'),P=__dirname+'/laptop-car-3',E='Z:/consonance/e-d1001/whole/',L='Z:/consonance/c-d1001/laptop-car/',list=[];
if(fs.existsSync(P))throw new Error('there already: '+P);
const put=(from,to)=>{const s=fs.statSync(from);if(s.isDirectory()){for(const f of fs.readdirSync(from))put(from+'/'+f,to+'/'+f);return}const t=P+'/'+to;fs.mkdirSync(path.dirname(t),{recursive:true});fs.copyFileSync(from,t);list.push([to,from])};
for(const k of ['c82s','s62s']){for(const d of ['cars','line'])put(E+k+'/'+d,`built/${k}/${d}`);put(E+k+'/read/setup.ini',`built/${k}/read/setup.ini`);put(E+k+'.build.txt',`built/${k}/build.txt`);put(E+k+'/track_car.json',`built/${k}/track_car.json`)}
for(const f of ['from/centrifuge','from/sakura','from/t180_car.txt','from/his_lap_1230.ini','from/builder','from/ohyeah2389_t180_mach6'])put(L+f,f);
for(const d of ['1-thunderhead-straight','2-thunderhead-turnin','3-centrifuge-straight','5-sakura-straight']){const B=E+'drives/'+d,run=fs.readdirSync(B+'/runs')[0],r=B+'/runs/'+run,t=`drives/${d}/${run}`;for(const f of ['read.txt','go.sh','go.out'])put(B+'/'+f,`drives/${d}/${f}`);put(`${B}/queue/${run}/order.json`,`drives/${d}/order.json`);for(const f of ['rec','custom_shaders_patch.log','done.json','grid.json','run.ini','run.out','work/removed/car/data'])put(`${r}/${f}`,`${t}/${f}`)}
const all=JSON.parse(fs.readFileSync(L+'tracks.json','utf8'));fs.writeFileSync(P+'/tracks.json',JSON.stringify({centrifuge:all.centrifuge,sakura_speedway:all.sakura_speedway},null,1));
let m=fs.readFileSync(L+'make.js','utf8');const sub=(a,b)=>{if(m.split(a).length!==2)throw new Error('not once: '+a);m=m.replace(a,()=>b)};
const i=m.indexOf('const CARS = {'),j=m.indexOf('\n};',i)+3;m=m.slice(0,i)+`const CARS = {
  c82s: { name: 'e_d999j_c82s', track: ['centrifuge', ''], share: '0.82', line: at('from/centrifuge/way.csv'), up: at('from/centrifuge/way.up.csv'), bound: at('from/centrifuge/way.most.csv'), commit: '21a7e83', straights: true, run: 'centrifuge-082-straight' },
  s62s: { name: 'e_d999j_s62s', track: ['sakura_speedway', ''], share: '0.62', line: at('from/sakura/way.csv'), up: at('from/sakura/way.up.csv'), commit: '21a7e83', straights: true, run: 'sakura-062-straight' },
};`+m.slice(j);
sub("...(c.noOverride ? [] : ['--override']),","...(c.noOverride ? [] : ['--override']), ...(c.straights ? ['--straights'] : []),");sub('<t84o|t84n|t84x3|s62|c80>','<c82s|s62s>');
fs.writeFileSync(P+'/make.js',m);fs.copyFileSync(__dirname+'/HOW.md',P+'/HOW.md');fs.writeFileSync(__dirname+'/sources.tsv',list.map(l=>l.join('\t')).join('\n')+'\n');console.log(list.length,'files');
