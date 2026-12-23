// in the real hub: over the same uneven frames, how far three's time (water, steam) is from the time the world moved by (the loop's own dt, summed)
const {openHub}=require('C:/Users/nname/Desktop/lighthouse/consonance/benches/lib/hubworld.js');
(async()=>{for(const root of process.argv.slice(2)){const hub=await openHub({root,cars:14,px:[960,540],scale:1,date:'2026-12-21T12:00:00',still:false});
 try{const r=await hub.page.evaluate(async()=>{document.title='zz-headless-test';const W=window.__W,N=W.renderer._nodes.nodeFrame,draw=()=>new Promise((r)=>requestAnimationFrame(r));
  for(let i=0;i<120;i++)await draw();
  let f=W.loop().frames,world=0,from=N.time,worst=0,n=0,long=0,skipped=0;
  for(let i=0;i<400;i++){await draw();if(i%40===20){const e=performance.now()+(i%80===20?30:140);while(performance.now()<e);}
   const s=W.loop();if(s.frames===f)continue;if(s.frames!==f+1)skipped++;f=s.frames;world+=s.lastDt;if(s.lastDt>=0.1)long++;n++;worst=Math.max(worst,Math.abs(N.time-from-world)*1000);}
  return{frames:n,skipped,framesOver100ms:long,worldMovedMs:Math.round(world*1000),worstApartMs:+worst.toFixed(3),apartAtEndMs:+((N.time-from-world)*1000).toFixed(3)}});
  console.log(root.split('/').pop(),JSON.stringify(r),hub.errors.filter((e)=>!/^warn/.test(e)).slice(0,2));}finally{await hub.close();}}})().catch((e)=>{console.error(e);process.exit(1)});
