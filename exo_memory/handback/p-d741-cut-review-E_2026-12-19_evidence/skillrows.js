// rows after each assistant tool_use named Skill (the model invoking a skill): what the transcript writes
const fs=require('fs'),path=require('path'),os=require('os');
const roots=[path.join(os.homedir(),'.claude','projects'),path.join(os.homedir(),'.claude','consonance-attic')];
const files=[];const walk=d=>{let es;try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}for(const e of es){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.jsonl'))files.push(p)}};roots.forEach(walk);
const textOf=v=>{const c=v.message&&v.message.content;if(typeof c==='string')return c;if(Array.isArray(c))return c.map(b=>b.type==='text'?b.text:b.type==='tool_use'?'tool_use:'+b.name:b.type==='tool_result'?'tool_result:'+JSON.stringify(b.content).slice(0,60):b.type).join(' ');if(v.attachment)return 'att:'+v.attachment.type;return v.subtype||''};
let n=0;
for(const f of files){let rows;try{rows=fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(v=>v&&v.type!=='api-request-blob')}catch{continue}
 rows.forEach((v,i)=>{if(v.type!=='assistant')return;const c=v.message&&v.message.content;if(!Array.isArray(c)||!c.some(b=>b.type==='tool_use'&&(b.name==='Skill'||b.name==='SlashCommand')))return;n++;if(n>4)return;
  console.log('==',path.basename(path.dirname(f)).slice(-40));for(let j=i;j<=Math.min(rows.length-1,i+4);j++){const r=rows[j];console.log('  ',r.type+(r.isMeta?'[meta]':'')+(r.isSidechain?'[side]':'')+(r.origin?'[o:'+r.origin.kind+']':''),JSON.stringify(textOf(r).replace(/\s+/g,' ').slice(0,110)))}})}
console.log('skill tool_uses',n)
