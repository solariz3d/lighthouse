const {run}=require('./benches/world/kn5-picture/run.js');const [,,out,eye,kn5,size]=process.argv;
Promise.resolve(run({inputs:{kn5:kn5||'Z:/consonance/e-d976/land/land_3.kn5',checkout:'C:/consonance-scratch/e-d797-seams',eye,dark:'yes',size:size||'1280x720'},out,log:console.log})).catch(e=>{console.error(e);process.exitCode=1;});
