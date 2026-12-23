// why the opening's shaders take their time: node why.js <checkout> <label> [n openings] [extra flags...]. The bench's recorder, plus Chrome's own counters and a gpu trace of the last opening
const path=require('path'),fs=require('fs'),B='C:/Users/nname/Desktop/lighthouse/consonance/benches/',O='C:/consonance-scratch/o-d765-out/';
const {openHub}=require(B+'lib/hubworld.js'),{RECORDER}=require(B+'world/frame-times/opening.js');
const [root,label,n='2',...sw]=process.argv.slice(2),folder=O+'prof-why-'+label;setTimeout(()=>{console.error('stopped at its limit');process.exit(2)},150000).unref();
// each pipeline's shaders, by a hash of their text, and how long it took
const SPY=`(()=>{const L=window.__pipes=[],H=(s)=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};const T=new WeakMap(),D=GPUDevice.prototype;
 const m=D.createShaderModule;D.createShaderModule=function(d){const r=m.call(this,d);T.set(r,{h:H(d.code),n:d.code.length,code:d.code});return r;};window.__texts={};
 for(const k of ['createRenderPipelineAsync','createComputePipelineAsync','createRenderPipeline','createComputePipeline']){const f=D[k];D[k]=function(d){const v=d.vertex&&T.get(d.vertex.module),p=T.get((d.fragment||d.compute||{}).module),e={k,name:d.label,v:v&&v.h,p:p&&p.h,vn:v&&v.n,pn:p&&p.n,from:performance.now(),to:null};L.push(e);if(p)window.__texts[p.h]=p.code;const r=f.call(this,d);if(r&&r.then)r.then(()=>{e.to=performance.now()},()=>{});else e.to=performance.now();return r;}}})();`;
(async()=>{fs.rmSync(folder,{recursive:true,force:true});const all=[];
 for(let i=0;i<Number(n);i++){let bcdp=null;const last=i===Number(n)-1;
  const hub=await openHub({root,cars:14,px:[1600,900],scale:1,date:'2026-12-21T12:00:00',still:false,inject:SPY+RECORDER,flags:['--user-data-dir='+folder,...sw],before:async(page)=>{bcdp=await page.browser().target().createCDPSession();if(last)await page.tracing.start({path:O+`trace-${label}.json`,categories:['gpu','gpu.dawn','disabled-by-default-gpu.dawn','disabled-by-default-gpu','__metadata']});}});
  try{const {page}=hub;if(last)await page.tracing.stop();
   const h=await bcdp.send('Browser.getHistograms',{query:'WebGPU'}).catch((e)=>({histograms:[],e:String(e)}));
   const r=await page.evaluate(()=>{const S=window.__W.scene,names={};S.traverse((o)=>{for(const m of [].concat(o.material||[]))if(!names[m.id]){const p=[];for(let x=o;x;x=x.parent)if(x.name)p.unshift(x.name);names[m.id]=p.slice(-2).join('/')||m.name||m.type;}});
    return{open:window.__openMs,firstFrame:window.__W.firstFrameMs,rest:window.__W.restMs,whole:window.__W.wholeMs,steps:window.__W.steps,spans:window.__opening.spans.filter((s)=>s.kind==='step'),pipes:window.__pipes,names,texts:window.__texts}});
   for(const [k,v] of Object.entries(r.texts)){const d=O+'texts-'+label;fs.mkdirSync(d,{recursive:true});if(last)fs.writeFileSync(`${d}/${k}.wgsl`,v);}delete r.texts;
   const nm=(p)=>{const m=/_(\d+)$/.exec(p.name||'');return(m&&r.names[m[1]])||p.name||p.k};
   const P=r.pipes.filter((p)=>p.from<r.open);console.log(`\n== ${label} opening ${i+1}: whole ${Math.round(r.open)} ms, first frame ${r.firstFrame}, rest ${r.rest}; pipelines before it shows ${P.length}`);
   console.log(r.spans.map((s)=>`${s.name} ${Math.round(s.from)}..${Math.round(s.to)}`).join(' | '));
   for(const p of [...P].sort((a,b)=>(b.to-b.from)-(a.to-a.from)).slice(0,i?22:14))console.log(`  ${Math.round(p.to-p.from)} ms at ${Math.round(p.from)}  ${nm(p)}  frag ${p.pn} chars ${p.p}  vert ${p.vn}`);
   for(const x of h.histograms||[])if(/Cache|Compile|CreatePipeline|PipelineState|DXC|FXC|Shader/i.test(x.name))console.log(`  H ${x.name} n ${x.count} sum ${x.sum} ${x.count<400&&x.buckets.length<6?JSON.stringify(x.buckets.map((b)=>[b.low,b.count])):''}`);
   all.push({...r,hist:h.histograms});
  }finally{await hub.close();}}
 fs.writeFileSync(O+`why-${label}.json`,JSON.stringify(all));fs.rmSync(folder,{recursive:true,force:true,maxRetries:10,retryDelay:300});
})().catch((e)=>{console.error(e);process.exit(1)});
