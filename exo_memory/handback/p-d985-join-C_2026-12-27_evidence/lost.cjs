// which lines a branch ADDED over the common base are not in the join's file, and which it REMOVED still stand there
const {execFileSync:x}=require('child_process');const g=(...a)=>x('git',a,{maxBuffer:2**30}).toString();const B='9d3747d8',J='HEAD';let looked=0;
for(const b of ['p-d985-ourplace','p-d985-content','e-d985-textures','o-d985-paint','c-d984-mends']){const files=g('diff','--name-only','--no-renames',B,b).trim().split('\n');let miss=0,back=0,out=[];
 for(const f of files){let j;try{j=new Set(g('show',`${J}:${f}`).split(/\r?\n/).map(s=>s.trimEnd()))}catch(e){let t;try{g('cat-file','-e',`${b}:${f}`);t=1}catch(_){t=0}if(t)out.push(`${f}: GONE from the join`);continue}
  let d;try{d=g('diff','--no-renames','-U0',B,b,'--',f)}catch(e){continue}looked++;if(d.includes('Binary files')){if(g('rev-parse',`${J}:${f}`)!==g('rev-parse',`${b}:${f}`))out.push(f+': binary differs');continue}
  const own=new Set((()=>{try{return g('show',`${b}:${f}`).split(/\r?\n/).map(s=>s.trimEnd())}catch(e){return[]}})());
  for(const l of d.split(/\r?\n/)){if(l.startsWith('+++')||l.startsWith('---'))continue;const s=l.slice(1).trimEnd();if(!s.trim())continue;if(l[0]==='+'&&!j.has(s)){miss++;out.push(`${f} LACKS ${s.trim().slice(0,150)}`)}if(l[0]==='-'&&j.has(s)&&!own.has(s)){back++;out.push(`${f} STILL HAS ${s.trim().slice(0,150)}`)}}}
 console.log(`== ${b}: ${files.length} files, ${miss} added lines missing, ${back} removed lines still there`);out.slice(0,25).forEach(l=>console.log('  '+l))}
console.log('files compared:',looked);
