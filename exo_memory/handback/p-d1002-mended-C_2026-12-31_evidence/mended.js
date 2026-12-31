// the runs in the car with the game's gears (exe9), one start for all. Each goes on from its parent's last version.
const {spawn}=require('child_process'),fs=require('fs'),D='Z:/consonance/c-d1002/',V=D+'versions2/',R='Z:/consonance/a-d1002/roads_all_tyres.txt'
const last=n=>{const k=[...fs.readFileSync(V+n+'.log','utf8').matchAll(/^KEPT\t(\S+)/gm)].pop()[1];return V+k}
const lap=['--begins',D+'hislap/begins.txt','--begins_share','0.3'],wild=['--slides','0.5','--swing','1','--flat','1','--to_flat','0.1','--lost','1117','--pull','0.03','--floor','0','--fade','0.3']
const RUNS={M_wild:['2','--from',last('N_wild'),'--judge','0.05',...wild],M_wildlap:['2','--from',last('N_wild'),'--judge','0.05',...wild,...lap],
 M_foot:['1','--from',last('H_foot'),'--judge','0.05',...lap,'--foot_fade','0'],M_half:['1','--from',last('H_foot'),'--judge','0.1',...lap,'--foot_fade','0','--lost','2234']}
const go=n=>new Promise(k=>{const [t,...a]=RUNS[n];console.log(n,a[1]);spawn('node',[__dirname+'/run.js',n,t,R,'--millions','40',...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe9',HALT:'STOP_M'}}).on('close',k)})
Promise.all((process.argv[2]||Object.keys(RUNS).join(',')).split(',').map(go)).then(c=>{process.exitCode=c.some(x=>x)?1:0})
