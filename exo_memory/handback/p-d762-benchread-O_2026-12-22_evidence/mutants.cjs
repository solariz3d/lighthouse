// Home-made mutation runners in lap folders written after mutant-harness.js was tracked, and how many mention it.
const fs=require('fs'),path=require('path');const R='C:/consonance-scratch',since=Date.parse(process.argv[2]);const got=[];
const walk=(d,k,lap)=>{let es;try{es=fs.readdirSync(d,{withFileTypes:true});}catch{return;}if(es.some(e=>e.name==='.git'||e.name==='CACHEDIR.TAG'))return;
 for(const e of es){const p=path.join(d,e.name);if(e.isDirectory()){if(k>0&&!/^(node_modules|target.*|\..*|debug|release)$/.test(e.name))walk(p,k-1,lap);}
 else if(/^(mut\w*|mutate.*|mutants?.*)\.(c?js|mjs|sh|py|ps1)$/i.test(e.name)){const st=fs.statSync(p);if(st.mtimeMs>since)got.push({lap,p,s:fs.readFileSync(p,'utf8'),m:st.mtime.toISOString().slice(0,10)});}}};
for(const e of fs.readdirSync(R,{withFileTypes:true}))if(e.isDirectory()&&!e.name.startsWith('.'))walk(path.join(R,e.name),2,e.name);
const c=(re)=>got.filter(g=>re.test(g.s)).length;
console.log('runners',got.length,'in folders',new Set(got.map(g=>g.lap)).size,'dates',got.map(g=>g.m).sort()[0],'to',got.map(g=>g.m).sort().at(-1));
console.log('mention mutant-harness',c(/mutant-harness/),'| cargo',c(/cargo/),'| node --test',c(/node|process\.execPath/),'| ids argument',c(/argv/),'| a baseline or control run',c(/baseline|control/i),'| restore',c(/restore|finally/i),'| lines, median',got.map(g=>g.s.split('\n').length).sort((a,b)=>a-b)[got.length>>1]);
const L={};for(const g of got)(L[g.lap[0]]=L[g.lap[0]]||new Set()).add(g.lap);console.log('by seat',Object.entries(L).map(([a,b])=>a+':'+b.size).join(' '));
