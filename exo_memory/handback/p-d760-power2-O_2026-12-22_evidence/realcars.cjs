// node realcars.cjs <checkout> <out> <light date> <ac> : the hub's idle shots with the real cars, read only; pictures stay in scratch
const {spawnSync}=require('child_process'),H='C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js';
if(!process.env.CONSONANCE_HEAVY_RUN_TOKEN){process.exit(spawnSync(process.execPath,[H,'--run','--priority','belownormal','--cmd','stills with cars power2','--',process.execPath,__filename,...process.argv.slice(2)],{stdio:'inherit',windowsHide:true}).status??1);}
const {openHub}=require('C:/consonance-scratch/e-d760-rec/consonance/benches/lib/hubworld.js'),fs=require('fs'),path=require('path'),[root,out,date,ac]=process.argv.slice(2);
(async()=>{fs.mkdirSync(out,{recursive:true});const hub=await openHub({root,ac,date,hold:true,scale:1.2,log:console.log});try{const p=hub.page;
await p.waitForFunction(()=>window.__desert===undefined||true);await new Promise(r=>setTimeout(r,25000));
for(const k of [8,2,4,7,9,10,11]){await p.evaluate(k=>{window.__still={k};},k);await new Promise(r=>setTimeout(r,2500));await p.screenshot({path:path.join(out,`shot${String(k+1).padStart(2,'0')}.jpg`),type:'jpeg',quality:88});}
await p.evaluate(()=>{window.__still=null;});await new Promise(r=>setTimeout(r,2500));await p.screenshot({path:path.join(out,'main.jpg'),type:'jpeg',quality:88});
console.log('errors',hub.errors.filter(e=>!/powerPreference|iridescence/.test(e)).slice(0,5));}finally{await hub.close();}})().catch(e=>{console.error(e);process.exit(1);});
