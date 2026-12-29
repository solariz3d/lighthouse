// two folders: every file the same by second name or by bytes, but the ones named
const fs=require('fs'),p=require('path');const [a,b,...but]=process.argv.slice(2);const walk=(d,q='')=>fs.readdirSync(p.join(d,q),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d,p.join(q,e.name)):[p.join(q,e.name)]);
const A=new Set(walk(a)),B=new Set(walk(b)),na=p.basename(a)+'.vao-patch',nb=p.basename(b)+'.vao-patch';let link=0,byt=0;const diff=[];
for(const f of A){const g=f===na?nb:f;if(!B.has(g)){diff.push('missing '+g);continue}B.delete(g);const s=fs.statSync(p.join(a,f),{bigint:true}),t=fs.statSync(p.join(b,g),{bigint:true});if(s.ino===t.ino&&s.dev===t.dev){link++;continue}if(s.size!==t.size||!fs.readFileSync(p.join(a,f)).equals(fs.readFileSync(p.join(b,g))))diff.push(f.replace(/\\/g,'/'));else byt++}
for(const f of B)diff.push('more '+f);console.log(`${link} the same file, ${byt} the same bytes, different: ${diff.join(', ')||'none'}`);
