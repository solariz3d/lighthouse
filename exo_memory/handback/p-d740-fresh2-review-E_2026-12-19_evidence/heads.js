// usage: node heads.js <jsonl>  -> every prompt-like row: ts, type, shape, first line (120 chars)
const fs=require('fs');const f=process.argv[2];
for(const l of fs.readFileSync(f,'utf8').split('\n')){let v;try{v=JSON.parse(l)}catch{continue}
 if(v.isSidechain||v.isMeta||v.isCompactSummary)continue;let t=null,shape=v.type;
 if(v.type==='user'){const c=v.message&&v.message.content;if(typeof c==='string'){t=c;shape='user/str'}else if(Array.isArray(c)){const x=c.filter(b=>b.type==='text').map(b=>b.text);if(!x.length)continue;t=x.join('\n');shape='user/arr'}}
 else if(v.type==='attachment'&&v.attachment&&v.attachment.type==='queued_command'){t=v.attachment.prompt;shape='att/queued'}
 else if(v.type==='queue-operation'){t=String(v.content||'');shape='qop/'+v.operation}
 if(t===null)continue; if(typeof t!=='string')t=JSON.stringify(t);
 let s=t.replace(/^\s+/,"");if(s.startsWith("<pasted_content")){s=s.slice(s.indexOf(">")+1).replace(/^\s+/,"");shape+="/wrap"}console.log(v.timestamp,shape,JSON.stringify(s.split("\n")[0].slice(0,110)));}
