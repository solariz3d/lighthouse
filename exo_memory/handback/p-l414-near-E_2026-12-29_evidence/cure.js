// the parts for before and after: only what the script makes, and the places half with it; each with the script as it is and as it is to be. node cure.js [new] : only the new script again
const fs=require('fs'),path=require('path'); const src=fs.readFileSync('C:/consonance-scratch/e-l414-out/halves.js','utf8').split('\n'), cut=src.findIndex(l=>l.startsWith('const drawn='));
const {M,part,models,onlyShapes}=new Function('require',src.slice(1,cut).join('\n').replace("OUT='C:/consonance-scratch/e-l414-out/visit'","OUT='C:/consonance-scratch/e-l414-out/near'")+'\nreturn {M,part,models,onlyShapes};')(require);
const W=require('C:/consonance-scratch/e-l414/src/export/worldlaid.js'),N='C:/consonance-scratch/e-l414-out/near', OPEN=/^(land_|roads|roadside|wild_|rock_and|marks|ring)/, places=models.filter(f=>f!=='ground.kn5'&&!OPEN.test(f));
if(process.argv[2]!=='new')for(const w of ['old','new']){part('made_'+w,[],{withExt:true,edit:onlyShapes});part('both_'+w,places,{withExt:true,vao:true});}
const script=W.scriptOf(W.partsOf(fs.readFileSync(M+'/extension/shapes/shapes.kn5'))); fs.writeFileSync(N+'/shapes.lua',script);
for(const n of ['made_new','both_new'])fs.writeFileSync(N+'/t180b_w_'+n+'/extension/shapes.lua',script);
// is the old one the script of 43e82647, name for name?
const old=fs.readFileSync(M+'/extension/shapes.lua','utf8'),names=s=>/PARTS = \{([^}]*)\}/.exec(s)[1]; console.log('the same names in both:',names(old)===names(script));
// the pass: straight over the middle and on, some 10 m over the middle of what stands there, 100 m a second
const b=fs.readFileSync(M+'/shapes.bin'),n=b.length/56,R=i=>[0,4,8].map(k=>b.readFloatLE(56*i+k)); const P=Array.from({length:n},(_,i)=>R(i));
const line=(a,c)=>{const l=[],L=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let s=0;s<=L;s+=100){const x=a[0]+(c[0]-a[0])*s/L,z=a[1]+(c[1]-a[1])*s/L;const h=P.filter(p=>Math.hypot(p[0]-x,p[2]-z)<200).map(p=>p[1]).sort((u,v)=>u-v);l.push([x,h.length?h[h.length>>1]:-1e9,z]);}
 l.forEach((p,i)=>{if(p[1]<-1e8)p[1]=(l.slice(0,i).reverse().find(q=>q[1]>-1e8)||l.find(q=>q[1]>-1e8))[1];}); return l.map((p,i)=>[Math.round(p[0]),Math.round(10+l.slice(Math.max(0,i-2),i+3).reduce((s,q,_,a)=>s+q[1]/a.length,0)),Math.round(p[2])]);};
const way=line([-1800,-900],[1700,1700]); console.log(way.length*100,'m; heights',way.map(p=>p[1]).join(' '));
const stop=JSON.parse(fs.readFileSync('C:/consonance-scratch/e-l414-out/visit/stops.json')).filter(s=>s.name!=='seat-last');
const stops=[...stop,{name:'pass',way,speed:100,ahead:60},{name:'pass-back',way:[...way].reverse(),speed:100,ahead:60},...stop.map(s=>({...s,name:s.name+'-2'}))];
fs.writeFileSync(N+'/cure_stops.json',JSON.stringify(stops,null,1));
for(const p of ['made_old','made_new','both_old','both_new'])fs.writeFileSync(N+'/one_'+p+'.json',JSON.stringify({parts:[{name:p.replace('_','-'),track:'t180b_w_'+p,stops:'cure_stops.json',hour:12,settle:4,watch:4,'load-limit':180,'tour-limit':260}]},null,1));
