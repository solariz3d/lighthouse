// replay.js <run folder> <data folder> <track name> <from row> <to row> <hands file> [set json] [step]: the hands fed the game's own states; what they hold for the bend at each
const D='C:/consonance-scratch/b-l418/driver/real/',fs=require('fs'),{lua}=require(D+'hands_lua.js'),{road}=require(D+'hands_laps.js'),{drive}=require(D+'hands_game.js');
const [,,run,C,T,r0,r1,H,set='{"THROW":1}',step=3]=process.argv;const f=k=>fs.readFileSync(`${C}/t180_${k}_${T}.csv`,'utf8').trim(),b=t=>t.split(/\r?\n/).slice(1).join('\n');
const R=road(`${C}/t180_profile_${T}.csv`,`${C}/t180_up_${T}.csv`);
const L=fs.readFileSync(run+'/custom_shaders_patch.log','utf8').split(/\r?\n/).filter(l=>l.includes('REAL\t')).map(l=>l.slice(l.indexOf('REAL\t')).split('\t')),h=L.find(p=>p[1]==='t'),c=k=>h.indexOf(k),W=L.filter(p=>p[1]!=='t'&&isFinite(+p[c('row')])).filter((p,i,A)=>+p[c('row')]<9000||i>50).map(p=>[+p[c('row')],...[0,1,2,3].map(i=>+p[c('load'+i)])]);
const load=k=>{let a=W[0];for(const w of W){if(w[0]>k){const s=(k-a[0])/Math.max(1,w[0]-a[0]);return [1,2,3,4].map(i=>a[i]+(w[i]-a[i])*Math.max(0,Math.min(1,s)))}a=w}return a.slice(1)};
const S=drive(run,R,{from:13}).filter(s=>s.ok&&s.k>=+r0-120&&s.k<=+r1);
const rows=S.map((s,i)=>[s.t,i?s.t-S[i-1].t:0.003,s.v,s.k,...s.pos,...s.vel,...s.fwd,...s.up,s.yaw,...load(s.k)].map(x=>+x.toFixed(5)).join(' ')).join('\n');
const q=(k,t)=>`${k} = [=[\n${t}\n]=]\n`;
fs.writeFileSync(D+'_replay.lua',`local R=Hands.road(LINE,UP); local H=Hands.new({road=R,set=SETS,mass=850,speeds=LIFTS}); local out={}
for l in HELD:gmatch('[^\\n]+') do local q={}; for v in l:gmatch('%S+') do q[#q+1]=tonumber(v) end
 local s={dt=q[2],v=q[3],row=q[4],pos={x=q[5],y=q[6],z=q[7]},vel={x=q[8],y=q[9],z=q[10]},fwd={x=q[11],y=q[12],z=q[13]},up={x=q[14],y=q[15],z=q[16]},yaw=q[17],load={[0]=q[18],q[19],q[20],q[21]}}
 local w,o={phase='ground'},{}; H:update(s,w,o); local T=H.throw; local k=R.w(math.floor(s.row+1.5)); local li=H.lift
 out[#out+1]=string.format('[%d,%.0f,%.2f,%.3f,%.3f,%.2f,%.3f,%d,%.1f,%.1f,%d,%.1f,%.2f',q[4],q[3]*3.6,H.off or 0,H.slide or 0,H.slideWant or 0,q[17],w.turn or 0,T and T.side or 0,T and T.need or 0,T and T.weight or 0,H.caught and 1 or 0,(q[18]+q[19]+q[20]+q[21])/850, o.stick or 0)..(H.dbg and string.format(',%.1f,%.1f,%.1f,%.1f',unpack(H.dbg)) or '')..']' end
print('[['..table.concat(out,',')..']]')`);
(async()=>{const st=JSON.parse(set);const head=`Hands = (function()\n${fs.readFileSync(H,'utf8')}\nend)()\nSETS = {${Object.entries(st).map(([k,v])=>k+'='+v)}}\n${q('LINE',b(f('profile')))}${q('UP',b(f('up')))}${q('LIFTS','\n'+f('speeds'))}${q('HELD',rows)}`;
const o=(await lua(['_replay.lua'],head))[0];let last=-99;const sp=b(f('speeds')).split('\n').map(l=>l.split(','));const d=x=>(x*57.3).toFixed(0).padStart(4);
console.log(' row km/h  off | slide want | yaw  asked | thrown need weight | carried light | stick');
for(const x of o){if(x[0]<+r0||x[0]-last<+step)continue;last=x[0];console.log(`${x[0]} ${x[1]} ${x[2].toFixed(1).padStart(5)} | ${d(x[3])} ${d(x[4])} | ${x[5].toFixed(1).padStart(5)} ${x[6].toFixed(1).padStart(5)} | ${String(x[7]).padStart(3)} ${x[8].toFixed(0).padStart(5)} ${x[9].toFixed(0).padStart(5)} | ${x[11].toFixed(0).padStart(4)} ${sp[x[0]][5]} ${x[10]?'CATCH':''} | ${x[12]}${x[13]===undefined?'':' | '+(process.env.NAMES||'bend,back-to-line,learned,lean').split(',').map((n,i)=>n+' '+x[13+i]).join(' ')}`)}})().finally(()=>fs.rmSync(D+'_replay.lua'));
