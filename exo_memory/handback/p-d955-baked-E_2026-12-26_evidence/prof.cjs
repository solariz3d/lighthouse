// prof.cjs <cpuprofile>: busy ms by 5 s of the clock, split by what kind of code sits in the stack
const fs=require('fs'),P=JSON.parse(fs.readFileSync(process.argv[2])),N=new Map(P.nodes.map(n=>[n.id,n]));for(const n of P.nodes)for(const c of n.children||[])N.get(c).up=n;
const kind=n=>{const files=[];let place=null;for(let q=n;q;q=q.up){const u=q.callFrame.url;if(!u)continue;const s=u.replace(/^.*\/app\/home\//,'').replace(/^.*\/app\//,'');files.push(s);const m=/areas\/([a-z_]+)\//.exec(s);if(m&&!place)place=m[1];}
 const leaf=n.callFrame.functionName;if(/^\((idle|program|root)\)$/.test(leaf))return[leaf];if(leaf==='(garbage collector)')return['gc'];
 const fn=[];for(let q=n;q;q=q.up)fn.push(q.callFrame.functionName);
 if(fn.some(f=>/compileAsync|getForRenderAsync|buildAsync|_compile|createRenderPipelineAsync|createPipeline/.test(f)))return['shader'];
 if(files.some(f=>/upload\.js/.test(f)))return['upload'];
 if(place)return['place:'+place];if(files.some(f=>/world\/kit\//.test(f)))return['kit:'+files.find(f=>/world\/kit\//.test(f)).split('/').pop()];
 if(files.some(f=>/kept\//.test(f)))return['kept'];if(files.some(f=>/outside\//.test(f)))return['outside'];if(files.some(f=>/world\/areas\//.test(f)))return['loader'];if(files.some(f=>/world\//.test(f)))return['hub'];if(files.length)return['three'];return['other']};
const K=new Map();for(const n of P.nodes)K.set(n.id,kind(n)[0]);
const B={},tot={};let t=P.startTime;for(let i=0;i<P.samples.length;i++){const d=P.timeDeltas[i];t+=d;const k=K.get(P.samples[i]),b=Math.floor((t-P.startTime)/5e6);(B[b]=B[b]||{})[k]=(B[b][k]||0)+d/1000;tot[k]=(tot[k]||0)+d/1000;}
const show=o=>Object.entries(o).filter(([k,v])=>v>25&&!/idle/.test(k)).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(0)).join(' | ');
for(const b in B)console.log(b*5+'s',show(B[b]));console.log('ALL',show(tot));
