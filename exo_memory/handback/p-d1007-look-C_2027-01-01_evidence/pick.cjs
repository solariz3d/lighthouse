// RULE, written before any picture was opened: from ranking.json (walls not blocked), leave out the 23 named in the packet, sort by wall number,
// take every floor(n/20)th beginning at half a step. Each wall is seen in the picture the first judge named first as "best".
const fs=require('fs'),T='Z:/consonance/lib-tour-0101/',R=JSON.parse(fs.readFileSync(T+'ranking.json')),by=Object.fromEntries(R.map(r=>[r.wall,r]));
const sets={worst:'w060 w106 w012 w254 w305 w017 w289 w290 w124',ribbed:'w222 w214 w116 w080 w152 w098',good:'w089 w198 w280 w149 w150 w157 w283 w046'};
const out=[],named=new Set();for(const [s,l] of Object.entries(sets))for(const w of l.split(' ')){named.add(w);out.push([s,w]);}
const rest=R.map(r=>r.wall).filter(w=>!named.has(w)).sort(),step=Math.floor(rest.length/20);for(let i=0;i<20;i++)out.push(['drawn',rest[Math.floor(step/2)+i*step]]);
const E=JSON.parse(fs.readFileSync('Z:/consonance/b-d1007/eyes_same_aim.json')),eyes={},list=[];
for(const [set,w] of out){const r=by[w];if(!r)throw Error('no row '+w);const pic=r.best.split(',')[0].trim(),f=`${T}hub/noon${r.g}/noon_${pic}.jpg`;if(!fs.existsSync(f)||!E[pic])throw Error('missing '+pic);eyes[pic]=E[pic];list.push({set,wall:w,pic,g:r.g,was:r.score,before:f});}
fs.writeFileSync('Z:/consonance/c-d1007/look/list.json',JSON.stringify(list,null,1));fs.writeFileSync('Z:/consonance/c-d1007/look/eyes.json',JSON.stringify(eyes,null,1));
console.log(rest.length,'left, step',step);for(const s of ['worst','ribbed','good','drawn'])console.log(s,list.filter(l=>l.set===s).map(l=>l.pic+':'+l.was).join(' '));
