// node climb.js <no new link after HH:MM> <links stop at HH:MM> : two chains of short runs side by side, 7 threads each. state_<chain>.json is where each stands, climb.txt says all. Ends by itself; takes up where it stopped.
// RULE: on a link's own fresh starts (384 cars, spread 0.35) a version takes the place if it is 0.3 s quicker or more and at most 4 whole laps of 192 fewer, or brings 6 laps more or more and is at most 0.1 s slower; never under the first holder's figure in this car (768 cars, start.json) less 7.
const fs=require('fs'),os=require('os'),{spawn,execFileSync}=require('child_process')
const O='C:/consonance-scratch/c-l421-out/',V=O+'versions/',B=O+'climb/',P='C:/consonance-scratch/c-l420/driver/brain/page/page.txt',ROADS='C:/consonance-scratch/a-l421-out/roads_k_1o.txt',FIRST='n_big1-2',FLOOR0=7,KEPT=['2','3','4','end']
const hour=x=>{const m=/^(\d\d):(\d\d)$/.exec(x||'');if(!m)throw new Error('HH:MM');const d=new Date();d.setHours(+m[1],+m[2],0,0);return +d},LAST=hour(process.argv[2]),STOP=hour(process.argv[3]),MAX=+(process.env.MAX||99),MILLIONS=+(process.env.MILLIONS||6),TAG=process.env.TAG||''
const base={teacher:'C:/consonance-scratch/b-l421-out/versions/both1-best',ways:O+'ways_th_o.txt,'+O+'ways_g.txt',button:'ways',stick_chance:0.02,kept:'sakura_speedway',springs:1,grip:'own',places:16,cars:20,batch:16,threads:7,millions:MILLIONS,judge:0.05,chance:1,lost:558,pull:0.3,floor:0.3,pull_button:1,fade:0.001,flat:1,to_flat:0.5,calm:2,
 slides:0.5,swing:1,spread:0.35,again:0.5,slower:0.5,stand:0.03,brake:600,begins:O+'begins_long.txt',begins_share:0.6,feed:'OWN',blind:8,aside:'acs.exe'}
const say=s=>{const t=new Date().toTimeString().slice(0,8)+' '+s;console.log(t);fs.appendFileSync(B+TAG+'climb.txt',t+'\n')},rest=s=>new Promise(k=>setTimeout(k,s*1e3)),free=()=>os.freemem()/2**30
const game=()=>/acs\.exe/i.test(execFileSync('tasklist',['/FI','IMAGENAME eq acs.exe'],{windowsHide:true}).toString())
const mid=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:NaN}
function read(into,v){const b=JSON.parse(fs.readFileSync(`${B}judged/${into}/judge/${v}.json`)),q=x=>b[Object.keys(b).find(n=>n.startsWith(x+' thunder'))],h=q('H'),g=q('G'),all=[...h,...g],T=p=>p.flatMap(c=>c.times),S=(p,i)=>p.reduce((x,c)=>x+c.s[i],0),cars=all.reduce((x,c)=>x+c.cars,0),falls={};all.flatMap(c=>c.falls).forEach(r=>{const k=Math.floor(r/100)*100;falls[k]=(falls[k]||0)+1})
 return{v,cars,laps:+(T(all).length/cars*192).toFixed(1),spawn:mid(T(h)),grid:mid(T(g)),s:+((mid(T(h))+mid(T(g)))/2).toFixed(2),button:[S(h,2)/S(h,0)*100,S(g,2)/S(g,0)*100].map(x=>+x.toFixed(0)),touch:+mid(all.flatMap(c=>c.touch||[])).toFixed(0),falls:Object.entries(falls).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x.join(':')).join(' ')}}
