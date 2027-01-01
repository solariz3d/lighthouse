// pace from the version that came round Thunderhead and Centrifuge in the game (U_far-1), in b30 and t_9, half the places each, the committed program (exe4), a nose too far out is a lost car. One thing looser in each, against U_far (30 degrees, 2234 m a fall):
// P_cheap a fall costs half; P_cheaper a quarter; P_35 the nose may go to 35 degrees
const {spawn}=require('child_process'),D='Z:/consonance/c-d1003/',V=D+'versions/',both=D+'air/b30.txt,'+D+'air/t9.txt'
const all=['--from',V+'U_far-1','--millions','60','--judge','0.1','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const RUNS={P_cheap:['3','--lost','1117','--far','30'],P_cheaper:['2','--lost','558','--far','30'],P_35:['2','--lost','2234','--far','35']}
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];spawn('node',[D+'run.js',n,t,both,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe4',HALT:'STOP_P'}}).on('close',k)})
Promise.all(Object.keys(RUNS).map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
