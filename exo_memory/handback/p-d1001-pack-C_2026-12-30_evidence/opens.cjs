// preloaded into every node: which files outside node itself are opened, one log a process
const fs=require('fs'),path=require('path'),s=new Set(),n=p=>{if(typeof p==='string'||p instanceof URL)s.add(path.resolve(String(p)).replace(/\\/g,'/'));};
for(const k of ['readFileSync','openSync','readdirSync','createReadStream','copyFileSync','readFile','open'])
{const o=fs[k];fs[k]=function(p,...a){n(p);return o.call(this,p,...a);};}
const w=fs.writeFileSync;process.on('exit',()=>w(process.env.OPENS+'/'+process.pid+'.txt',[...s,...Object.keys(require.cache).map(f=>f.replace(/\\/g,'/'))].join('\n')+'\n'));
