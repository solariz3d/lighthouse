const T='C:/consonance-scratch/e-d801-dishes/';let t=Date.now();const s=()=>((Date.now()-t)/1000).toFixed(1)+' s';
const {openedLand}=require(T+'app/test/landfile.js');const {mouthsHere}=require(T+'app/home/world/outside/ground.js');const land=openedLand(mouthsHere());console.log('land open',s());t=Date.now();
const C=require(T+'tools/land/clear.cjs');console.log('module',s());t=Date.now();console.log(C.looked(),s());t=Date.now();const r=C.clear(land.at);console.log('clear',s(),'rows',r.length);
const g={};for(const q of r){const k=q.what+' | '+q.way;(g[k]??=[]).push(q)}
for(const k in g){const l=g[k],m=l.map(q=>q.metre),d=l.map(q=>q.deep).sort((a,b)=>a-b);console.log(k,'| rows',l.length,'| metre',Math.min(...m).toFixed(0),'to',Math.max(...m).toFixed(0),'| deepest',l[0].deep.toFixed(2),'median',d[d.length>>1].toFixed(2),'at',l[0].metre.toFixed(0),l[0].x.toFixed(0),l[0].z.toFixed(0))}
const D=require(T+'app/home/world/outside/drift_line.js');let n=0,c=0;for(const W of D.WAYS)for(const [x,z] of W.p){n++;if(land.at(x,z)-D.topOf(W,x,z)>.05)c++}console.log('drift middle points',c,'of',n);
