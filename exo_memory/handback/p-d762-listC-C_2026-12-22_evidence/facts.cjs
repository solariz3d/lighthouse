const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const S=process.argv[2];
const g=(d,...a)=>{const r=spawnSync('git',['-C',d,...a],{encoding:'utf8',windowsHide:true,maxBuffer:1e8});return r.status===0?r.stdout.trimEnd():'ERR '+r.stderr.trim().slice(0,150)};
const out=[];
for(const d of fs.readFileSync(S+'/mine.txt','utf8').split('\n').filter(Boolean)){
 const o={d};
 if(!fs.existsSync(d)){o.missing=1;out.push(o);continue}
 o.top=g(d,'rev-parse','--show-toplevel');
 o.head=g(d,'log','-1','--format=%h %ad %an | %s','--date=format:%m-%d %H:%M');
 o.branch=g(d,'branch','--show-current');
 o.ref=g(d,'reflog','--format=%h %gs').split('\n').reverse().slice(0,14);
 o.status=g(d,'status','--porcelain').split('\n').slice(0,20);
 o.ignored=g(d,'status','--porcelain','--ignored').split('\n').filter(x=>x.startsWith('!!')).slice(0,30);
 o.sparse=g(d,'config','--worktree','--get','core.sparseCheckout');
 o.sparseList=g(d,'sparse-checkout','list').slice(0,400);
 o.files=fs.readdirSync(d,{withFileTypes:true}).map(e=>e.name+(e.isDirectory()?'/':'')+(e.isSymbolicLink()?'@':''));
 o.nm=['node_modules','consonance/node_modules','consonance/tools/node_modules','consonance/ui/node_modules'].filter(p=>fs.existsSync(path.join(d,p))).map(p=>{const s=fs.lstatSync(path.join(d,p));return p+(s.isSymbolicLink()?' -> '+fs.readlinkSync(path.join(d,p)):' (real)')});
 o.target=fs.existsSync(path.join(d,'consonance/src-tauri/target'));
 out.push(o);
}
fs.writeFileSync(S+'/facts.json',JSON.stringify(out,null,1));
for(const o of out)console.log(JSON.stringify({d:o.d.replace('C:/consonance-scratch/',''),miss:o.missing,head:o.head,br:o.branch,ref0:o.ref&&o.ref[0],nref:o.ref&&o.ref.length,st:o.status,ign:o.ignored,nm:o.nm,t:o.target,sp:o.sparse,n:o.files&&o.files.length}));
