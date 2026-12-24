const p=require(process.env.CONSONANCE_PUPPETEER);const fs=require('fs');const {pathToFileURL}=require('url');
const exe=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
(async()=>{const b=await p.launch({executablePath:exe,headless:true,args:['--mute-audio','--allow-file-access-from-files']});
for(const [n,f] of [['night','C:/consonance-scratch/lib-night-out/page/index.html'],['land','C:/consonance-scratch/lib-land-page/index.html']]){for(const w of [1280,390]){const q=await b.newPage();const e=[];q.on('pageerror',x=>e.push(String(x)));q.on('requestfailed',r=>e.push('failed '+r.url()));await q.setViewport({width:w,height:800});await q.goto(pathToFileURL(f).href,{waitUntil:'load'});
if(n==='land')await q.evaluate(()=>scrollTo(0,document.body.scrollHeight));await new Promise(r=>setTimeout(r,500));await q.screenshot({path:`C:/consonance-scratch/lib-night-out/look_${n}_${w}.png`});
console.log(n,w,'wide',await q.evaluate(()=>document.documentElement.scrollWidth),'broken',await q.evaluate(()=>[...document.images].filter(i=>i.loading!=='lazy'&&!i.naturalWidth).length),e.join(' | '));
if(n==='night'&&w===1280){for(const l of ['b','now']){await q.click(`button[data-l=${l}]`);console.log(l,await q.evaluate(()=>[...document.querySelectorAll('.v')].map(v=>[...v.children].filter(i=>getComputedStyle(i).visibility==='visible').map(i=>i.className).join()).join(' ')))}}
await q.close()}}await b.close()})().catch(e=>{console.error(e);process.exit(1)});
