// every code span and fenced line of the pages, looked for word for word in the cars' own files
const fs=require('fs'),path=require('path');
const roots=['C:/consonance-scratch/a-l406-out/t180-cars-src','C:/consonance-scratch/a-l406-out/t180-cars-src-v012'];
const norm=s=>s.replace(/\s+/g,'').toLowerCase();let src='';let nf=0;
const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){if(e.name!=='.git')walk(p);}else if(/\.(lua|py)$/i.test(e.name)&&fs.statSync(p).size<2e6){src+=norm(fs.readFileSync(p,'utf8'))+'\n';nf++;}}};
roots.forEach(walk);
const dir=process.argv[2];const out=[];let spans=0;
const w2=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())w2(p);else if(/\.md$/.test(e.name)){let fence=false;fs.readFileSync(p,'utf8').split(/\r?\n/).forEach((l,i)=>{if(/^ *```/.test(l)){fence=!fence;return;}const c=fence?[l]:[...l.matchAll(/`([^`]+)`/g)].map(m=>m[1]);for(const s of c){spans++;const t=norm(s);if(t.length>=10&&/[=*^+]|\.\.|\w\(/.test(t)&&src.includes(t))out.push(path.basename(p)+':'+(i+1)+'  '+s.trim().slice(0,130));}});}}};
w2(dir);console.log('source files',nf,'spans',spans,'found word for word',out.length);console.log(out.join('\n'));
