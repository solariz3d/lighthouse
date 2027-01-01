// node long.js <millions> <name>=<options>.. : practices side by side, 8 threads each, 6 places of 27 cars. What is not said is the recipe of runs.js.
// By itself: waits while the game is open, stops under 8 GB free and goes on from there, judges every kept fifth in the exam with 4 threads (judge/<version>.json, a line in long.txt).
// To end one line by hand: a file END_<name> here; the other goes on. Exit 0 when every line is at its end or was ended so.
const fs=require('fs'),os=require('os'),{spawn,execFileSync}=require('child_process')
const O='C:/consonance-scratch/c-l421-out/',A=O+'again/',V=O+'versions/',P='C:/consonance-scratch/c-l420/driver/brain/page/page.txt',LOG=A+'long.txt'
const [millions,...lines]=process.argv.slice(2);if(!lines.length||!(+millions>0))throw new Error('millions, then lines')
const base={from:'Z:/consonance/c-d1005/versions/H_calm5-end',kept:'sakura_speedway',springs:1,grip:'own',seed:1,places:6,cars:27,batch:6,threads:8,millions,judge:0.1,chance:1,lost:558,pull:0,floor:0,fade:0.6,flat:1,to_flat:0.5,calm:2,
 slides:0.5,swing:1,spread:1,again:0.5,slower:0.5,stand:0.03,brake:600,begins:O+'begins_long.txt',begins_share:0.6,feed:'OWN',blind:8,aside:'acs.exe'}
const ROADS='C:/consonance-scratch/a-l421-out/roads_k_1z.txt'
const all=lines.map(l=>{const i=l.indexOf('=');if(i<1)throw new Error(l+': <name>=<options>');const name=l.slice(0,i),o={...base},m=l.slice(i+1).split(',').filter(Boolean);if(m.length%2)throw new Error(l+': every option wants a value');for(let j=0;j<m.length;j+=2)o[m[j]]=m[j+1].replace(/;/g,',');return{name,o,stop:A+'STOP_'+name,end:A+'END_'+name,state:'waits'}})
const free=()=>os.freemem()/2**30,say=s=>{const t=new Date().toTimeString().slice(0,8)+' '+s;console.log(t);fs.appendFileSync(LOG,t+'\n')},rest=s=>new Promise(k=>setTimeout(k,s*1e3))
const game=()=>/acs\.exe/i.test(execFileSync('tasklist',['/FI','IMAGENAME eq acs.exe'],{windowsHide:true}).toString())
const need=3.5;let low=0
function start(r){fs.rmSync(r.stop,{force:true});const f=fs.openSync(`${V}${r.name}.log`,'a');r.state='runs';const o={...r.o,stop:r.stop}
 const c=spawn(A+'exe/practise.exe',[ROADS,P,V.slice(0,-1),r.name,...Object.entries(o).flatMap(([a,b])=>['--'+a,String(b)])],{stdio:['ignore',f,f],windowsHide:true});try{os.setPriority(c.pid,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
 c.on('close',x=>{fs.closeSync(f);r.state=x===0?'done':fs.existsSync(r.end)?'ended':x===3?'waits':'failed';if(r.state!=='waits')say(`${r.name} ${r.state}, exit ${x}`)})}
const judged=new Set;let busy=false
async function judge(){if(busy||game())return;for(const r of all)for(const k of['1','2','3','4','end']){const v=`${r.name}-${k}`;if(judged.has(v)||!fs.existsSync(`${V}${v}/weights.txt`))continue;busy=true;judged.add(v)
  await new Promise(ok=>{let s='';const c=spawn(process.execPath,[A+'exam.js',v],{env:{...process.env,ONLY:'H:thunder,G:thunder',JOBS:'4'},windowsHide:true});c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',x=>{say(`EXAM ${v}, exit ${x}\n`+s.split('\n').filter(l=>l.startsWith(v)||x).join('\n'));ok()})});busy=false;return}}
;(async()=>{fs.mkdirSync(V,{recursive:true});say(`begins: ${millions} million, ${all.map(r=>r.name).join(', ')}`)
 for(;;){const open=all.filter(r=>r.state==='runs'||r.state==='waits')
  for(const r of open)if(fs.existsSync(r.end)){if(r.state==='runs')fs.writeFileSync(r.stop,'hand\n');else{r.state='ended';say(r.name+' ended')}}
  if(!open.length&&!busy){await judge();if(!busy&&all.every(r=>['1','2','3','4','end'].every(k=>judged.has(`${r.name}-${k}`)||!fs.existsSync(`${V}${r.name}-${k}/weights.txt`))))break}
  const f=free()
  if(f<8&&open.some(r=>r.state==='runs')){if(++low===1)say(`under 8 GB (${f.toFixed(1)}): stops and goes on`);for(const r of open)if(r.state==='runs'&&!fs.existsSync(r.stop))fs.writeFileSync(r.stop,'memory\n')}else if(f>=8)low=0
  const w=open.filter(r=>r.state==='waits'),ready=w.length&&!open.some(r=>fs.existsSync(r.stop)&&r.state==='runs')
  if(ready&&free()>=8.8+need*w.length&&!game())for(const r of w)start(r)
  else if(ready&&w.length>1&&free()>=8.8+need&&!game()&&!open.some(r=>r.state==='runs')&&(all.short=(all.short||0)+1)>60){all.short=0;say('room for one line only: '+w[0].name);start(w[0])}
  judge().catch(e=>say('the exam: '+e));await rest(1)}
 const bad=all.filter(r=>r.state==='failed');say('over: '+all.map(r=>r.name+' '+r.state).join(', '));process.exitCode=bad.length?1:0})()
