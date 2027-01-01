// the second call: JET on the best of the four, beside one other, both from K_more-1, 25 million decisions, same seed, 3 threads each. Arguments: <name>:<options with commas> ...
const {spawn}=require('child_process'),D='Z:/consonance/c-d1005/',both=D+'air/k1.txt,'+D+'air/t9.txt'
const all=['--from','Z:/consonance/c-d1004/versions/K_more-1','--millions','25','--judge','0.1','--lost','558','--brake','600','--far','30','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const go=s=>new Promise(k=>{const [n,...a]=s.split(':');spawn('node',[D+'run.js',n,'3',both,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe3',HALT:'STOP_F'}}).on('close',k)})
Promise.all(process.argv.slice(2).map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
