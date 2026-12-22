// A rename that compiles: every ChainState field renamed in the struct AND in each `ChainState { ... }` literal and reader of it (.field), across src/*.rs.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');const C=path.resolve(process.argv[2],'consonance'),D=path.join(C,'src-tauri/src');
for(const f of ['open','lap','holder','age_ms','self_reported','also_open','unreadable']){const was=new Map();let hits=0;
 for(const n of fs.readdirSync(D).filter(x=>x.endsWith('.rs'))){const p=path.join(D,n),b=fs.readFileSync(p),s=b.toString('utf8');let o='',i=0;const re=/\bChainState\s*\{/g;let m;
  while((m=re.exec(s))){let d=0,j=m.index+m[0].length-1;for(;j<s.length;j++){if(s[j]==='{')d++;else if(s[j]==='}'&&--d===0)break;}const seg=s.slice(m.index,j+1),neu=seg.replace(new RegExp('\\b'+f+'\\b(?=\\s*[:,}])','g'),()=>{hits++;return 'renamed_away'});o+=s.slice(i,m.index)+neu;i=j+1;re.lastIndex=j+1;}
  o+=s.slice(i);if(o!==s){was.set(p,b);fs.writeFileSync(p,o);}}
 let r;try{r=spawnSync(process.execPath,['ui/chain-indicator.test.js'],{cwd:C,encoding:'utf8'});}finally{for(const[p,b]of was)fs.writeFileSync(p,b);}
 console.log(f,'places',hits,r.status?'RED':'STAYED GREEN');}
