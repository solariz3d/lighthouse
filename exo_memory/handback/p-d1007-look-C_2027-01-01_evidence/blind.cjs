// blind.cjs: before and after of every wall, mixed; each reader gets an order of his own. The key stays with me.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),L=JSON.parse(fs.readFileSync('Z:/consonance/c-d1007/look/list.json')),key={};
const all=L.flatMap(l=>[['b',l.before],['a',`Z:/consonance/c-d1007/look/after/noon_${l.pic}.jpg`]].map(([side,f])=>{if(!fs.existsSync(f))throw Error('no '+f);return{...l,side,f};}));
for(const [who,dir] of [['r1','Z:/consonance/walls-one'],['r2','Z:/consonance/walls-two']]){if(fs.existsSync(dir))throw Error(dir+' is there already');fs.mkdirSync(dir,{recursive:true});const o=all.map(x=>x);for(let i=o.length-1;i>0;i--){const j=crypto.randomInt(i+1);[o[i],o[j]]=[o[j],o[i]];}
 key[who]={};const t=new Date();o.forEach((x,i)=>{const n='p'+String(i+1).padStart(2,'0');fs.writeFileSync(path.join(dir,n+'.jpg'),fs.readFileSync(x.f));fs.utimesSync(path.join(dir,n+'.jpg'),t,t);key[who][n]={wall:x.wall,pic:x.pic,set:x.set,side:x.side,was:x.was};});}
fs.writeFileSync('Z:/consonance/c-d1007/look/key.json',JSON.stringify(key,null,1));console.log(all.length,'pictures each');
