const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),J='C:/consonance-scratch/e-d761-judge/t1/consonance/';
// F12: the three names against the real manifest, with a control name that has a row
try{const S=require(J+'tools/state-sync.js'),M=require(J+'tools/state-manifest.js');const load=S.loadManifest||M.loadManifest||M.load;
 const raw=JSON.parse(fs.readFileSync(J+'state-manifest.json','utf8'));const d=fs.mkdtempSync(path.join(__dirname,'d-'));
 for(const n of ['fanout-collect.jsonl','union_receipts.jsonl','sealed-1234abcd.json','letters.json'])fs.writeFileSync(path.join(d,n),'{}');
 console.log('exports',Object.keys(S).filter(k=>/manif|class|walk/i.test(k)),Object.keys(M).join());
 const m=load?load(J+'state-manifest.json'):null;const r=(S.classify)(d,m);console.log('F12 unplaced',r.unplaced,'travels',r.travels.map(x=>x.rel));}catch(e){console.log('F12 probe failed',e.message.slice(0,300))}
// F14
try{const L=require(J+'tools/lap-row.js');const v=(w)=>L.gateVerdict({prevHolder:'chair',windowStart:w,holder:'panes',by:'chair',deliveries:[{ts:100,station:'panes'}],armed:true}).verdict;console.log('F14 window at the last move (50):',v(50),'| window at a note row after the ring (150):',v(150));}catch(e){console.log('F14 probe failed',e.message)}
// F8: this machine's newest transcripts of this seat, counts only
const dir=path.join(process.env.USERPROFILE,'.claude/projects/C--Consonance-instances-sibling-07b8a48f');
let rows=0,out=0;const by=new Map();for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.jsonl')))for(const l of fs.readFileSync(path.join(dir,f),'utf8').split('\n')){if(!l.includes('"usage"'))continue;let j;try{j=JSON.parse(l)}catch{continue}
 const u=j.type==='assistant'&&j.message&&j.message.usage;if(!u||j.message.model==='<synthetic>')continue;rows++;out+=u.output_tokens||0;const p=by.get(j.message.id)||0;by.set(j.message.id,Math.max(p,u.output_tokens||0));}
const one=[...by.values()].reduce((a,b)=>a+b,0);console.log('F8 rows',rows,'responses',by.size,'output summed per row',out,'per response',one,'ratio',(out/one).toFixed(2));
// F20 control: same shim, ASCII folder
const p=__dirname.replace(/\//g,'\\');fs.mkdirSync(__dirname+'/ne',{recursive:true});fs.writeFileSync(__dirname+'/ne/hit.txt','x');fs.writeFileSync(__dirname+'/c.vbs','WScript.Echo CreateObject("Scripting.FileSystemObject").FileExists("'+p+'\\ne\\hit.txt")\r\n');
console.log('F20 ascii',execFileSync('cscript',['//nologo',p+'\\c.vbs'],{encoding:'utf8'}).trim(),'non-ascii',execFileSync('cscript',['//nologo',p+'\\s.vbs'],{encoding:'utf8'}).trim(),'(-1 found, 0 not found)');
