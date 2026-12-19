// every row whose text has a <command-name> or <command-message> tag: file, type, flags, origin, first 160 chars, previous row's kind
const fs=require('fs'),path=require('path'),os=require('os');
const roots=[path.join(os.homedir(),'.claude','projects'),path.join(os.homedir(),'.claude','consonance-attic')];
const files=[];const walk=d=>{let es;try{es=fs.readdirSync(d,{withFileTypes:true})}catch{return}for(const e of es){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.jsonl'))files.push(p)}};roots.forEach(walk);
const textOf=v=>{const c=v.message&&v.message.content;if(typeof c==='string')return c;if(Array.isArray(c))return c.filter(b=>b.type==='text').map(b=>b.text).join('\n');if(v.attachment&&v.attachment.prompt)return String(v.attachment.prompt);if(v.content&&typeof v.content==='string')return v.content;return ''};
let n=0;const shapes={};
for(const f of files){let lines;try{lines=fs.readFileSync(f,'utf8').split('\n')}catch{continue}let prev='';for(const l of lines){if(!l)continue;let v;try{v=JSON.parse(l)}catch{continue}
 const t=textOf(v);const kind=v.type+(v.attachment?':'+v.attachment.type:'')+(v.operation?':'+v.operation:'');
 if(/<command-(name|message)>/.test(t)){n++;const k=[kind,v.isMeta?'meta':'',v.isSidechain?'side':'',t.trimStart().slice(0,15),(t.match(/<command-name>([^<]*)/)||[])[1],'prev='+prev].join('|');shapes[k]=(shapes[k]||0)+1; if(process.argv[2]) console.log(f.slice(-60), v.timestamp, JSON.stringify(t.slice(0,200)))}
 let pk=kind;if(v.type==='assistant'){const c=v.message&&v.message.content;if(Array.isArray(c))pk='assistant:'+c.map(b=>b.type==='tool_use'?'tool_use:'+b.name:b.type).join(',')}prev=pk.slice(0,60)}}
console.log('files',files.length,'rows',n);for(const[k,c]of Object.entries(shapes).sort((a,b)=>b[1]-a[1]))console.log(c,k)
