const fs=require('fs'),D='C:/consonance-scratch/lib-frame-profile/',o=JSON.parse(fs.readFileSync(D+'out.json','utf8'));
const names=['updateMatrixWorld','_projectObject','_renderObjects','renderObject','_renderObjectDirect','_nodes.updateBefore','updateForRender','updateBefore','needsRefresh','draw','_draw','sort','_updateObject','updateBinding','updateUniforms','writeBuffer','submit','finishRender','beginRender','writeTexture','setBindGroup','_renderBundles','getNodeBuilderState','onBeforeRender','onObjectUpdate','intersectsObject','updateSSR','refresh','beginRenderPass'];
for(const id of ['hub','outside','map','empty']){const p=JSON.parse(fs.readFileSync(D+id+'.cpuprofile','utf8')),N=160,by=new Map(p.nodes.map(n=>[n.id,n])),self=new Map();p.samples.forEach((s,i)=>self.set(s,(self.get(s)||0)+(p.timeDeltas[i]||0)));
 const par=new Map();for(const n of p.nodes)for(const c of n.children||[])par.set(c,n.id);
 const key=n=>`${n.callFrame.functionName||'(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber+1}`;const S=new Map(),I=new Map();
 for(const n of p.nodes){const t=self.get(n.id)||0;if(!t)continue;S.set(key(n),(S.get(key(n))||0)+t);const seen=new Set();for(let x=n.id;x!==undefined;x=par.get(x)){const k=key(by.get(x));if(!seen.has(k)){seen.add(k);I.set(k,(I.get(k)||0)+t)}}}
 const f=m=>[...m].sort((a,b)=>b[1]-a[1]);const ms=t=>(t/1000/N).toFixed(2);
 console.log(`\n==== ${id}  (ms a frame under the profiler, machine shared; render ${o.places[id].underProfiler.render.toFixed(1)}, draws ${o.places[id].plain.draws})`);
 console.log('SELF  '+f(S).filter(x=>!/^\((idle|program)\)/.test(x[0])).slice(0,id==='empty'?14:26).map(([k,t])=>ms(t)+' '+k).join('\n      '));
 console.log('IDLE/PROGRAM '+f(S).filter(x=>/^\((idle|program|garbage)/.test(x[0])).map(([k,t])=>ms(t)+' '+k).join(' | '));
 console.log('WHOLE '+f(I).slice(3,id==='empty'?26:44).map(([k,t])=>ms(t)+' '+k).join('\n      '));
 console.log('CALLS '+o.places[id].calls.map(c=>`${c[0]}|${c[1]}|${c[2].toFixed(2)}ms|${c[3]}draws|${c[4]}`).join('\n      '));}
