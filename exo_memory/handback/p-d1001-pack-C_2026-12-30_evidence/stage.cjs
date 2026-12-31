// lays the pack out: every file copied, never moved; writes sources.tsv (outside the pack): <path in the pack> TAB <source>
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const P='Z:/consonance/c-d1001/laptop-car',Z='Z:/consonance/',E=Z+'e-d1000/whole/',O=Z+'e-d999/whole/',AC='G:/SteamLibrary/steamapps/common/assettocorsa/content/';
const list=[];
const put=(from,to)=>{const s=fs.statSync(from);if(s.isDirectory()){for(const f of fs.readdirSync(from))put(from+'/'+f,to+'/'+f);return;}const t=P+'/'+to;fs.mkdirSync(path.dirname(t),{recursive:true});fs.copyFileSync(from,t);list.push([to,from]);};
const cars={t84o:[E,'e_d999w_t84o'],t84n:[E,'e_d999w_t84n'],t84x3:[E,'e_d999w_t84x3'],s62:[E,'e_d999w_s62'],c80:[O,'e_d999_c80']};
for(const [k,[r]] of Object.entries(cars)){for(const d of ['cars','line'])put(`${r}${k}/${d}`,`built/${k}/${d}`);put(`${r}${k}/read/setup.ini`,`built/${k}/read/setup.ini`);put(`${r}${k}.build.txt`,`built/${k}/build.txt`);if(fs.existsSync(`${r}${k}/track_car.json`))put(`${r}${k}/track_car.json`,`built/${k}/track_car.json`);}
put(O+'t84/line','from/thunderhead');
for(const f of ['way.csv','way.up.csv','way.most.csv','way.speeds.csv'])put(Z+'c-d999/cw/'+f,'from/centrifuge/'+f);
for(const f of ['way.csv','way.up.csv','way.speeds.csv'])put(Z+'a-d998/skway/'+f,'from/sakura/'+f);
put(Z+'a-d997/can/t180_car.txt','from/t180_car.txt');put(Z+'a-d992/his_lap_1230.ini','from/his_lap_1230.ini');put(Z+'p-d987/builder','from/builder');
put(AC+'cars/ohyeah2389_t180_mach6','from/ohyeah2389_t180_mach6');
for(const d of fs.readdirSync(E+'drives')){const run=fs.readdirSync(`${E}drives/${d}/runs`)[0],r=`${E}drives/${d}/runs/${run}`,t=`drives/${d}/${run}`;
 for(const f of ['read.txt','go.sh','go.out'])put(`${E}drives/${d}/${f}`,`drives/${d}/${f}`);put(`${E}drives/${d}/queue/${run}/order.json`,`drives/${d}/order.json`);
 for(const f of ['rec','custom_shaders_patch.log','done.json','grid.json','run.ini','run.out','work/removed/car/data'])put(`${r}/${f}`,`${t}/${f}`);}
// the tracks are not in the pack: what they must be, so that a car comes out the same
const T={};for(const [t] of [['thunderhead_raceway'],['centrifuge'],['sakura_speedway']]){T[t]={};const go=(d,rel)=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=d+'/'+f.name,q=rel+f.name;if(f.isDirectory())go(p,q+'/');else if(/\.(kn5|ini)$/i.test(f.name)&&!/^(extension|skins|sfx|ui)\//.test(q))T[t][q]=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}};go(AC+'tracks/'+t,'');}
fs.writeFileSync(P+'/tracks.json',JSON.stringify(T,null,1));
fs.writeFileSync('Z:/consonance/c-d1001/sources.tsv',list.map(l=>l.join('\t')).join('\n')+'\n');
console.log(list.length,'files; track files to check:',Object.entries(T).map(([k,v])=>k+' '+Object.keys(v).length).join(', '));
