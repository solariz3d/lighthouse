// node -r this: ends the process before it holds 2.5 GB, and says the most it held
const {Worker,isMainThread}=require('node:worker_threads');
if(isMainThread){const w=new Worker(`const fs=require('fs');let top=0;setInterval(()=>{const m=process.memoryUsage.rss()/2**30;if(m>top+0.1){top=m;fs.writeSync(2,'held '+m.toFixed(2)+' GB\\n');}if(m>2.5){fs.writeSync(2,'ENDED: over 2.5 GB\\n');process.kill(process.pid,'SIGKILL');}},40);`,{eval:true});w.unref();}
