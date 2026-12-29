// his map -> a plain copy by second names -> --lay on the copy -> undone; after each step held against his map by same.cjs
const S=require('C:/consonance-scratch/c-l415/src/export/worldstream.js'),fs=require('fs'),p=require('path'),{execFileSync:x}=require('child_process');const D=process.argv[2],T='C:/consonance-scratch/c-l415-out/laid/t180b_world_look';
const stamp=()=>JSON.stringify(fs.readdirSync(D,{recursive:true}).sort().map(f=>{const s=fs.statSync(p.join(D,f));return s.isDirectory()?f:[f,s.size,s.mtimeMs]}));const was=stamp(),same=()=>console.log(x(process.execPath,[process.argv[3],D,T],{encoding:'utf8',windowsHide:true}).trim());
S.copyOf(D,T);same();const out=x(process.execPath,['C:/consonance-scratch/c-l415/tools/world-stream.cjs',T,'--lay'],{encoding:'utf8',windowsHide:true}).trim().split('\n');console.log(out[0],'|',out.at(-1));same();
try{S.lay(T);console.log('LAID TWICE')}catch(e){console.log('second lay:',e.message)}
for(const f of ['extension/ext_config.ini','extension/shapes.lua'])fs.renameSync(p.join(T,f+S.BEFORE),p.join(T,f));same();console.log('his folder, every size and time:',stamp()===was?'as before':'CHANGED');
