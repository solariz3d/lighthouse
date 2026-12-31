// every arm on every road, five at a time, what is finished is not run again.  node queue.js <arms.json> "<seeds> <car> <pace>" ...
const{spawn}=require('child_process'),fs=require('fs'),A=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),Q=[];
for(const j of process.argv.slice(3)){const[s,c,p]=j.split(' ');for(const a in A)for(const x of s.split(','))Q.push([a,x,c,p])}
const done=([a,s,c,p])=>{try{return/ROUND: 9629/.test(fs.readFileSync(`out/${a}_${c}_${p}_${s}.txt`,'utf8'))}catch{return false}};
const go=([a,s,c,p])=>new Promise(ok=>{const k=spawn('C:/Program Files/Git/bin/bash.exe',['Z:/consonance/b-d1001/arm.sh',a,s,'-',c,p],{windowsHide:true,stdio:'inherit',env:{...process.env,HANDS_SET:JSON.stringify(A[a])}});k.on('close',ok)});
const T=Q.filter(q=>!done(q));console.log('to run',T.length,'of',Q.length);Promise.all([0,1,2,3,4].map(async()=>{while(T.length&&!fs.existsSync('C:/Consonance/data/heavy-run.hold'))await go(T.shift())})).then(()=>console.log('left',T.length));
