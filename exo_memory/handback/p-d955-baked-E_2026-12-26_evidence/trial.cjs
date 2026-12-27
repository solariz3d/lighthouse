'use strict';
/* trial.cjs <write|old|new> <label> [pics=no] [prof=no]: one hidden opening of the bare hub (no roadsides, no other place), then the solar tower alone comes in: made as today, or read back.
 * It ends itself after 85 s. Results: <label>.json; pictures: pics/<label>-*.png */
const fs=require('fs'),path=require('path'),{openHub}=require('C:/Users/nname/Desktop/lighthouse/consonance/benches/lib/hubworld.js'),patches=require('./patches.cjs');
const [mode,label,pics='no',prof='no']=process.argv.slice(2),O=__dirname,nap=(ms)=>new Promise(r=>setTimeout(r,ms)),t0=Date.now(),since=()=>((Date.now()-t0)/1000).toFixed(1)+' s';
let hub=null;const stop=async(w,c)=>{console.log(w,since());if(hub)await hub.close().catch(()=>{});process.exit(c)};setTimeout(()=>stop('ended by its own clock',7),85000);
(async()=>{
 hub=await openHub({root:'C:/consonance-scratch/e-d797-seams',port:47831,cars:14,px:[2560,1440],date:'2026-12-21T12:00:00',hold:true,still:false,patches,inject:`window.__MODE=${JSON.stringify(mode)};`+fs.readFileSync(path.join(O,'inpage.js'),'utf8'),flags:['--user-data-dir='+path.join(O,'browser')]});
 const p=hub.page;console.log('open',since(),'patches',hub.applied().length,'of',patches.length);
 await p.waitForFunction(()=>window.__atGate,{timeout:50000,polling:200});
 const miss=patches.filter(q=>!hub.applied().includes(q.id)&&!/areas\/solartower/.test(q.file));if(miss.length)return stop('not applied: '+miss.map(q=>q.file).join(),2);
 await nap(4000);let C=null;if(prof==='yes'){C=await p.createCDPSession();await C.send('Profiler.enable');await C.send('Profiler.setSamplingInterval',{interval:250});await C.send('Profiler.start')}
 console.log('go',since());await p.evaluate(()=>window.__go());await p.waitForFunction(()=>window.__done,{timeout:45000,polling:100});
 if(C){const{profile}=await C.send('Profiler.stop');fs.writeFileSync(path.join(O,label+'.cpuprofile'),JSON.stringify(profile))}
 const r=await p.evaluate(()=>{const M=window.__M,A=window.__desert.areas.info(),s=M.marks[0][1];return{marks:M.marks.map(([n,t])=>[n,Math.round(t-s)]),load:M.load||null,comp:M.comp.map(([n,a,b])=>[n,Math.round(a-s),Math.round(b-s)]),gaps:M.gaps.map(([a,d])=>[Math.round(a-s),+d.toFixed(1)]),used:window.__B.used,info:A,n:window.__B.vals.size}});
 if(mode==='write'){r.stored=await p.evaluate(()=>window.__B.store());console.log('written',JSON.stringify(r.stored),since())}
 const end=r.marks.find(m=>m[0]==='stands')[1],g=r.gaps.filter(x=>x[0]<=end),mid=g.map(x=>x[1]).sort((a,b)=>a-b)[g.length>>1];
 console.log(label,mode,'marks',JSON.stringify(r.marks),'load',JSON.stringify(r.load),'\n  shaders',JSON.stringify(r.comp),'\n  read back',r.used,'values; pictures',g.length,'middle',mid,'ms; longest',g.map(x=>x).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[1]+' ms at '+x[0]).join(', '),'; over 16 ms:',g.filter(x=>x[1]>16).length,'; failed',JSON.stringify(r.info.failed));
 fs.writeFileSync(path.join(O,label+'.json'),JSON.stringify(r));
 if(pics==='yes'){fs.mkdirSync(path.join(O,'pics'),{recursive:true});
  const X=-1315,Z=-2696,V=[['from_the_hub',[-60,60,-150],[X,80,Z],14],['the_block',[X+95,24,Z+120],[X,34,Z],50],['in_the_mirrors',[X+420,8,Z+260],[X,75,Z],50]];
  for(const light of['noon','night']){if(light==='night')await p.evaluate(()=>{const R=window.__W.renderer;if(window.__stillBase!==undefined){R.toneMappingExposure=window.__stillBase;window.__stillBase=undefined}window.__hand=false;window.__W.solar.clock('2026-12-21T21:30:00')});
   for(const[n,pos,to,fov]of V){const d=to.map((v,i)=>v-pos[i]),l=Math.hypot(...d);await p.evaluate((f)=>{window.__hand=false;window.__still=f},{pose:{pos,dir:d.map(v=>v/l),fov},ev:light==='night'?1:0});await nap(700);await p.evaluate(()=>Promise.race([window.__desert.areas.settled(),new Promise(r=>setTimeout(r,9000))]));await nap(700);
    for(const take of['','-again','-hidden']){if(take&&light==='night')continue;const b=await p.evaluate(async(hide)=>{let G=null;window.__W.scene.traverse(o=>{if(o.name==='area-solartower')G=o});if(!G)throw new Error('no tower');const W=window.__W,R=W.renderer,F=R._nodes.nodeFrame;window.__hand=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(!F.held){F.held=true;F.update=function(){this.frameId++;this.time=100;this.deltaTime=0}}W.tick(0);G.visible=!hide;W.render();G.visible=true;const e=R.domElement,c=new OffscreenCanvas(e.width,e.height);c.getContext('2d').drawImage(e,0,0);const u=new Uint8Array(await(await c.convertToBlob({type:'image/png'})).arrayBuffer());let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(t)},take==='-hidden');fs.writeFileSync(path.join(O,'pics',`${label}-${light}-${n}${take}.png`),Buffer.from(b,'base64'))}}}
  console.log('pictures',since());
  // every number of the standing place, as one word a mesh: the shapes, the lists, where each stands
  const sums=await p.evaluate(async()=>{const root=[];window.__W.scene.traverse(o=>{if(o.name==='area-solartower')root.push(o)});const out=[],hex=async(a)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',new Uint8Array(a.buffer,a.byteOffset,a.byteLength)))).slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('');
   const all=[];root[0].traverse(o=>all.push(o));for(const o of all){const w=[o.type,o.name,o.matrixWorld.elements.map(v=>v.toFixed(4)).join()];if(o.geometry){const g=o.geometry;for(const k of Object.keys(g.attributes).sort()){const a=g.attributes[k];w.push(k+a.itemSize+(await hex(a.isInterleavedBufferAttribute?a.data.array:a.array)))}if(g.index)w.push('ix'+g.index.count);if(g.index)w.push(await hex(Uint32Array.from(g.index.array)))}if(o.instanceMatrix)w.push('im'+await hex(o.instanceMatrix.array));if(o.material)w.push(o.material.name);out.push(w.join('|'))}return out});
  fs.writeFileSync(path.join(O,label+'.sums.txt'),sums.join('\n'));console.log('things summed',sums.length,since());
 }
 for(const e of new Set(hub.errors))console.log('said:',e.slice(0,300));await stop('done',0);
})().catch(e=>stop(String(e.stack||e).slice(0,1500),1));
