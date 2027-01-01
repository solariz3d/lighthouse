// a price on braking while the nose goes out, in b30 and t_9, the 30 degree rule kept, a fall 558 m as P_cheaper had it. K_brake 200 m a radian under the whole brake, K_more 600, both from P_cheaper-3; K_four as K_brake, from the quicker P_cheaper-4.
// What stands beside them without the price: P_cheaper-4 and P_cheaper-end, the same line gone on
const {spawn}=require('child_process'),D='Z:/consonance/c-d1004/',S='Z:/consonance/c-d1003/versions/',both=D+'air/b30.txt,'+D+'air/t9.txt'
const all=['--millions','60','--judge','0.1','--lost','558','--far','30','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const RUNS={K_brake:['3','--from',S+'P_cheaper-3','--brake','200'],K_more:['2','--from',S+'P_cheaper-3','--brake','600'],K_four:['2','--from',S+'P_cheaper-4','--brake','200']}
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];spawn('node',[D+'run.js',n,t,both,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe1',HALT:'STOP_K'}}).on('close',k)})
Promise.all(Object.keys(RUNS).map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
