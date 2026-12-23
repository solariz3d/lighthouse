// frames as the screen's own beat takes them: node pace.js <checkout> <label> . Every callback's time, and whether it drew, kept raw
const fs=require('fs'),B='C:/Users/nname/Desktop/lighthouse/consonance/benches/';const {openHub}=require(B+'lib/hubworld.js');
const [root,label]=process.argv.slice(2);
const SPY=`(()=>{const raf=window.requestAnimationFrame.bind(window),C=window.__calls=[];window.requestAnimationFrame=(f)=>raf((t)=>{const W=window.__W,a=W&&W.frames,s=performance.now();f(t);if(W&&a!==undefined)C.push([t,W.frames!==a?1:0,performance.now()-s]);});})();`;
(async()=>{const hub=await openHub({root,cars:14,px:[1600,900],scale:1,date:'2026-12-21T12:00:00',still:false,inject:SPY,flags:[]});
 const {page}=hub,end=setTimeout(()=>{console.error('stopped at its limit');hub.close().finally(()=>process.exit(2))},200000);
 try{const settled=await page.evaluate(async()=>{document.title='zz-headless-test';const D=window.__desert;return Promise.race([D.areas.settled().then(()=>true),new Promise((r)=>setTimeout(r,90000,false))])});
  const take=(ms,turn)=>page.evaluate(async(ms,turn)=>{const W=window.__W,C=window.__calls,i=C.length,end=performance.now()+ms,steps=[];let k=0,next=0;
    while(performance.now()<end){if(turn&&performance.now()>next){W.go(++k%W.n);next=performance.now()+2500;}await new Promise((r)=>setTimeout(r,100));if(W.pace){const s=W.pace().step;if(steps.at(-1)!==s)steps.push(s);}}
    return{c:C.slice(i),steps,pace:W.pace?W.pace():null};},ms,turn);
  const out={label,settled};await take(5000,false);out.steady=await take(15000,false);out.turn=await take(36000,true);
  fs.writeFileSync(`C:/consonance-scratch/o-d765-out/raw-${label}.json`,JSON.stringify(out));
  for(const n of ['steady','turn']){const r=out[n],d=r.c.filter((x)=>x[1]).map((x)=>x[0]),g=d.slice(1).map((x,i)=>Math.round((x-d[i])/(1000/360))),h={};for(const x of g)h[x]=(h[x]||0)+1;console.log(label,n,'settled',settled,'frames',g.length,JSON.stringify(h),'steps',r.steps.join(' '),JSON.stringify(r.pace));}
 }finally{clearTimeout(end);await hub.close();}})().catch((e)=>{console.error(e);process.exit(1)});
