// D1005: four runs from K_more-1, one difference each, 25 million decisions, same seed, 3 threads each, two at a time. F_same as it is; F_own told its own last presses; F_flat the pull to flat whole from the start; F_both
const {spawn}=require('child_process'),fs=require('fs'),D='Z:/consonance/c-d1005/',both=D+'air/k1.txt,'+D+'air/t9.txt'
const all=['--from','Z:/consonance/c-d1004/versions/K_more-1','--millions','25','--judge','0.1','--lost','558','--brake','600','--far','30','--pull','0','--floor','0','--flat','1','--to_flat','0.1','--slides','0.5','--swing','1','--spread','1','--again','0.5','--slower','0.5','--stand','0.03','--begins','Z:/consonance/c-d1002/new/begins.txt','--begins_share','0.3']
const own=['--feed','OWN'],flat=['--fade','0.001'],PAIRS=[{F_same:[],F_own:own},{F_flat:flat,F_both:[...own,...flat]}]
const go=(n,a)=>new Promise(k=>spawn('node',[D+'run.js',n,'3',both,...all,...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe1',HALT:'STOP_F'}}).on('close',k))
;(async()=>{let bad=0;for(const p of PAIRS){if(fs.existsSync(D+'STOP_F'))break;const c=await Promise.all(Object.entries(p).map(([n,a])=>go(n,a)));if(c.some(x=>x))bad=1}process.exitCode=bad})()
