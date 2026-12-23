// the opening bench's own recorder, twice in one browser folder: node store.js <checkout> <label> [extra browser switch]
const path=require('path'),fs=require('fs'),B='C:/Users/nname/Desktop/lighthouse/consonance/benches/';
const {openHub}=require(B+'lib/hubworld.js'),{record,sheetOf}=require(B+'world/frame-times/opening.js');
const [root,label,sw]=process.argv.slice(2),folder=`C:/consonance-scratch/o-d765-out/prof-${label}`;
const size=(d)=>{let n=0,b=0;const w=(p)=>{for(const e of fs.readdirSync(p,{withFileTypes:true})){const q=path.join(p,e.name);if(e.isDirectory())w(q);else{n++;b+=fs.statSync(q).size}}};if(fs.existsSync(d))w(d);return{n,mb:+(b/1e6).toFixed(1)}};
const caches=()=>Object.fromEntries(['Default/DawnWebGPUCache','Default/GPUCache','GraphiteDawnCache','GrShaderCache','ShaderCache'].map((c)=>[c,size(path.join(folder,c))]).filter(([,s])=>s.n));
setTimeout(()=>{console.error('six minutes: stopped');process.exit(2)},350000).unref();
(async()=>{fs.rmSync(folder,{recursive:true,force:true});const rows=[];
 for(const [which,until] of [['first','areas'],['second','open']]){
  const inputs={window:'1600x900',cars:'14',scale:'1',clock:'2026-12-21T12:00:00',until};
  const rec=await record({root,inputs,folder,openHub:(o)=>openHub({...o,flags:[...(o.flags||[]),...(sw?[sw]:[])]})}),s=sheetOf(rec);
  const step=s.steps.find((x)=>x.name==='compile')||{from:0,ms:0},P=rec.spans.filter((x)=>x.kind==='pipeline'),inC=P.filter((x)=>x.from>=step.from-1&&x.from<=step.from+step.ms);
  const dur=inC.map((x)=>x.to-x.from).sort((a,b)=>a-b);
  const r={label,which,opened:s.opened,steps:s.steps.filter((x)=>x.ms>100).map((x)=>`${x.name} ${x.ms} (in flight ${x.shaderInFlight}, made ${x.made})`),compilePipes:inC.length,over100:dur.filter((d)=>d>100).length,median:Math.round(dur[dur.length>>1]||0),longest:Math.round(dur.at(-1)||0),caches:caches(),load:s.load,errors:rec.errors.slice(0,2)};
  rows.push(r);console.log(JSON.stringify(r));}
 fs.writeFileSync(`C:/consonance-scratch/o-d765-out/store-${label}.json`,JSON.stringify(rows,null,1));fs.rmSync(folder,{recursive:true,force:true,maxRetries:10,retryDelay:300});
})().catch((e)=>{console.error(e);process.exit(1)});
