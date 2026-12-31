// node score.js [--wait <min>] <version>..: waits for them (a dead run counts as done), then for each: the exam on Thunderhead, whole laps on four roads, Sakura, by stretch
const fs=require('fs'),{spawn}=require('child_process'),D='Z:/consonance/c-d1002/',V=D+'versions2/',P='C:/consonance-scratch/c-l420/driver/brain/page/page.txt',a=process.argv.slice(2);let min=0;if(a[0]==='--wait'){min=+a[1];a.splice(0,2)}
const there=v=>fs.existsSync(V+v+'/version.txt'),t0=Date.now(),dead=v=>/stopped:|panicked/.test(fs.readFileSync(V+v.replace(/-[^-]*$/,'')+'.log','utf8'))
const run=(e,x)=>new Promise(k=>{let o='';const c=spawn(e,x,{windowsHide:true,env:{...process.env,T:'1'}});c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',q=>k(o.trim()+(q?`\nexit ${q}`:'')))})
;(async()=>{while(!a.every(v=>there(v)||dead(v))&&Date.now()-t0<min*60e3)await new Promise(k=>setTimeout(k,2000))
 const L=D+'new/laproads.txt'
 for(const v of a){if(!there(v)){console.log(v,'does not stand');continue}
  const [e,s,l,k]=await Promise.all([run('node',[D+'new/read.js',V+v]),run(D+'exe9/exam.exe',[D+'new/sakura.txt',P,V+v+'/weights.txt','--starts','400','--threads','1']),run(D+'exe10/laps.exe',[L,P,V+v]),run(D+'exe9/stretch.exe',[D+'new/thunder.txt',P,D+'hislap/tab/2026-12-30_044329_thunderhead_raceway.tab',D+'new/begins.txt',V+v])])
  console.log(`== ${v} ${fs.readFileSync(V+v+'/version.txt','utf8').match(/^decisions.*/m)[0]}\n`+e.split('\n').filter(x=>!/\tcoach\t/.test(x)).join('\n')+'\nSakura '+s.split('\n').pop().trim()+'\n'+l.split('\n').slice(1).join('\n')+'\nstretch sum '+(k.match(new RegExp(`^${v}.*\\t([\\d.]+)\\t(\\d+ of 96)`,'m'))||[]).slice(1).join(' s, lost '))}})()