const line=r=>`${r.v} laps ${r.laps} of 192 (${r.cars} cars), ${r.s} s (spawn ${r.spawn.toFixed(1)}, grid ${r.grid.toFixed(1)}), button ${r.button.join('/')} %, touch ${r.touch}, falls ${r.falls}`
const exam=(into,seed0,quarters,jobs,vs)=>new Promise((ok,no)=>{let s='';const c=spawn(process.execPath,[B+'exam_c.js',...vs],{env:{...process.env,SEED0:String(seed0),INTO:TAG+into,SHARE:'0.35',ONLY:'H:thunder,G:thunder',QUARTERS:String(quarters),JOBS:String(jobs)},windowsHide:true});c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',x=>x===0?ok(vs.map(v=>read(TAG+into,v))):no(new Error(`exam ${into}: exit ${x} ${s.slice(-300)}`)))})
let FLOOR=NaN
const better=(n,h)=>n.laps>=FLOOR&&((h.s-n.s>=0.3&&n.laps>=h.laps-4)||(n.laps-h.laps>=6&&n.s-h.s<=0.1))
const worth=(n,h)=>(h.s-n.s)+(n.laps>=h.laps?(n.laps-h.laps)/20:(n.laps-h.laps)/8)
let quiet=0;const still=()=>{if(game()){quiet=0;return false}quiet=quiet||Date.now();return Date.now()-quiet>40e3} // the game closes for some seconds between two drives
let gate=Promise.resolve() // starts one after the other, so that the second sees the memory the first took
const room=()=>{const g=gate.then(async()=>{let n=0;while(!still()||free()<8.8+1.5){if(Date.now()>STOP)return false;if(n++%60===0)say(`waits: ${free().toFixed(1)} GB free${game()?', the game is open':''}`);await rest(2)}return true});gate=g.then(x=>x?rest(20):0);return g}
async function practise(name,from,seed){const stop=B+'STOP_'+name;if(fs.existsSync(`${V}${name}-end/weights.txt`))return true
 for(;;){if(!await room())return false;fs.rmSync(stop,{force:true});const f=fs.openSync(`${V}${name}.log`,'a'),o={from:V+from,...base,seed,stop}
  const c=spawn(B+'exe/practise.exe',[ROADS,P,V.slice(0,-1),name,...Object.entries(o).flatMap(([a,b])=>['--'+a,String(b)])],{stdio:['ignore',f,f],windowsHide:true});try{os.setPriority(c.pid,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
  const w=setInterval(()=>{if(fs.existsSync(stop))return;if(Date.now()>STOP)fs.writeFileSync(stop,'clock\n');else if(free()<8){say(`${name}: ${free().toFixed(1)} GB free, stops and goes on`);fs.writeFileSync(stop,'memory\n')}},1000)
  const x=await new Promise(k=>c.on('close',k));clearInterval(w);fs.closeSync(f);if(x===0)return true;if(x!==3)throw new Error(`${name}: exit ${x}`);if(Date.now()>STOP)return false}}
async function chain(c,k,from){const F=`${B}${TAG}state_${c}.json`,st=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{chain:c,holder:from,links:[]}
 while(st.links.length<MAX&&Date.now()<LAST){const n=st.links.length+1,name=`${TAG}c${c}${n}`,seed=k*100+n,t0=Date.now(),s0=2000000+k*200000+n*4000
  if(!await practise(name,st.holder,seed)){say(`${name}: stopped by the clock, not counted`);break}
  const t1=Date.now(),choice=await exam(name+'_choice',s0,4,7,[st.holder,...KEPT.map(x=>`${name}-${x}`)]),h0=choice.shift();choice.sort((a,b)=>worth(b,h0)-worth(a,h0));const best=choice[0]
  const link={n,name,seed,from:st.holder,holder_choice:h0,choice,took:false}
  if(worth(best,h0)<-0.3)link.why='none near the holder on the starts of the choice'
  else{const[h,b]=await exam(name+'_fresh',s0+2000,8,7,[st.holder,best.v]);Object.assign(link,{fresh_holder:h,fresh_best:b,took:better(b,h)})}
  link.minutes=[(t1-t0)/6e4,(Date.now()-t1)/6e4].map(x=>+x.toFixed(1));if(link.took)st.holder=best.v;st.links.push(link);fs.writeFileSync(F+'.new',JSON.stringify(st,null,1));fs.renameSync(F+'.new',F)
  say(`LINK ${c}${n} ${link.took?'CHANGES HANDS':'holds'}; ${link.minutes.join(' + ')} min${link.why?'; '+link.why:''}\n  choice, holder: ${line(h0)}\n`+choice.map(x=>'  choice: '+line(x)).join('\n')+(link.fresh_best?`\n  fresh, holder: ${line(link.fresh_holder)}\n  fresh, best:   ${line(link.fresh_best)}`:''))}
 return st}
// a car file without cold tyres must go in the new program as in the old one, to the last figure
function same(){const{execFileSync:x}=require('child_process'),e={...process.env,WIDE:'0.35',RAW:'1',N:'24',SEED:'77000',T:'8',GRID:'1'},q=p=>x(p,[O+'pair/n/judge/lists/G_thunderhead_raceway__no_dogbowls.txt',P,V+FIRST],{env:e,windowsHide:true}).toString().match(/^RAW .*$/m)[0],a=q(O+'pair/exe6/laps4.exe'),b=q(B+'exe/laps5.exe');if(a!==b)throw new Error('the new program drives the old car otherwise:\n'+a.slice(0,300)+'\n'+b.slice(0,300));say('old and new program drive k_1n alike, 24 cars')}
;(async()=>{say(`begins, no new link after ${process.argv[2]}, stops ${process.argv[3]}`)
 while(!still()){if(Date.now()>STOP)throw new Error('the game was open to the end');await rest(3)}
 same();const SF=B+TAG+'start.json';const s=fs.existsSync(SF)?JSON.parse(fs.readFileSync(SF)):await exam('start',900000,16,14,[FIRST,'l2_him-4']);fs.writeFileSync(SF,JSON.stringify(s));s.forEach(x=>say('START '+line(x)));FLOOR=s[0].laps-FLOOR0;say('the floor: '+FLOOR)
 const r=await Promise.allSettled([chain('a',5,'n_big1-2'),chain('b',6,'o_ca1-3')]);r.filter(x=>x.status==='rejected').forEach(x=>say('FAILED '+x.reason));const ok=r.filter(x=>x.status==='fulfilled').map(x=>x.value)
 const all=[...new Set(['l2_him-4',FIRST,'o_ca1-3','o_cb4-end',...ok.flatMap(s=>s.links.filter(l=>l.took).map(l=>l.fresh_best.v))])];say('at the end, all holders on starts nobody was chosen by: '+all.join(', '))
 const e=await exam('end',+(process.env.END0||5000000),+(process.env.END_Q||16),14,all);e.forEach(x=>say('END '+line(x)));fs.writeFileSync(B+TAG+'end.json',JSON.stringify(e,null,1));say('over');process.exitCode=ok.length===2?0:1})().catch(e=>{say('FAILED '+e);process.exit(1)})
