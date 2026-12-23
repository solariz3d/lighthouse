// D762 clear. node remove.cjs --undo                      writes undo.tsv from check.json (no delete)
//             node remove.cjs --go <n|all> <worktree|build folder>   removes the next n listed folders, one at a time; stops at the first surprise.
// Every folder is checked again just before it goes: hold, links at any depth, clean, same commit. Never --force, never a wildcard.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const HOME='C:/Users/nname/Desktop/lighthouse',R=process.env.D762_REPO||HOME,S=process.env.D762_ROOT||'C:/consonance-scratch',EV=process.env.D762_ROOT||__dirname,LOG=EV+'/removed.tsv';
const {holdOf}=require(HOME+'/consonance/tools/scratch.js');
const {res}=JSON.parse(fs.readFileSync(S+'/p-d762-ev/check.json','utf8'));
const git=(cwd,...a)=>{const r=spawnSync('git',['-C',cwd,...a],{encoding:'utf8',maxBuffer:1<<28});return{ok:r.status===0,out:(r.stdout||'').trimEnd(),err:(r.stderr||'').trim()}};
if(process.argv[2]==='--undo'){fs.writeFileSync(EV+'/undo.tsv','kind\tpath\tcommit\tbranch\n'+res.map(r=>[r.kind,r.path,r.head||'-',r.branch||'-'].join('\t')).join('\n')+'\n');console.log(res.length,'rows');process.exit()}
if(process.argv[2]!=='--go'||!['worktree','build folder'].includes(process.argv[4]))throw new Error('usage');
const stop=(p,w)=>{fs.appendFileSync(LOG,[new Date().toISOString(),'STOPPED',p,w].join('\t')+'\n');console.log('STOPPED',p,w);process.exit(1)};
const undo=new Map(fs.readFileSync(EV+'/undo.tsv','utf8').split('\n').slice(1).filter(Boolean).map(l=>{const c=l.split('\t');return[c[1],c]}));
const listed=new Set(fs.readFileSync(EV+'/paths.txt','utf8').split(/\r?\n/).filter(Boolean));
function links(root){const st=[root],l=[];if(fs.lstatSync(root).isSymbolicLink())return[root];while(st.length){const d=st.pop();for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=d+'/'+e.name;if(e.isSymbolicLink())l.push(p);else if(e.isDirectory())st.push(p)}}return l}
const done=new Set(fs.existsSync(LOG)?fs.readFileSync(LOG,'utf8').split('\n').filter(l=>/\tremoved\t/.test(l)).map(l=>l.split('\t')[2]):[]);
let todo=res.filter(r=>r.kind===process.argv[4]&&!done.has(r.path));if(process.argv[3]!=='all')todo=todo.slice(0,+process.argv[3]);
for(const r of todo){const p=r.path;
 if(!listed.has(p)||!undo.has(p)||r.bad.length)stop(p,'not cleared');if(!p.startsWith(S+'/')||path.posix.normalize(p)!==p)stop(p,'odd path');
 if(!fs.existsSync(p))stop(p,'already gone');
 const h=holdOf(p,{cap:2e6});if(h)stop(p,'hold: '+h.why);const l=links(p);if(l.length)stop(p,'link: '+l[0]);
 const up=path.dirname(p),sib=fs.readdirSync(up).filter(x=>x!==path.basename(p)&&listed.has(up.replace(/\\/g,'/')+'/'+x)===false);
 if(r.kind==='worktree'){
  if(git(p,'rev-parse','HEAD').out!==r.head)stop(p,'commit moved');
  const st=git(p,'status','--porcelain','--untracked-files=all');if(!st.ok||st.out)stop(p,'not clean '+st.err+st.out.slice(0,200));
  const x=git(R,'worktree','remove',p);if(!x.ok)stop(p,'git refused: '+x.err);
  if(r.branch!=='(detached)'&&git(R,'rev-parse',r.branch).out!==r.head)stop(p,'branch not where it was');
 }else{
  const top=fs.readdirSync(p),odd=top.filter(x=>!['.rustc_info.json','CACHEDIR.TAG','debug','release','tmp'].includes(x));if(odd.length)stop(p,'not only cargo: '+odd);
  if(!top.includes('CACHEDIR.TAG')&&p!==S+'/b-d727/target')stop(p,'no cargo marker');
  const g=p+'.d762-going';try{fs.renameSync(p,g)}catch(e){stop(p,'in use: '+e.code)} // Windows refuses this while any file inside is open
  try{fs.rmSync(g,{recursive:true,maxRetries:3})}catch(e){stop(p,'left at '+g+': '+e.message)}
  if(fs.existsSync(g))stop(p,'left at '+g);
 }
 if(fs.existsSync(p))stop(p,'still on disk');
 const now=new Set(fs.readdirSync(up));const lost=sib.filter(x=>!now.has(x));
 fs.appendFileSync(LOG,[new Date().toISOString(),'removed',p,r.head||'-'].join('\t')+'\n');
 if(lost.length)console.log('note: beside',p,'also gone since:',lost.join(','));
}
console.log('done',todo.length);
