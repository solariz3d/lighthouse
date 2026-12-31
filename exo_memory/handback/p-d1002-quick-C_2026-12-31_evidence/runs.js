// the runs in the newly learnt car (exe10), one start for all. W_up and W_hard differ in the spread of the cars alone.
const {spawn}=require('child_process'),fs=require('fs'),D='Z:/consonance/c-d1002/',V=D+'versions2/',R=D+'new/roads.txt'
const last=n=>V+[...fs.readFileSync(V+n+'.log','utf8').matchAll(/^KEPT\t(\S+)/gm)].pop()[1]
const lap=['--begins',D+'new/begins.txt','--begins_share','0.3'],wild=['--slides','0.5','--swing','1','--flat','1','--to_flat','0.1','--pull','0','--floor','0',...lap]
const RUNS={W_up:['2','--from',V+'M_wildup-1','--lost','2234',...wild],W_hard:['3','--from',V+'M_wildup-1','--lost','2234',...wild,'--spread','1'],
 W_lap:['1','--from',last('M_wildlap'),'--lost','1117',...wild],W_foot:['1','--from',V+'H_foot-at277499',...lap,'--foot_fade','0','--spread','1']}
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];console.log(n,a[1]);spawn('node',[D+'again/run.js',n,t,R,'--millions','40','--judge','0.1',...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe10',HALT:'STOP_W'}}).on('close',k)})
Promise.all((process.argv[2]||Object.keys(RUNS).join(',')).split(',').map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
