// for each user row opening with <command-name>: the seat (dir), ts, the row before and the two after (kind + 80 chars)
const fs=require('fs'),path=require('path'),os=require('os');
const roots=[path.join(os.homedir(),'.claude','projects'),path.join(os.homedir(),'.claude','consonance-attic')];
const files=[];const walk=d=>{let es;try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}for(const e of es){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.jsonl'))files.push(p)}};roots.forEach(walk);
const textOf=v=>{const c=v.message&&v.message.content;if(typeof c==='string')return c;if(Array.isArray(c))return c.map(b=>b.type==='text'?b.text:b.type==='tool_use'?'tool_use:'+b.name:b.type).join(' ');if(v.attachment)return 'att:'+v.attachment.type+' '+(v.attachment.prompt||'');if(typeof v.content==='string')return v.content;return v.subtype||''};
const sh=v=>{const t=textOf(v).replace(/\s+/g,' ');return (v.type+(v.isMeta?'[meta]':'')+(v.origin?'[o:'+v.origin.kind+']':''))+' '+(v.timestamp||'')+' '+JSON.stringify(t.slice(0,90))};
for(const f of files){let rows;try{rows=fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(v=>v&&v.type!=='api-request-blob')}catch{continue}
 rows.forEach((v,i)=>{if(v.type!=='user')return;const t=textOf(v).trimStart();if(!t.startsWith('<command-'))return;
  console.log('==',path.basename(path.dirname(f)).slice(-40));for(let j=Math.max(0,i-1);j<=Math.min(rows.length-1,i+3);j++)console.log(j===i?' >':'  ',sh(rows[j]))})}
