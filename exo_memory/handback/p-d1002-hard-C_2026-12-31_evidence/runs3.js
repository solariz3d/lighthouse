// as runs2.js, and the tries before a fall begin up to half slower (exe14)
const {spawn}=require('child_process'),fs=require('fs'),D='Z:/consonance/c-d1002/',V=D+'versions2/',R=D+'g3/roads.txt'
const last=n=>V+[...fs.readFileSync(V+n+'.log','utf8').matchAll(/^KEPT\t(\S+)/gm)].pop()[1]
const lap=['--begins',D+'new/begins.txt','--begins_share','0.3','--spread','1'],wild=['--slides','0.5','--swing','1','--flat','1','--to_flat','0.1','--pull','0','--floor','0',...lap]
const more=['--again','0.5','--slower','0.5','--stand','0.03']
const RUNS={S_hard:['3','--from',last('A_hard'),'--lost','2234',...wild,...more],S_lap:['3','--from',last('A_lap'),'--lost','2234',...wild,...more]}
const OLD={G_hard:['2','--from',last('W_hard'),'--lost','2234',...wild],G_sure:['2','--from',last('W_hard'),'--lost','4467',...wild],
 G_lap:['2','--from',last('W_lap'),'--lost','2234',...wild],G_foot:['1','--from',last('W_foot'),...lap,'--foot_fade','0']}
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];console.log(n,a[1]);spawn('node',[D+'again/run.js',n,t,R,'--millions','100','--judge','0.1',...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe14',HALT:'STOP_S'}}).on('close',k)})
Promise.all((process.argv[2]||Object.keys(RUNS).join(',')).split(',').map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
