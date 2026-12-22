// Mechanical facts about each folder in share B. Read only. usage: node facts.cjs <shares.tsv> <repo exo_memory> <out.json>
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const [,,shares,exo,out]=process.argv;
const rows=fs.readFileSync(shares,'utf8').split(/\r?\n/).map(l=>l.split('\t')).filter(r=>r[0]==='B').map(r=>({kind:r[1],gb:r[2],last:r[3],path:r[4]}));
if(rows.length!==52) throw new Error('rows '+rows.length);
const git=(d,...a)=>{try{return execFileSync('git',['-C',d,'--no-optional-locks',...a],{encoding:'utf8',maxBuffer:1e8,stdio:['ignore','pipe','pipe']}).trim()}catch(e){return 'ERR '+String(e.stderr||e.message).trim().slice(0,150)}};
const ls=d=>{try{return fs.readdirSync(d,{withFileTypes:true}).map(e=>e.name+(e.isSymbolicLink()?'@':e.isDirectory()?'/':''))}catch(e){return ['ERR '+e.code]}};
const recs=[];(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(md|json|jsonl|txt|tsv|js|cjs|ps1|sh)$/.test(e.name)&&fs.statSync(p).size<3e6)recs.push(p)}})(exo);
const text=recs.map(p=>[path.relative(exo,p).replace(/\\/g,'/'),fs.readFileSync(p,'utf8').replace(/\\+/g,'/').toLowerCase()]);
for(const r of rows){
  r.exists=fs.existsSync(r.path);
  const esc=r.path.toLowerCase().replace('c:','').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const re=new RegExp(esc+'(?![a-z0-9_-])');
  r.named=text.filter(([p,t])=>re.test(t)&&!/d762|p-d761-lists/.test(p)).map(x=>x[0]);
  r.top=ls(r.path).slice(0,40);
  r.parent=/scratch\/[^/]+$/.test(r.path)?null:ls(path.dirname(r.path)).slice(0,60);
  if(!r.exists)continue;
  if(r.kind==='worktree'){
    r.head=git(r.path,'log','-1','--format=%h %cI %an %s');r.branch=git(r.path,'branch','--show-current')||'(detached)';
    r.remote=git(r.path,'rev-parse','--show-toplevel','--git-common-dir');
    r.status=git(r.path,'status','--porcelain','--ignored').split('\n').slice(0,30);
    r.nm=[];for(const q of ['node_modules','consonance/node_modules','consonance/src-tauri/target','dev/node_modules']){try{const s=fs.lstatSync(path.join(r.path,q));r.nm.push(q+(s.isSymbolicLink()?' -> '+fs.readlinkSync(path.join(r.path,q)):' (real)'))}catch{}}
    r.reflog=git(r.path,'reflog','--format=%h %gs','-n','12').split('\n');
  }else{
    r.profiles=ls(r.path).filter(x=>x.endsWith('/'));r.prof={};
    for(const p of ['debug','release',...r.profiles.map(x=>x.slice(0,-1))]){const d=path.join(r.path,p);if(!fs.existsSync(path.join(d,'deps')))continue;
      const deps=ls(path.join(d,'deps'));r.prof[p]={deps:deps.length,inc:fs.existsSync(path.join(d,'incremental'))?ls(path.join(d,'incremental')).length:0,exes:ls(d).filter(x=>/\.exe$/.test(x)),testexes:deps.filter(x=>/^consonance.*\.exe$/.test(x)).length};
      const df=ls(d).find(x=>/\.d$/.test(x));if(df){const t=fs.readFileSync(path.join(d,df),'utf8').replace(/\\/g,'/').replace(/\/\//g,'/');r.prof[p].src=(t.match(/[A-Z]:\/[^\s]*?src-tauri/g)||[]).filter((x,i,a)=>a.indexOf(x)===i).slice(0,5)}
      const dd=deps.filter(x=>/^consonance.*\.d$/.test(x)).slice(0,40);const s=new Set();for(const f of dd){const t=fs.readFileSync(path.join(d,'deps',f),'utf8').replace(/\\/g,'/').replace(/\/\/+/g,'/');for(const m of t.match(/[A-Z]:\/[^\s:]*?(?=\/consonance\/src-tauri)/g)||[])s.add(m)}r.prof[p].srcs=[...s].slice(0,8)}
  }
}
fs.writeFileSync(out,JSON.stringify(rows,null,1));
for(const r of rows){console.log('\n## '+r.kind+' '+r.path+' '+r.last+(r.exists?'':' MISSING'));
 if(r.kind==='worktree')console.log(' ',r.branch,'|',r.head,'\n  st:',r.status.join(' ; ').slice(0,500),'\n  nm:',r.nm.join(' ; '));else console.log(' ',JSON.stringify(r.prof).slice(0,700));
 if(r.parent)console.log('  sib:',r.parent.join(' ').slice(0,500));console.log('  named:',r.named.length,r.named.slice(0,8).join(' '))}
