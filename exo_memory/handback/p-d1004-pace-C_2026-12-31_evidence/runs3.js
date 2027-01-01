// from the version that came round Thunderhead in 123.9 s in the game (K_more-1), in k_1 and t_9, half the places each, the price on the brake (600) and the 30 degree rule as it had them. M_more a fall 558 m as before, M_dear 1117
const {spawn}=require('child_process'),D='Z:/consonance/c-d1004/',V=D+'versions/',both=D+'air/k1.txt,'+D+'air/t9.txt'
const all=['--from',V+'K_more-1','--millions','60','--judge','0.1','--brake','600','--far','30','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const RUNS={M_more:['4','--lost','558'],M_dear:['3','--lost','1117']}
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];spawn('node',[D+'run.js',n,t,both,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe1',HALT:'STOP_M'}}).on('close',k)})
Promise.all(Object.keys(RUNS).map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
