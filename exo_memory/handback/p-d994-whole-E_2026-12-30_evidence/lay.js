// lays the two drives of D994 from one built car and checks them in memory; nothing is started and nothing of his is written
//   node lay.cjs <car name> <folder of the two drives>
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),W='C:/consonance-scratch/e-d994',S='Z:/consonance/e-d994',[N,OUT]=process.argv.slice(2),D=`${S}/${OUT}`;
if(!N||!OUT)throw new Error('usage');if(fs.existsSync(D))throw new Error('there already: '+D);
const T=W+'/harness/tools/',q=require(T+'queue987.js'),p=require(T+'place286.js'),g=require(T+'gate286.js'),R=require(T+'roots286.js').roots(),id='thunderhead_raceway__no_dogbowls';
for(const [k,run,more,mins] of [['whole','E-56-whole-lap',[],15],['rest','E-57-after-the-jump',['--from','after-jump'],15]]){
  const F=`${D}/${k}`;for(const d of ['queue','runs','work'])fs.mkdirSync(`${F}/${d}`,{recursive:true});
  console.log(`== ${k}\n`+execFileSync(process.execPath,[W+'/driver/real/real_order.js',`${S}/cars/${N}`,'--track','thunderhead_raceway','--layout','no_dogbowls','--pit',`C:/consonance-scratch/l416-base/lines/t180_pit_${id}.csv`,'--out',`${F}/queue/${run}`,...more],{encoding:'utf8'}).trim());
  const text=fs.readFileSync(`${F}/queue/${run}/order.json`,'utf8');if(/[<>]/.test(text))throw new Error('a blank is left');
  const n=q.norm(JSON.parse(text)),grid=q.rowOf(n),bad=q.shaCheck(n.shaList,n.folders[0]).length;
  const race={car1:grid[0].model,driver:'E D987 AI',laps:String(n.laps||3),level:'90',box:'0',start:n.start,track:n.track,layout:n.layout,grid,sun:32};
  const ini=p.raceEdits(race).reduce((t,[s,kv])=>p.setIni(t,s,kv),fs.readFileSync(path.join(R.doc,'cfg/race.ini'),'utf8'));
  const r=g.spawnGate({raceText:ini,acRoot:R.ac,scratch:{profile:n.profile,pit:n.pit},start:n.start}),car0=/\[RACE\][^\[]*?^MODEL=(.*)$/m.exec(ini)[1].trim();
  const own=fs.readFileSync(`${S}/cars/${N}/data/t180_profile_${id}.csv`).equals(fs.readFileSync(n.profile));
  console.log('car files not as listed:',bad,'| gate',r.ok,r.reasons.join('; '),'| parked car installed:',fs.existsSync(path.join(R.ac,'content/cars',car0)),'| ours in his folder already:',fs.existsSync(path.join(R.ac,'content/cars',N)),'| same line:',own,'| not ready because:',p.notReady()||'nothing');
  if(bad||!r.ok||!own)throw new Error('not fit to be started');
  const w=F.replace('Z:','/z');
  fs.writeFileSync(`${F}/go.sh`,`#!/bin/bash
# D994, ${k}: only on the chair's GO: one launch, then it ends by itself.   bash ${F}/go.sh
# To stop it at any moment before the game opens, lay an empty file:        ${F}/work/STOP
cd /c/consonance-scratch/e-d994 || exit 1
[ -e "${w}/work/STOP" ] && { echo "NOT STARTED: ${F}/work/STOP is there"; exit 1; }
[ -e "${w}/work/queue.log" ] && { echo "NOT STARTED: this drive has been started before"; exit 1; }
node harness/tools/queue987.js ${F}/queue ${F}/runs ${F}/work --store Z:/consonance/e-d992/store --until "$(date -u -d '+${mins} minutes' +%Y-%m-%dT%H:%M:%SZ)" --heavy C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --once || exit 1
node driver/real/real_drive.js ${F}/runs/${run} --tree C:/Users/nname/Downloads/t180-fresh | tee ${F}/read.txt
`);}
