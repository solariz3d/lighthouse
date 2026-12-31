// from N_plain-1: H_starts, 0.3 of the tries out of the list; H_foot, the same and the coach's pull on the foot gone over the first 0.3 of the practice
const {spawn}=require('child_process'),R='Z:/consonance/a-d1002/roads_all_tyres.txt',H=__dirname.replace(/\\/g,'/')
const N=['--from','Z:/consonance/c-d1002/versions2/N_plain-1','--millions','40','--judge','0.05','--begins',H+'/begins.txt','--begins_share','0.3']
const RUNS={starts:['H_starts','2',R,...N],foot:['H_foot','1',R,...N,'--foot_fade','0.3']}
const go=a=>new Promise(k=>spawn('node',[H+'/../again/run.js',...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe8',HALT:'STOP_H'}}).on('close',k))
Promise.all(process.argv[2].split(',').map(n=>go(RUNS[n]))).then(c=>{process.exitCode=c.some(x=>x)?1:0})
