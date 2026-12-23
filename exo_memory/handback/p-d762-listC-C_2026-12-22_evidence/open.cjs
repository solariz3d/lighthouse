const {execFile}=require('child_process'),fs=require('fs'),path=require('path');const S=process.argv[2];
const q=fs.readFileSync(S+'/mine.txt','utf8').split('\n').filter(Boolean);const out={};
const g=(d,a)=>new Promise(r=>execFile('git',['-C',d,...a],{windowsHide:true,maxBuffer:3e7},(e,o)=>r(e?null:o)));
async function w(){let d;while((d=q.shift())){const t=(await g(d,['ls-files','-t']))||'';const l=t.split('\n').filter(Boolean);
 const links=((await g(d,['ls-files','-s']))||'').split('\n').filter(x=>x.startsWith('120000')).length;
 const top=fs.readdirSync(d,{withFileTypes:true}).filter(e=>e.isSymbolicLink()).map(e=>e.name);
 out[d]={onDisk:l.filter(x=>x[0]!=='S').length,skipped:l.filter(x=>x[0]==='S').length,links,topLinks:top,gen:fs.existsSync(path.join(d,'consonance/src-tauri/gen'))}}}
Promise.all(Array.from({length:8},w)).then(()=>{fs.writeFileSync(S+'/open.json',JSON.stringify(out));for(const d in out)console.log(d.replace('C:/consonance-scratch/',''),JSON.stringify(out[d]))});
