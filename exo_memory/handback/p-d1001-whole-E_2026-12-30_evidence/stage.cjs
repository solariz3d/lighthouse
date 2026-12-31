// lays the second pack out in the form of the first: the two cars of the next drives, and what they are built from; every file copied; sources.tsv outside it:  node stage.cjs
const fs=require('fs'),path=require('path'),P=__dirname+'/laptop-car-2',E='Z:/consonance/e-d1001/whole/',L='Z:/consonance/c-d1001/laptop-car/',list=[];
if(fs.existsSync(P))throw new Error('there already: '+P);
const put=(from,to)=>{const s=fs.statSync(from);if(s.isDirectory()){for(const f of fs.readdirSync(from))put(from+'/'+f,to+'/'+f);return}const t=P+'/'+to;fs.mkdirSync(path.dirname(t),{recursive:true});fs.copyFileSync(from,t);list.push([to,from])};
for(const k of ['t84s','t84q']){for(const d of ['cars','line'])put(E+k+'/'+d,`built/${k}/${d}`);put(E+k+'/read/setup.ini',`built/${k}/read/setup.ini`);put(E+k+'.build.txt',`built/${k}/build.txt`);put(E+k+'/track_car.json',`built/${k}/track_car.json`)}
for(const f of ['from/thunderhead','from/t180_car.txt','from/his_lap_1230.ini','from/builder','from/ohyeah2389_t180_mach6'])put(L+f,f);
const all=JSON.parse(fs.readFileSync(L+'tracks.json','utf8'));fs.writeFileSync(P+'/tracks.json',JSON.stringify({thunderhead_raceway:all.thunderhead_raceway},null,1));
let m=fs.readFileSync(L+'make.js','utf8');const sub=(a,b)=>{if(m.split(a).length!==2)throw new Error('not once: '+a);m=m.replace(a,()=>b)};
const i=m.indexOf('const CARS = {'),j=m.indexOf('\n};',i)+3;m=m.slice(0,i)+`const CARS = {
  t84s: { name: 'e_d999j_t84s', track: TH, share: '0.84', line: thLine('profile'), up: thLine('up'), commit: '21a7e83', straights: true, run: 'thunderhead-084-straight' },
  t84q: { name: 'e_d999j_t84q', track: TH, share: '0.84', line: thLine('profile'), up: thLine('up'), commit: '0d90442', straights: true, run: 'thunderhead-084-turnin' },
};`+m.slice(j);
sub("...(c.noOverride ? [] : ['--override']),","...(c.noOverride ? [] : ['--override']), ...(c.straights ? ['--straights'] : []),");sub('against the car that was driven:','against the car packed here:');sub('<t84o|t84n|t84x3|s62|c80>','<t84s|t84q>');
fs.writeFileSync(P+'/make.js',m);fs.copyFileSync(__dirname+'/HOW.md',P+'/HOW.md');fs.writeFileSync(__dirname+'/sources.tsv',list.map(l=>l.join('\t')).join('\n')+'\n');console.log(list.length,'files');
