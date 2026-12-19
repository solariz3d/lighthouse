// C's D742 frame rule in JS over every transcript on disk: each caveat meta row and the user rows after it; each command echo and whether it is framed.
const fs=require('fs'),path=require('path'),os=require('os');
const roots=[path.join(os.homedir(),'.claude','projects'),path.join(os.homedir(),'.claude','consonance-attic')];
const files=[];const walk=d=>{let es;try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}for(const e of es){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.jsonl'))files.push(p)}};roots.forEach(walk);
const ut=v=>{const c=v.message&&v.message.content;if(typeof c==='string')return c;if(Array.isArray(c)){const t=c.filter(b=>b.type==='text').map(b=>b.text);return t.length?t.join('\n'):null}return null};
const echo=t=>{let r=t.trim(),name=null,args='';while(r){const tag=['command-name','command-message','command-args'].find(x=>r.startsWith('<'+x+'>'));if(!tag)return null;const k=r.indexOf('</'+tag+'>',tag.length+2);if(k<0)return null;const val=r.slice(tag.length+2,k);if(tag==='command-name')name=val.trim();if(tag==='command-args')args=val.trim();r=r.slice(k+tag.length+3).trimStart()}return name?[name,args]:null};
const sh=v=>{const t=(ut(v)||'(no text)').replace(/\s+/g,' ');return v.type+(v.isMeta?'[meta]':'')+(v.isCompactSummary?'[cs]':'')+(v.origin?'[o:'+v.origin.kind+']':'')+' '+JSON.stringify(t.slice(0,70))};
let nCav=0,nEcho=0,nFramed=0;const cavNext={};
for(const f of files){let rows;try{rows=fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(v=>v&&!v.isSidechain)}catch{continue}
 const users=rows.map((v,i)=>v.type==='user'?i:-1).filter(i=>i>=0);
 const opens=(i,tag)=>{const t=ut(rows[i]);return t!=null&&t.trimStart().startsWith(tag)};
 users.forEach((i,p)=>{const v=rows[i],t=ut(v);if(t==null)return;
  if(v.isMeta&&t.trimStart().startsWith('<local-command-caveat>')){nCav++;const nx=users.slice(p+1,p+3).map(j=>sh(rows[j]).slice(0,60));const key=nx.map(s=>s.replace(/"(<[a-z-]+>).*$/,'$1').replace(/ ".*$/,' text')).join(' | ');cavNext[key]=(cavNext[key]||0)+1;if(!key.includes('<command-name>'))console.log('CAV-NO-ECHO',path.basename(f).slice(0,8),v.timestamp,nx.join(' || '))}
  if(v.isMeta||v.isCompactSummary)return;const e=echo(t);if(!e)return;nEcho++;
  const b=users[p-1],a=users[p+1];const fr=b!=null&&a!=null&&rows[b].isMeta&&opens(b,'<local-command-caveat>')&&opens(a,'<local-command-stdout>');if(fr)nFramed++;
  console.log((fr?'FRAMED ':'UNFRAMED ')+e[0]+' args='+JSON.stringify(e[1].slice(0,30)),path.basename(path.dirname(f)).slice(-28),v.timestamp,'| before:',b!=null?sh(rows[b]).slice(0,60):'-','| after:',a!=null?sh(rows[a]).slice(0,60):'-')})}
console.log('files',files.length,'caveats',nCav,'echoes',nEcho,'framed',nFramed);console.log(cavNext);
