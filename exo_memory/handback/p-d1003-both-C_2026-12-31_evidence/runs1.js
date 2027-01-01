// practice from S_hard-1 in the car that holds (b30) and the car that spins (q4), half the places each, on the roads without the false crest. One difference in each run:
// T_two as said; T_sure a fall costs twice as much; T_spin the spinning car alone
const {spawn}=require('child_process'),D='Z:/consonance/c-d1003/',S='Z:/consonance/c-d1002/versions2/S_hard-1',both=D+'b30_no_eagleton.txt,'+D+'q4_no_eagleton.txt'
const all=['--from',S,'--millions','60','--judge','0.1','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const RUNS={T_two:['3',both,'--lost','2234'],T_sure:['2',both,'--lost','4467'],T_spin:['2',D+'q4_no_eagleton.txt','--lost','2234']}
const go=n=>new Promise(k=>{const [t,r,...a]=RUNS[n];spawn('node',[D+'run.js',n,t,r,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe1',HALT:'STOP_T'}}).on('close',k)})
Promise.all(Object.keys(RUNS).map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
