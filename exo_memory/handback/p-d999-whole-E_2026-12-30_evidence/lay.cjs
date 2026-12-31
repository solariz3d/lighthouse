// lays the drives of D999 and checks them in memory; nothing is started, nothing of his is written:  node lay.cjs
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),W='C:/consonance-scratch/e-d994',S='Z:/consonance/e-d999/whole';
const T=W+'/harness/tools/',q=require(T+'queue987.js'),p=require(T+'place286.js'),g=require(T+'gate286.js'),R=require(T+'roots286.js').roots();
for(const [k,s,run,laps] of [['1-thunderhead','t82','E-75-thunderhead-082-hands'],['2-thunderhead-084','t84','E-76-thunderhead-084'],['3-three-laps','t82x3','E-77-thunderhead-three-laps',3],['4-centrifuge-clear','c80','E-78-centrifuge-08-clear']]){
  const F=`${S}/drives/${k}`,car=`${S}/${s}/cars/e_d999_${s}`,N=path.basename(car);if(fs.existsSync(F))throw new Error('there already: '+F);
  for(const d of ['queue','runs','work'])fs.mkdirSync(`${F}/${d}`,{recursive:true});
  const said=execFileSync(process.execPath,[W+'/driver/real/real_order.js',car,'--out',`${F}/queue/${run}`,...(laps?['--laps',String(laps)]:[])],{encoding:'utf8'}).trim();console.log(`== ${k}\n${said}`);
  const mins=+/(\d+) at the very most/.exec(said)[1],n=q.norm(JSON.parse(fs.readFileSync(`${F}/queue/${run}/order.json`,'utf8'))),grid=q.rowOf(n),bad=q.shaCheck(n.shaList,n.folders[0]).length;
  const race={car1:grid[0].model,driver:'E D987 AI',laps:String(n.laps||3),level:'90',box:'0',start:n.start,track:n.track,layout:n.layout,grid,sun:32};
  const ini=p.raceEdits(race).reduce((t,[a,kv])=>p.setIni(t,a,kv),fs.readFileSync(path.join(R.doc,'cfg/race.ini'),'utf8'));
  const r=g.spawnGate({raceText:ini,acRoot:R.ac,scratch:{profile:n.profile,pit:n.pit},start:n.start}),car0=/\[RACE\][^\[]*?^MODEL=(.*)$/m.exec(ini)[1].trim();
  console.log('car files not as listed:',bad,'| gate',r.ok,r.reasons.join('; '),'| parked car installed:',fs.existsSync(path.join(R.ac,'content/cars',car0)),'| ours in his folder already:',fs.existsSync(path.join(R.ac,'content/cars',N)),'| not ready because:',p.notReady()||'nothing');
  if(bad||!r.ok||!mins)throw new Error('not fit to be started');
  const w=F.replace('Z:','/z');
  fs.writeFileSync(`${F}/go.sh`,`#!/bin/bash
# D999, ${k}: only on the chair's GO: one launch, then it ends by itself.   bash ${F}/go.sh
# To stop it at any moment before the game opens, lay an empty file:        ${F}/work/STOP
cd /c/consonance-scratch/e-d994 || exit 1
[ -e "${w}/work/STOP" ] && { echo "NOT STARTED: ${F}/work/STOP is there"; exit 1; }
[ -e "${w}/work/queue.log" ] && { echo "NOT STARTED: this drive has been started before"; exit 1; }
node harness/tools/queue987.js ${F}/queue ${F}/runs ${F}/work --store Z:/consonance/e-d992/store --until "$(date -u -d '+${mins} minutes' +%Y-%m-%dT%H:%M:%SZ)" --heavy C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --once || exit 1
node driver/real/real_drive.js ${F}/runs/${run} --tree C:/Users/nname/Downloads/t180-fresh | tee ${F}/read.txt
`);}
