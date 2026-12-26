// which shaders an opening of the hub asks for, and in which of its steps: node shaders.cjs <checkout> <out.json> [port]
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const {openHub}=require('C:/consonance-scratch/e-d797-seams-rec/consonance/benches/lib/hubworld.js');
const [,,root,out]=process.argv;
const INJECT=`(()=>{const now=()=>performance.now(),R=window.__sh={mods:[],pipes:[],steps:[],errs:[]};const D=GPUDevice.prototype;
const cm=D.createShaderModule;D.createShaderModule=function(d){const m=cm.call(this,d);m.__i=R.mods.length;R.mods.push({at:now(),code:d.code,label:d.label||''});return m;};
for(const n of ['createRenderPipelineAsync','createRenderPipeline']){const w=D[n];D[n]=function(d){const p={at:now(),to:null,sync:n==='createRenderPipeline',v:d.vertex.module.__i,f:d.fragment?d.fragment.module.__i:null,label:d.label||'',samples:d.multisample&&d.multisample.count,targets:d.fragment?d.fragment.targets.map(t=>t&&t.format).join(','):''};R.pipes.push(p);const r=w.call(this,d);if(r&&r.then)r.then(()=>{p.to=now();},(e)=>{R.errs.push(String(e));});return r;};}
const def=customElements.define;customElements.define=function(name,C,o){if(name==='t180-world'&&typeof C.prototype._step==='function'){const w=C.prototype._step;C.prototype._step=function(n,f){const s={n,from:now(),to:null};R.steps.push(s);const p=w.call(this,n,f);Promise.resolve(p).finally(()=>{s.to=now();});return p;};}return def.call(customElements,name,C,o);};})();`;
(async()=>{const t=Date.now();const hub=await openHub({root,cars:14,px:[1600,900],scale:1,date:'2026-12-21T12:00:00',still:false,inject:INJECT});
 try{const len=await hub.page.evaluate(()=>{window.__txt=JSON.stringify({...window.__sh,open:window.__openMs});return window.__txt.length;});let s='';for(let i=0;i<len;i+=8e6)s+=await hub.page.evaluate((a,b)=>window.__txt.slice(a,b),i,i+8e6);
 const r=JSON.parse(s);r.errors=hub.errors;fs.writeFileSync(out,JSON.stringify(r));console.log('open',Math.round(r.open),'modules',r.mods.length,'pipelines',r.pipes.length,'errors',hub.errors.slice(0,6),'took',Date.now()-t);}finally{await hub.close();}})().catch(e=>{console.error(e);process.exit(1);});
