// pace: Bravo's k_1 (learnt from many big slides) and t_9, half the places each, the price on the brake at 600 m a radian, a fall 558 m, both from the last K_four. One difference: L_rule keeps "a nose past 30 degrees is lost", L_free does not
const {spawn}=require('child_process'),fs=require('fs'),D='Z:/consonance/c-d1004/',V=D+'versions/',both=D+'air/k1.txt,'+D+'air/t9.txt'
const last=process.env.FROM||[...fs.readFileSync(V+'K_four.log','utf8').matchAll(/^KEPT\t(\S+)/gm)].pop()[1]
const all=['--from',V+last,'--millions','60','--judge','0.1','--lost','558','--brake','600','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const RUNS={L_free:['4'],L_rule:['3','--far','30']};console.log('from',last)
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];spawn('node',[D+'run.js',n,t,both,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe1',HALT:'STOP_L'}}).on('close',k)})
Promise.all(Object.keys(RUNS).map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
