// replays each registered pass event by event: staged passState vs a port of the app's pass_left. Reads real data only; writes fixtures under critic2/fx.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const D='C:/Consonance/data/',R='C:/Consonance/lighthouse',FX='C:/consonance-scratch/e-l398-work/replay/fx';
const G=require('C:/consonance-scratch/e-l398-refusals/consonance/hooks/tier-gate.js');
process.env.CONSONANCE_DATA=FX+'/data';process.env.FERRY_REPO=FX+'/room';
fs.mkdirSync(FX+'/data',{recursive:true});
const rd=f=>fs.readFileSync(D+f,'utf8').split('\n').map(l=>{try{return JSON.parse(l)}catch(_){return null}}).filter(Boolean);
const reg=rd('graph-registry.jsonl'),led=rd('lap.jsonl').filter(r=>r.chain==='graph-edge');
const t=a=>new Date(a>1e12?a:a*1000).toISOString().slice(5,19);
function left(g,rows,lap,dig){const mine=new Set([dig]);for(let n=-1;n!==mine.size;){n=mine.size;for(const r of rows)if(r.lap===lap&&r.from==='harmonia'&&r.extends&&mine.has(r.digest))mine.add(r.extends)}
 const m=rows.filter(r=>r.lap===lap&&mine.has(r.digest)&&r.from!=='harmonia');const red=new Set(m.filter(r=>r.ok===false).map(r=>r.from)),green=new Set(m.filter(r=>r.ok===true).map(r=>r.from));
 const below=new Set();const todo=[...red];while(todo.length){const id=todo.pop();for(const e of g.edges||[])if(e.from===id&&!below.has(e.to)){below.add(e.to);todo.push(e.to)}}
 return g.nodes.map(n=>n.id).filter(n=>!red.has(n)&&!below.has(n)&&!green.has(n))}
for(const lap of [...new Set(reg.map(r=>r.lap))]){let last='';
 const ev=[...reg.filter(r=>r.lap===lap),...led.filter(r=>r.lap===lap)].sort((a,b)=>a.at-b.at);
 for(const e of ev){const rs=reg.filter(r=>r.lap===lap&&r.at<=e.at),es=led.filter(r=>r.lap===lap&&r.at<=e.at),cur=rs[rs.length-1];if(!cur)continue;
  let txt;try{txt=execFileSync('git',['cat-file','blob',cur.digest],{cwd:R,encoding:'utf8',stdio:['ignore','pipe','ignore']})}catch(_){console.log(lap,'blob missing',cur.digest.slice(0,8));break}
  const p=path.join(FX,'room',cur.path);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,txt);
  fs.writeFileSync(FX+'/data/graph-registry.jsonl',rs.map(x=>JSON.stringify(x)).join('\n')+'\n');fs.writeFileSync(FX+'/data/lap.jsonl',es.map(x=>JSON.stringify(x)).join('\n')+'\n');
  const s=G.passState(lap),l=left(JSON.parse(txt),es,lap,cur.digest);
  const gate=!s?'null':s.in.length&&s.out.length?'REFUSE':s.out.length?'open':'all-in',app=!l.length?'PASS-OVER':l.length===JSON.parse(txt).nodes.length?'open':'partly';
  const line=gate+' / app '+app+' | out '+(s?s.out:'')+' | app left '+l;
  if(line!==last)console.log(lap,t(e.at),line,(gate==='REFUSE'&&app==='PASS-OVER')||(gate==='all-in'&&app!=='PASS-OVER')?'  <<<<':'');last=line}}
