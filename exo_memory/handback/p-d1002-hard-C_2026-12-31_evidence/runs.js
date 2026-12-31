// the runs on Alpha's ground, in Bravo's car, all in cars drawn from the whole range (exe11). G_sure and G_hard differ in the price of a fall alone.
const {spawn}=require('child_process'),fs=require('fs'),D='Z:/consonance/c-d1002/',V=D+'versions2/',R=D+'g3/roads.txt'
const last=n=>V+[...fs.readFileSync(V+n+'.log','utf8').matchAll(/^KEPT\t(\S+)/gm)].pop()[1]
const lap=['--begins',D+'new/begins.txt','--begins_share','0.3','--spread','1'],wild=['--slides','0.5','--swing','1','--flat','1','--to_flat','0.1','--pull','0','--floor','0',...lap]
const RUNS={G_hard:['2','--from',last('W_hard'),'--lost','2234',...wild],G_sure:['2','--from',last('W_hard'),'--lost','4467',...wild],
 G_lap:['2','--from',last('W_lap'),'--lost','2234',...wild],G_foot:['1','--from',last('W_foot'),...lap,'--foot_fade','0']}
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];console.log(n,a[1]);spawn('node',[D+'again/run.js',n,t,R,'--millions','40','--judge','0.1',...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe11',HALT:'STOP_G'}}).on('close',k)})
Promise.all((process.argv[2]||Object.keys(RUNS).join(',')).split(',').map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
