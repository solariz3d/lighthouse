// Lists builder packet deliveries in transcripts written since a date, or prints one job's tool calls.
//   node jobs.cjs list <sinceISO>            node jobs.cjs show <file> <startISO> [max]
const fs=require('fs'),path=require('path'),os=require('os');
const C=path.join(os.homedir(),'.claude');
const text=c=>typeof c==='string'?c:Array.isArray(c)?c.map(b=>b.type==='text'?b.text:'').join('\n'):'';
const read=f=>fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(Boolean);
const [mode,a,b,m]=process.argv.slice(2);
if(mode==='list'){
  const since=Date.parse(a),files=[];
  const walk=(d,n)=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){if(n>0&&e.name!=='subagents')walk(p,n-1);}else if(/\.jsonl$/.test(e.name)&&fs.statSync(p).mtimeMs>since)files.push(p);}};
  walk(path.join(C,'consonance-attic'),2);
  for(const d of fs.readdirSync(path.join(C,'projects')))if(/sibling/.test(d))walk(path.join(C,'projects',d),0);
  const seen=new Set();
  for(const f of files){const ev=read(f);let cur=null;const out=[];
    for(const e of ev){if(e.isSidechain)continue;
      if(e.type==='user'&&Date.parse(e.timestamp)>since){const t=text(e.message&&e.message.content);const k=t.match(/^\W*(?:<pasted_content[^>]*>\s*)?\[(?:graph|chair)[^\]]*\][\s\S]{0,200}?packet[\s\S]{0,160}?(packet_[\w.-]+\.md)/i);
        if(k){cur={ts:e.timestamp,p:k[1],n:0};out.push(cur);}}
      if(cur&&e.type==='assistant')for(const x of e.message.content||[])if(x.type==='tool_use')cur.n++;}
    for(const o of out){if(seen.has(o.ts+o.p))continue;seen.add(o.ts+o.p);console.log(o.ts,o.p,o.n+' calls',f.replace(C,''));}}
}else{
  const start=Date.parse(b),ev=read(a),res={};let n=0,go=false;
  for(const e of ev)if(e.type==='user'&&Array.isArray(e.message.content))for(const x of e.message.content)if(x.type==='tool_result')res[x.tool_use_id]=Date.parse(e.timestamp);
  for(const e of ev){if(e.isSidechain||Date.parse(e.timestamp)<start)continue;
    if(e.type==='assistant')for(const x of e.message.content||[])if(x.type==='tool_use'){
      if(++n>(+m||60))process.exit();
      const t=Date.parse(e.timestamp),i=x.input;
      console.log(String(n).padStart(3),((t-start)/60000).toFixed(1)+'m',((res[x.id]-t)/1000).toFixed(0)+'s',x.name,JSON.stringify(i.command||i.file_path||i.pattern||i.description||i).slice(0,330));}}
}
