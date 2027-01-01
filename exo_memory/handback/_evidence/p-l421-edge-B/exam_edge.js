// node exam.js <version>..   96 cars a test in k_1z, cut in quarters that run side by side (JOBS, 4) and joined from the raw times -> judge/<version>.json and a table.
// Tests: H line to line from the hotlap spawn, G from the grid (Sakura too, in no lesson), 9 the hotlap in t_9z if th9.txt is there. ONLY=H:thunder,G:sakura picks. A test that is there already is not run again. Stands aside for the game.
const fs=require('fs'),os=require('os'),{spawn,execFileSync}=require('child_process');os.setPriority(19)
const O='C:/consonance-scratch/b-l421-out/edge/',C0='C:/consonance-scratch/c-l421-out/',P='C:/consonance-scratch/b-l420/driver/brain/page/page.txt',Q=+(process.env.QUARTERS||4),EACH=24
const homes=[C0+'versions/','Z:/consonance/c-d1005/versions/','Z:/consonance/c-d1004/versions/','C:/consonance-scratch/b-l421-out/versions/','C:/consonance-scratch/b-l421-out/hand/'],at=v=>{const h=homes.find(h=>fs.existsSync(h+v+'/weights.txt'));if(!h)throw new Error(v+' not there');return h+v}
const roads=fs.readFileSync(C0+'four.txt','utf8').split(/\r?\n/).filter(Boolean),fig=roads.shift(),TH='thunderhead'
const tests=[];for(const r of roads){const id=r.split('|')[0];if(!/^sakura/.test(id))tests.push(['H',id,r]);tests.push(['G',id,r])}
if(fs.existsSync(C0+'th9.txt')){const l=fs.readFileSync(C0+'th9.txt','utf8').split(/\r?\n/);tests.push(['9',l[1].split('|')[0],l[1]])}
const only=(process.env.ONLY||'').split(',').filter(Boolean),want=t=>!only.length||only.some(o=>{const[a,b]=o.split(':');return t[0]===a&&(!b||t[1].startsWith(b))})
fs.mkdirSync(O+'judge/lists',{recursive:true});for(const[k,id,row]of tests)fs.writeFileSync(`${O}judge/lists/${k}_${id}.txt`,fig+'\n'+row+'\n')
const game=()=>/acs\.exe/i.test(execFileSync('tasklist',['/FI','IMAGENAME eq acs.exe'],{windowsHide:true}).toString()),wait=s=>new Promise(k=>setTimeout(k,s*1e3))
const busy=()=>/practise/i.test(execFileSync('tasklist',['/FI','IMAGENAME eq practise.exe'],{windowsHide:true}).toString()) // the practice stops itself under 8 GB: a piece is 30 MB and begins with 8.3 free
const run=(v,k,id,q)=>new Promise((ok,no)=>{let s='';const e={...process.env,WIDE:'1',RAW:'1',N:String(EACH),SEED:String(91000+q*100),T:'1'};delete e.GRID;delete e.LINE;if(k==='G')e.GRID='1';else e.LINE=C0+'line.txt'
 const c=spawn(O+'exe/laps3.exe',[`${O}judge/lists/${k}_${id}.txt`,P,at(v)],{env:e,windowsHide:true});c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',x=>{const m=/^RAW (.*)$/m.exec(s);if(x!==0||!m)return no(new Error(`${v} ${k} ${id}: exit ${x} ${s.slice(-400)}`));ok(JSON.parse(m[1]))})})
;(async()=>{const vs=process.argv.slice(2);if(!vs.length)throw new Error('no version');const book={},jobs=[]
 for(const v of vs){at(v);const f=`${O}judge/${v}.json`;book[v]=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};for(const[k,id]of tests.filter(want)){const n=k+' '+id;if(book[v][n]&&book[v][n].length>=Q)continue;book[v][n]=[];for(let q=0;q<Q;q++)jobs.push([v,k,id,q])}}
 jobs.sort((a,b)=>/centri|sakura/.test(b[2])-/centri|sakura/.test(a[2]));const t0=Date.now();let i=0
 await Promise.all(Array.from({length:+(process.env.JOBS||4)},async()=>{while(i<jobs.length){const[v,k,id,q]=jobs[i++];while(game()||os.freemem()/2**30<(busy()?8.3:5))await wait(5);book[v][k+' '+id][q]=await run(v,k,id,q)}}))
 for(const v of vs)fs.writeFileSync(`${O}judge/${v}.json`,JSON.stringify(book[v]))
 const pc=(a,b)=>(a/b*100).toFixed(0).padStart(3)
 console.log(`${jobs.length} pieces, ${((Date.now()-t0)/1e3).toFixed(0)} s\nversion         test  road        whole   middle   best | over 20, s a lap-time of 100 | near straights flat/brake (Thunderhead) | override % | km/h at the line, lost before it | lost at rows, by hundreds`)
 for(const v of vs)for(const[n,qs]of Object.entries(book[v])){if(!want([n[0],n.slice(2)]))continue;const a=[].concat(...qs.map(q=>q.times)).sort((x,y)=>x-y),f=[].concat(...qs.map(q=>q.falls)),s=[0,1,2,3,4].map(j=>qs.reduce((x,q)=>x+q.s[j],0)),m=[0,1,2].map(j=>qs.reduce((x,q)=>x+q.more[j],0)),l=[].concat(...qs.map(q=>q.line)).sort((x,y)=>x-y),cars=qs.reduce((x,q)=>x+q.cars,0),h={};f.forEach(r=>{const b=Math.floor(r/100)*100;h[b]=(h[b]||0)+1})
  console.log(`${v.padEnd(15)} ${n[0]}     ${n.slice(2,13).padEnd(11)} ${String(a.length).padStart(3)}/${cars}  ${a.length?a[a.length>>1].toFixed(1).padStart(6):'     -'}  ${a.length?a[0].toFixed(1).padStart(6):'     -'} | ${(s[3]/s[0]*100).toFixed(1).padStart(5)} | ${m[0]?pc(m[1],m[0])+'/'+pc(m[2],m[0]):'   -   '} | ${pc(s[2],s[0])} | ${l.length?l[l.length>>1].toFixed(0)+', '+qs.reduce((x,q)=>x+q.early,0):'-'} | ${Object.entries(h).sort((x,y)=>y[1]-x[1]).slice(0,8).map(([b,c])=>b+':'+c).join(' ')}`)}
})().catch(e=>{console.error(String(e));process.exit(1)})
