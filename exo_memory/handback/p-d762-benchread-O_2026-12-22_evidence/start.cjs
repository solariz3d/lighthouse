// For each job: calls and minutes from the packet's delivery to the first edit of a tracked source file, by what the calls did.
// Time: a call's wall clock is the union of overlapping calls; the rest is the model reading and thinking.
const fs=require('fs'),os=require('os'),path=require('path');const A=path.join(os.homedir(),'.claude','consonance-attic');
const S='C--Consonance-instances-sibling-';
const J=[['A fixA',S+'3d57124e/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f.20261222-143140-971.jsonl','2026-12-22T19:38:45.649Z'],
['C fixC',S+'0845a868/0845a868-38f2-4cc2-b45a-431e0c088fb1.20261222-143533-369.jsonl','2026-12-22T19:38:46.854Z'],
['E fixE',S+'07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.20261222-142709-648.jsonl','2026-12-22T19:38:47.392Z']];
const EDIT=/_tests\.cjs consonance|git apply|git merge|sed -i|writeFileSync|cat >>? ?\S*consonance|git cherry-pick/;
for(const [name,f,t0] of J){const start=Date.parse(t0),ev=fs.readFileSync(path.join(A,f),'utf8').split('\n').filter(Boolean).map(JSON.parse),done={};
 for(const e of ev)if(e.type==='user'&&Array.isArray(e.message.content))for(const x of e.message.content)if(x.type==='tool_result')done[x.tool_use_id]=Date.parse(e.timestamp);
 const calls=[];for(const e of ev)if(!e.isSidechain&&e.type==='assistant'&&Date.parse(e.timestamp)>=start)for(const x of e.message.content||[])if(x.type==='tool_use')calls.push({t:Date.parse(e.timestamp),d:done[x.id],n:x.name,i:x.input,s:JSON.stringify(x.input)});
 const isEdit=c=>((/^(Edit|Write)$/.test(c.n)&&/consonance[\\/](src-tauri|tools|hooks|ui)/.test(c.i.file_path))||(c.n==='Bash'&&EDIT.test(c.s)&&/consonance/.test(c.s)));
 const k=calls.findIndex(isEdit),pre=calls.slice(0,k);
 const kind=c=>/git worktree add/.test(c.s)?'make worktree':/cargo|npm |node --test/.test(c.s)&&/--run/.test(c.s)?'start a build':/heavy-run\.js --status|df -h/.test(c.s)&&!/packet_/.test(c.s)?'check machine':c.n==='Write'||/cat > /.test(c.s)?'write a probe script':/packet_d761|handback|plan_|map_lap/.test(c.s)?'read packet and reports':'read source';
 const by={};for(const c of pre){const q=by[kind(c)]=by[kind(c)]||{calls:0,s:0};q.calls++;q.s+=(c.d-c.t)/1000;}
 let u=0,end=0;for(const c of pre){const a=Math.max(c.t,end);if(c.d>a){u+=c.d-a;end=c.d;}}
 const wall=(calls[k].t-start)/60000;
 console.log(name,'| first edit = call',k+1,'at',wall.toFixed(1),'min | tools running',(u/60000).toFixed(1),'min, model',(wall-u/60000).toFixed(1),'min |',calls[k].n,calls[k].s.slice(0,140));
 console.log('  ',Object.entries(by).map(([a,b])=>a+': '+b.calls+' calls, '+b.s.toFixed(0)+' s').join('; '));
 const all=calls.filter(c=>c.n==='Write'&&!/consonance[\\/](src-tauri|tools|hooks|ui)|\.md"/.test(c.s)||/cat > ?\S+\.(c?js|sh|ps1|py)/.test(c.s)).length;
 console.log('   whole job:',calls.length,'calls,',((calls.at(-1).t-start)/60000).toFixed(0),'min,',all,'calls writing a throwaway script; cargo runs',calls.filter(c=>/cargo(\.exe)?["\\]* (test|build|check)/.test(c.s)).length);}
