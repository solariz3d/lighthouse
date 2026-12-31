// the runs after the break: the two go on (same options, new build), grips, swinging starts and WILD join from P5-3. 7 threads.
const {spawn}=require('child_process'),R='Z:/consonance/a-d1002/roads_all_tyres.txt',O='Z:/consonance/c-d1002/again/',G=[0.75,0.8,0.85,0.9,0.95,1].map(g=>O+`g_${g}.txt`).join(',')
const N=['--millions','40','--judge','0.15'],RUNS={plain:['N_plain','2',R],flat:['N_flat','1',R,'--flat','1','--to_flat','0.1'],grips:['N_grips','2',G,...N],swing:['N_swing','1',R,...N,'--slides','0.3','--swing','1'],
 wild:['N_wild','1',R,...N,'--slides','0.5','--swing','1','--flat','1','--to_flat','0.1','--lost','1117','--pull','0.1','--floor','0']}
const go=a=>new Promise(k=>spawn('node',[__dirname+'/run.js',...a],{stdio:'inherit',windowsHide:true,env:{...process.env,EXE:'exe6'}}).on('close',k))
Promise.all(process.argv[2].split(',').map(w=>{const [n,t]=w.split(':'),a=[...RUNS[n]];if(t)a[1]=t;return go(a)})).then(c=>{process.exitCode=c.some(x=>x)?1:0})
