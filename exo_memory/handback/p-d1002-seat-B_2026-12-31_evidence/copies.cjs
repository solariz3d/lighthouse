// copies.cjs <built car's folder> <try folder, new> [cut]: its own go.sh, on COPIES of what a run touches of his, with a stand-in game that writes, adds and deletes as the game does.
// cut: the queue is killed while the game is open; the next start must refuse, and the restore it names must bring everything back.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawnSync,spawn}=require('child_process');
const [D,T,CUT]=process.argv.slice(2),N=path.basename(D),H='C:/consonance-scratch/b-l420/harness/tools',R=require(H+'/roots286.js').roots(),at=(...a)=>path.join(T,...a).replace(/\\/g,'/');
if(fs.existsSync(T))throw new Error('there already: '+T);
const order=JSON.parse(fs.readFileSync(path.join(D,'queue/C-1-'+N+'/order.json'))),t0=Date.now();
// of the game's own folders the big pictures stay out: files under 1 MB, as the tool keeps them
const cp=(a,b,small)=>fs.existsSync(a)&&fs.cpSync(a,b,{recursive:true,preserveTimestamps:true,filter:(s)=>!small||!fs.statSync(s).isFile()||fs.statSync(s).size<1e6&&/\.(ini|json|txt|cfg|lua|py)$/i.test(s)});
for(const d of ['cfg','setups','launcherdata'])cp(path.join(R.doc,d),at('doc',d));fs.mkdirSync(at('doc/logs'),{recursive:true});fs.writeFileSync(at('doc/logs/log.txt'),'old');
for(const d of ['cfg','system/cfg','extension/config-ext','extension/internal/python'])cp(path.join(R.ac,d),at('ac',d),true);
cp(path.join(R.ac,'content/tracks',order.track),at('ac/content/tracks',order.track));
const m=/\[RACE\][^\[]*?^MODEL=(.*)$/m.exec(fs.readFileSync(path.join(R.doc,'cfg/race.ini'),'utf8'))[1].trim();fs.mkdirSync(at('ac/content/cars',m),{recursive:true});cp(path.join(R.ac,'content/cars',m,'data.acd'),at('ac/content/cars',m,'data.acd'));
fs.mkdirSync(at('ac/cache/x'),{recursive:true});fs.writeFileSync(at('ac/cache/x/a.bin'),'cache of his');fs.mkdirSync(at('ac/apps/lua/his_app'),{recursive:true});fs.writeFileSync(at('ac/apps/lua/his_app/settings.ini'),'[A]\nB=1\n');
fs.copyFileSync(process.execPath,at('ac/acs.exe'));fs.writeFileSync(at('hold.js'),"console.log('EXCLUSIVE HOLD: none')");
fs.writeFileSync(at('game.cjs'),`if(/acs\\.exe$/i.test(process.execPath)){const fs=require('fs'),D=${JSON.stringify(at('doc'))},A=${JSON.stringify(at('ac'))},p=require('path');
const race=fs.readFileSync(p.join(D,'cfg/race.ini'),'utf8'),run=p.join(A,'apps/lua/e_l286_harness/run.ini');fs.writeFileSync(p.join(D,'logs/log.txt'),'car placed: '+fs.existsSync(p.join(A,'content/cars/${N}/data/brain.txt'))+' app: '+fs.existsSync(run)+' race: '+/MODEL=${N}/.test(race)+' moved at the green: '+/MOVE_CAR/.test(fs.readFileSync(run,'utf8'))+' master: '+/MASTER=0.01/.test(fs.readFileSync(p.join(D,'cfg/audio.ini'),'utf8')));
fs.writeFileSync(p.join(D,'logs/custom_shaders_patch.log'),'new');fs.writeFileSync(p.join(D,'cfg/race.ini'),race+'\\nX=1');fs.rmSync(p.join(D,'cfg/video.ini'));fs.mkdirSync(p.join(D,'replay/temp'),{recursive:true});fs.writeFileSync(p.join(D,'replay/temp/r'),'r');
fs.writeFileSync(p.join(A,'cache/x/a.bin'),'run');fs.writeFileSync(p.join(A,'cache/new.bin'),'run');fs.writeFileSync(p.join(A,'apps/lua/his_app/settings.ini'),'run');fs.writeFileSync(p.join(A,'content/cars/${N}/added.vao'),'x');fs.writeFileSync(${JSON.stringify(at('open'))},String(process.pid));${CUT?'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,60000);':''}process.exit(0)}`);
for(const d of ['runs','work','store'])fs.mkdirSync(at(d));
const list=()=>{const o={};for(const d of ['doc','ac'])for(const f of fs.readdirSync(at(d),{recursive:true})){const s=fs.statSync(at(d,String(f)));o[d+'/'+f]=s.isFile()?crypto.createHash('sha256').update(fs.readFileSync(at(d,String(f)))).digest('hex')+s.mtimeMs.toFixed(0):'dir'}return o};
const env={...process.env,WORK:at('work'),RUNS:at('runs'),STORE:at('store'),HEAVY:at('hold.js'),NODE_OPTIONS:'--require '+at('game.cjs'),E286_AC:at('ac'),E286_DOC:at('doc'),E286_TASKLIST_FAKE:'steam.exe'};
const sh='C:/Program Files/Git/bin/bash.exe',go=[path.join(D,'go.sh').replace(/\\/g,'/')],run=(e)=>{const r=spawnSync(sh,go,{encoding:'utf8',timeout:120000,windowsHide:true,env:e||env});return r.stdout+r.stderr};
const a=list();console.log(`copies made in ${((Date.now()-t0)/1000).toFixed(0)} s`);
const differ=(what)=>{const b=list(),k=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(x=>a[x]!==b[x]);console.log(`${what}: ${Object.keys(a).length} files and folders, counted here by sum and time; different: ${k.length} ${k.slice(0,6).join(', ')}`);return k.length};
(async()=>{let bad=0;const RD=at('runs/C-1-'+N);
if(!CUT)console.log(run());
else{const p=spawn(sh,go,{env,windowsHide:true,stdio:'ignore'});for(let i=0;i<900&&!fs.existsSync(at('open'));i++)await new Promise(r=>setTimeout(r,100));if(!fs.existsSync(at('open')))throw new Error('the stand-in game never opened');
 // the machine goes down: every program of this run at once, by the run's own chain
 spawnSync('taskkill',['/PID',String(p.pid),'/T','/F'],{windowsHide:true});for(const f of [fs.readFileSync(at('open'),'utf8')])spawnSync('taskkill',['/PID',f,'/F'],{windowsHide:true});await new Promise(r=>setTimeout(r,1500));
 if(!differ('cut off in the middle'))bad++;
 const said=run({...env,RUNS:at('runs2')});console.log('the next start says: '+said.trim());if(!/STOPPED: the last run was cut off/.test(said))bad++;
 const c=spawnSync(process.execPath,[H+'/place286.js','restore',RD+'/work','--ac',at('ac')],{encoding:'utf8',env:{...env,NODE_OPTIONS:''},windowsHide:true});console.log('the restore: '+(c.stdout+c.stderr).split('\n').filter(l=>/SAME|REFUSED|Error/.test(l)).join(' | '));}
console.log('in the game: '+(fs.existsSync(RD+'/log.txt')?fs.readFileSync(RD+'/log.txt','utf8'):CUT?'cut off':'NO LOG: it never opened'));if(!CUT&&!fs.existsSync(RD+'/log.txt'))bad++;
if(!CUT)console.log(fs.readFileSync(RD+'/run.out','utf8').split('\n').filter(l=>/SAME|gate:|REFUSED/.test(l)).map(l=>l.slice(0,260)).join('\n'));
if(differ('after'))bad++;console.log(`${bad?'RED':'GREEN'}, ${((Date.now()-t0)/1000).toFixed(0)} s`);process.exit(bad?1:0)})();
