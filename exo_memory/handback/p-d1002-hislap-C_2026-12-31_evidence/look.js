// waits for both first versions (28 min at the most), then: Thunderhead in the exam, by stretch and from the lap's starts, and Sakura, which nobody was taught
const fs=require('fs'),{execFileSync,spawn}=require('child_process'),D='Z:/consonance/c-d1002/',V=D+'versions2/',P='C:/consonance-scratch/c-l420/driver/brain/page/page.txt',w=process.argv.slice(2),t0=Date.now()
const there=v=>fs.existsSync(V+v+'/version.txt'),dead=v=>{const l=V+v.replace(/-\d$/,'')+'.log';return /stopped:|STOPPED|panicked/.test(fs.readFileSync(l,'utf8'))}
const run=(e,a)=>new Promise(k=>{let o='';const c=spawn(e,a,{windowsHide:true,env:{...process.env,T:'1'}});c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',x=>k(o+(x?`exit ${x}\n`:'')))})
;(async()=>{while(!w.every(v=>there(v)||dead(v))){if(Date.now()-t0>28*60e3){console.log('28 min, not all stand');break}await new Promise(k=>setTimeout(k,2000))}
 const v=w.filter(there);console.log('stand:',v.join(' '));if(!v.length){process.exitCode=1;return}
 fs.writeFileSync(D+'hislap/sakura.txt',fs.readFileSync('Z:/consonance/a-d1002/roads_all_tyres.txt','utf8').split(/\r?\n/).filter(l=>/^(figures|sakura)/.test(l)).join('\n')+'\n')
 const all=[...v,...(fs.existsSync(D+'hislap/sak_N_plain-1.txt')?[]:['N_plain-1'])]
 const [a,...b]=await Promise.all([run(D+'hislap/stretch.exe',[D+'again/thunder.txt',P,D+'hislap/tab/2026-12-30_044329_thunderhead_raceway.tab',D+'hislap/begins.txt',...v.map(x=>V+x)]),...v.map(x=>run('node',[D+'again/read.js',V+x])),...all.map(x=>run(D+'exe3/exam.exe',[D+'hislap/sakura.txt',P,V+x+'/weights.txt','--starts','400','--threads','1']).then(o=>{fs.writeFileSync(D+'hislap/sak_'+x+'.txt',o);return o}))])
 console.log(a);console.log(b.join('\n').split('\n').filter(l=>l&&!/\tcoach\t/.test(l)).join('\n'));for(const x of v)console.log(fs.readFileSync(V+x+'/version.txt','utf8').split('\n').filter(l=>/^(name|decisions|last_round)/.test(l)).join(' | '))})()
