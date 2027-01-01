// places.cjs <folder of game drives> <pattern>: every pass of the two places in the game: speed on the way in, most nose, least room, through or not
const fs=require('fs'),rl=require('readline');const [dir,pat]=process.argv.slice(2),E={};for(const l of fs.readFileSync('Z:/consonance/c-d1011/out/t_parent.tsv','utf8').trim().split('\n').slice(1)){const v=l.split('\t').map(Number),k=Math.round(v[3]/10);E[k]??=[v[7]+v[11],v[7]-v[12]]}
const W=[[4400,4750],[7400,7750]]
;(async()=>{const fl=fs.readdirSync(dir).filter(f=>f.endsWith('.tsv')&&new RegExp(pat).test(f));const out=[]
for(const f of fl){const r=rl.createInterface({input:fs.createReadStream(dir+'/'+f)});let I,cur=[null,null],last=-1,lt=0
 for await(const l of r){const v=l.split('\t');if(!I){I={};v.forEach((k,i)=>I[k]??=i);if(I.row===undefined||I.v===undefined)break;continue}
  const q=+v[I.row],s=+v[I.v]*3.6,n=Math.abs(+v[I.nose]*57.3),e=E[Math.round(q/10)],m=e?Math.min(e[0]-v[I.d],v[I.d]-e[1]):99
  W.forEach(([a,b],k)=>{if(q>=a&&q<b){const c=cur[k]??={f:f.replace('.tsv',''),k,in:0,v0:s,mid:0,n:0,r:99,to:q};if(c.in===0&&q<a+30)c.in=1;if(!c.mid&&q>=a+100)c.mid=s;c.n=Math.max(c.n,n);c.r=Math.min(c.r,m);c.to=Math.max(c.to,q);c.at=+v[0]}
   else if(cur[k]){if(cur[k].in){cur[k].ok=q>=b&&q<b+60;if(q>=b&&q<b+60||Math.abs(q-cur[k].to)>60)(out.push(cur[k]),cur[k]=null)}else cur[k]=null}})}
 cur.forEach(c=>{if(c&&c.in){c.ok=false;out.push(c)}})}
for(const k of[0,1]){console.log('== '+W[k].join('-'));for(const c of out.filter(c=>c.k===k))console.log(c.f.padEnd(26),c.ok?'through':'LOST at '+c.to.toFixed(0),`in ${c.v0.toFixed(0)}, 100 m on ${c.mid.toFixed(0)} km/h, nose ${c.n.toFixed(0)}, room ${c.r.toFixed(1)}`)}
})()
