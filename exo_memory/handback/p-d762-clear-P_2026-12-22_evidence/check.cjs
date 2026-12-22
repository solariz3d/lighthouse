// Read only. node check.cjs <outdir> [path]  -> git, list, hold and overlap checks for every folder of the shares file (or one path).
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const R='C:/Users/nname/Desktop/lighthouse',S='C:/consonance-scratch',out=process.argv[2],only=process.argv[3];
const {holdOf}=require(R+'/consonance/tools/scratch.js');
const git=(cwd,...a)=>{const r=spawnSync('git',['-C',cwd,...a],{encoding:'utf8',maxBuffer:1<<28,env:{...process.env,GIT_OPTIONAL_LOCKS:'0'}});return{ok:r.status===0,out:(r.stdout||'').trimEnd(),err:(r.stderr||'').trim()}};
const norm=p=>path.resolve(p).toLowerCase();
const shares=fs.readFileSync(R+'/exo_memory/loop/d762_shares_2026-12-22.tsv','utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l=>{const c=l.split('\t');return{share:c[0],kind:c[1],gb:+c[2],path:c[4]}});
const lists={};for(const [l,n] of [['b','listB-B'],['c','listC-C'],['e','listE-E']])for(const x of fs.readFileSync(`${S}/${l}-d762-list/exo_memory/handback/p-d762-${n}_2026-12-22_evidence/folders.tsv`,'utf8').split(/\r?\n/).slice(1).filter(Boolean)){const c=x.split('\t');(lists[norm(c[0])]??=[]).push({l,kind:c[1],keep:/KEEP/.test(x)})}
const ls=git(R,'ls-remote','origin','refs/heads/*');if(!ls.ok)throw new Error('ls-remote '+ls.err);
const live=ls.out.split('\n').map(l=>l.split('\t')[0]).filter(h=>git(R,'cat-file','-e',h+'^{commit}').ok);
const nLive=ls.out.split('\n').length;
const pushed=h=>{const r=spawnSync('git',['-C',R,'rev-list','--count','--stdin'],{input:[h,...live.map(x=>'^'+x)].join('\n')+'\n',encoding:'utf8'});if(r.status)throw new Error(r.stderr);return +r.stdout};
const wts={};for(const b of git(R,'worktree','list','--porcelain').out.split(/\n\n/)){const w=/^worktree (.+)$/m.exec(b);if(w)wts[norm(w[1])]={path:w[1],head:(/^HEAD (.+)$/m.exec(b)||[])[1],branch:(/^branch (.+)$/m.exec(b)||[])[1]||'(detached)',locked:/^locked/m.test(b),prunable:/^prunable/m.test(b)}}
const listed=new Set(shares.map(s=>norm(s.path)));
const res=[];
for(const s of shares){ if(only&&norm(only)!==norm(s.path))continue;
 const bad=[],p=s.path,k=norm(p),w=wts[k],r={...s};
 const li=lists[k]||[];if(li.length!==1)bad.push('rows in lists: '+li.length);else{if(li[0].l.toUpperCase()!==s.share||li[0].kind!==s.kind)bad.push('list row differs');if(li[0].keep)bad.push('KEEP')}
 if(!fs.existsSync(p)){bad.push('not on disk');r.bad=bad;res.push(r);continue}
 const inside=Object.keys(wts).filter(x=>x!==k&&x.startsWith(k+path.sep));if(inside.length)bad.push('holds another worktree: '+inside.join(','));
 if(s.kind==='worktree'){
  if(!w)bad.push('not a worktree of this repository');else{
   Object.assign(r,{head:w.head,branch:w.branch});if(w.locked)bad.push('locked');
   const st=git(p,'status','--porcelain','--untracked-files=all','--ignored=matching');if(!st.ok)bad.push('status failed '+st.err);
   const L=st.out.split('\n').filter(Boolean);const ch=L.filter(x=>!x.startsWith('!!'));if(ch.length)bad.push('changed/untracked: '+ch.length+' '+ch[0]);
   r.ignored=L.filter(x=>x.startsWith('!!')).map(x=>x.slice(3)).join('|');
   const flags=git(p,'ls-files','-v').out.split('\n').filter(x=>/^[a-z]/.test(x)).length;if(flags)bad.push('assume-unchanged files: '+flags);
   const gd=git(p,'rev-parse','--absolute-git-dir').out;for(const m of ['MERGE_HEAD','rebase-merge','rebase-apply','CHERRY_PICK_HEAD','index.lock'])if(fs.existsSync(gd+'/'+m))bad.push('unfinished: '+m);
   const n=pushed(w.head);if(n)bad.push('commits not on GitHub: '+n);
  }}
 else {if(w)bad.push('is a worktree');r.top=fs.readdirSync(p).join('|')}
 const h=holdOf(p,{cap:2e6});if(h)bad.push('HOLD: '+h.why);
 r.bad=bad;res.push(r)}
fs.writeFileSync(out+'/check.json',JSON.stringify({at:new Date().toISOString(),nLive,known:live.length,res},null,1));
console.log('live branches',nLive,'known here',live.length,'checked',res.length,'bad',res.filter(r=>r.bad.length).length);
for(const r of res.filter(r=>r.bad.length))console.log(r.path,'::',r.bad.join('; '));
const ig={};res.forEach(r=>(r.ignored||'').split('|').filter(Boolean).forEach(x=>ig[x]=(ig[x]||0)+1));console.log('ignored',ig);
for(const r of res.filter(r=>r.top))console.log(r.path,r.top);
// control: a commit made here only must be reported missing
const c=spawnSync('git',['-C',R,'commit-tree','HEAD^{tree}','-p','HEAD','-m','d762 control'],{encoding:'utf8'}).stdout.trim();console.log('control commit missing:',pushed(c));
