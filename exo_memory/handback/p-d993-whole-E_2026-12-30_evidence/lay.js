// lays the order of the third drive and checks it in memory; nothing is started and nothing of his is written
const fs=require('fs'),path=require('path'),W='C:/consonance-scratch/e-d992',S='Z:/consonance/e-d993',L='C:/consonance-scratch/l416-base/lines/',id='thunderhead_raceway__no_dogbowls',N=process.argv[2],RUN='E-54-third-drive';
const LINE=S+'/third/line/';const P=fs.readFileSync(LINE+`t180_profile_${id}.csv`,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number));
const at=(r)=>{const p=P[r],a=P[r-4],b=P[r+4],d=[1,2,3].map(i=>b[i]-a[i]),n=Math.hypot(...d);return [...p.slice(1,4),...d.map(x=>x/n)].map(x=>x.toFixed(3)).join(' ')};
const o=JSON.parse(fs.readFileSync(W+'/driver/real/real_drive_order.example.json','utf8'));delete o._how;
Object.assign(o,{cars:[{folder:`${S}/cars/${N}`,count:1}],car_sha_list:`${S}/cars/${N}.sha`,track:'thunderhead_raceway',layout:'no_dogbowls',profile_csv:LINE+`t180_profile_${id}.csv`,pit_csv:L+`t180_pit_${id}.csv`});
Object.assign(o,{limit_s:130,film_s:150});   // the clock runs from loading: 13 s to the lights, 88 s of driving
Object.assign(o.run_ini,{MOVE_CAR1:at(10),END_AT:at(5200),END_ROW:'5200'});
const t=JSON.stringify(o,null,1);if(/[<>]/.test(t))throw new Error('a blank is left');
fs.mkdirSync(`${S}/third/queue/${RUN}`,{recursive:true});fs.writeFileSync(`${S}/third/queue/${RUN}/order.json`,t+'\n');console.log(t);
const e=P[5200];const near=P.map((p,i)=>[i,Math.hypot(p[1]-e[1],p[2]-e[2],p[3]-e[3])]).filter(x=>x[1]<=42).map(x=>x[0]);console.log('rows within the end place:',near[0],'to',near[near.length-1],near.length);
const T=W+'/harness/tools/',q=require(T+'queue987.js'),p=require(T+'place286.js'),g=require(T+'gate286.js'),R=require(T+'roots286.js').roots();
const n=q.norm(o),grid=q.rowOf(n);console.log('row',JSON.stringify(grid),'; car files not as listed:',q.shaCheck(n.shaList,n.folders[0]).length);
const race={car1:grid[0].model,driver:'E D987 AI',laps:'1',level:'90',box:'0',start:n.start,track:n.track,layout:n.layout,grid,sun:32};
const text=p.raceEdits(race).reduce((t,[s,kv])=>p.setIni(t,s,kv),fs.readFileSync(path.join(R.doc,'cfg/race.ini'),'utf8'));
const r=g.spawnGate({raceText:text,acRoot:R.ac,scratch:{profile:n.profile,pit:n.pit},start:n.start});console.log('gate',r.ok,r.reasons.join('; '));
const car0=/\[RACE\][^\[]*?^MODEL=(.*)$/m.exec(text)[1].trim();console.log('parked car installed:',fs.existsSync(path.join(R.ac,'content/cars',car0)),'; ours in his folder already:',fs.existsSync(path.join(R.ac,'content/cars',N)));
console.log('not ready because:',p.notReady()||'nothing','; open now:',p.running().join()||'none');
const own=path.join(S,'cars',N,'data',`t180_profile_${id}.csv`);if(!fs.readFileSync(own).equals(fs.readFileSync(n.profile)))throw new Error('the order names another line than the car carries: the placing would refuse');console.log('the order and the car carry the same line');
