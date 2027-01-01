// on Alpha's flight and in Bravo's car with two axles and the road's twist (t8) beside b30, half the places each, all roads (exe3), both from the last T_spin. U_far differs from U_half in one thing: a nose past 30 degrees is a lost car
const {spawn}=require('child_process'),fs=require('fs'),D='Z:/consonance/c-d1003/',V=D+'versions/',both=D+'air/b30.txt,'+D+'air/t8.txt'
const last=[...fs.readFileSync(V+'T_spin.log','utf8').matchAll(/^KEPT\t(\S+)/gm)].pop()[1]
const all=['--from',V+last,'--millions','100','--judge','0.1','--lost','2234','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const RUNS={U_half:['3'],U_far:['4','--far','30']};console.log('from',last)
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];spawn('node',[D+'run.js',n,t,both,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe3',HALT:'STOP_U'}}).on('close',k)})
Promise.all(Object.keys(RUNS).map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
