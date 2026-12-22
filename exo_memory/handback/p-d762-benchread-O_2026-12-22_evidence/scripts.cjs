// Counts scripts builders left in lap folders of the scratch root (not in checkouts, build output or packages), by name stem.
const fs=require('fs'),path=require('path'),crypto=require('crypto');const R=process.argv[2]||'C:/consonance-scratch';const t0=Date.now();
const names={},laps={},hash={};let n=0,folders=0,cut=false;
const walk=(d,k,lap)=>{if(Date.now()-t0>55000){cut=true;return;}let es;try{es=fs.readdirSync(d,{withFileTypes:true});}catch{return;}
 if(es.some(e=>e.name==='.git'||e.name==='CACHEDIR.TAG'))return;
 for(const e of es){const p=path.join(d,e.name);if(e.isSymbolicLink())continue;if(e.isDirectory()){if(k>0&&!/^(node_modules|target.*|\.git|\.build|\.store|\.tools|trimlog|debug|release)$/.test(e.name))walk(p,k-1,lap);}
 else if(/\.(c?js|mjs|sh|ps1|py)$/i.test(e.name)){const st=fs.statSync(p);if(st.size>300000)continue;n++;const s=e.name.toLowerCase().replace(/\.\w+$/,'').replace(/[\d_.-]+/g,'');(laps[s]=laps[s]||new Set()).add(lap);names[s]=(names[s]||0)+1;
  const h=crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex');(hash[h]=hash[h]||new Set()).add(lap);}}};
for(const e of fs.readdirSync(R,{withFileTypes:true}))if(e.isDirectory()&&!e.name.startsWith('.')&&e.name!=='trimlog'){folders++;walk(path.join(R,e.name),2,e.name);}
console.log('folders',folders,'scripts',n,'cut short',cut,'ms',Date.now()-t0,'| same bytes in 2+ folders:',Object.values(hash).filter(s=>s.size>1).length);
console.log(Object.entries(laps).map(([s,l])=>[l.size,names[s],s]).sort((a,b)=>b[0]-a[0]).slice(0,45).map(x=>x[2]+' '+x[0]+' folders/'+x[1]).join('; '));
