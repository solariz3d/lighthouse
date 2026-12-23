// names used but never bound anywhere in the file, and top-level destructured names never used (rough: strips comments and strings)
const fs=require('fs');for(const f of process.argv.slice(2)){let s=fs.readFileSync(f,'utf8').replace(/\r/g,'').replace(/(^|[^:'"])\/\/.*$/gm,'$1').replace(/'(?:\\.|[^'\\\n])*'/g,"''").replace(/`(?:\\.|[^`\\])*`/g,m=>(m.match(/\$\{[^}]*\}/g)||[]).join(' '));
const ids={};for(const m of s.matchAll(/(\.\.\.|\.)?\s*\b([A-Za-z_$][\w$]*)\b(\s*:(?!:))?/g)){if(m[1]==='.')continue;ids[m[2]]=(ids[m[2]]||0)+1;}
console.log(f.split('/').pop(),'ONCE:',Object.keys(ids).filter(k=>ids[k]===1).join(' '));}
