// blind.cjs <out name> <walls, commas> <repeats> <version=dir> [<version=dir> ...]: every wall in every version, mixed, and some pictures twice; each reader an order of his own. The key stays with me.
const fs=require('fs'),crypto=require('crypto'),[,,name,walls,rep,...vs]=process.argv,D='Z:/consonance/c-d1007/ribs/',L=JSON.parse(fs.readFileSync('Z:/consonance/c-d1007/look/list.json')),key={};
const V=vs.map(v=>v.split('=')),W=walls.split(',').map(w=>{const l=L.find(l=>l.wall===w);if(!l)throw Error('no wall '+w);return l;});
const all=W.flatMap(l=>V.map(([side,dir])=>{const f=dir==='before'?l.before:`${dir}/noon_${l.pic}.jpg`;if(!fs.existsSync(f))throw Error('no '+f);return{wall:l.wall,set:l.set,side,f};}));
const mix=o=>{for(let i=o.length-1;i>0;i--){const j=crypto.randomInt(i+1);[o[i],o[j]]=[o[j],o[i]];}return o;};
const twice=mix([...all]).slice(0,+rep).map(x=>({...x,again:1}));   // the same ten for both readers
for(const [who,dir] of [['r1',`Z:/consonance/walls-${name}-one`],['r2',`Z:/consonance/walls-${name}-two`]]){if(fs.existsSync(dir))throw Error(dir+' is there already');fs.mkdirSync(dir,{recursive:true});let o,n=0;do{o=mix([...all,...twice]);if(++n>1e5)throw Error('no order');}while(twice.some(t=>Math.abs(o.findIndex(x=>x.wall===t.wall&&x.side===t.side&&!x.again)-o.indexOf(t))<6));
 key[who]={};const t=new Date();o.forEach((x,i)=>{const p='p'+String(i+1).padStart(2,'0');fs.writeFileSync(`${dir}/${p}.jpg`,fs.readFileSync(x.f));fs.utimesSync(`${dir}/${p}.jpg`,t,t);key[who][p]={wall:x.wall,set:x.set,side:x.side,again:x.again||0};});}
fs.writeFileSync(D+`key_${name}.json`,JSON.stringify(key,null,1));console.log(all.length+twice.length,'pictures each');
