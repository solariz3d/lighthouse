// the sum held against the touches of the game: node hold.js <th|cf|cw>
process.env.NO_COLOR='1';const fs=require('fs'),D='C:/consonance-scratch/c-d994/driver/';const n=process.argv[2],c=require('Z:/consonance/b-d998/cars.js')[n];
const {road}=require(D+'real/speeds.js'),{ground,springs,ride}=require(D+'real/ride.js'),C=require(D+'lines/clear.js');
const t0=Date.now(),R=road(c.line,c.up),M=require(D+'race/room.js').readMesh(c.tree,c.track,c.layout),E=ground(R,M),Q=C.under(E,M),s=springs(c.car);console.log(n,'read',Date.now()-t0,'ms, base',s.base);
const G0=JSON.parse(fs.readFileSync(`Z:/consonance/b-d998/rec_${n}.json`)),cnt={};G0.forEach(g=>cnt[g.lap]=(cnt[g.lap]||0)+1);const LP=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],G=G0.filter(x=>x.lap===LP),H=JSON.parse(fs.readFileSync(`Z:/consonance/b-d998/hits_${n}.json`)).filter(g=>g.flag);
const V=new Array(E.length).fill(0);for(const g of G)V[g.k]=g.v;for(let k=1;k<V.length;k++)if(!V[k])V[k]=V[k-1]||60;
const L=ride(E,s,k=>V[k],0.17),S=E.map((r,k)=>r.air?null:C.stands(E,Q,k,s.base)),hit=new Set();H.forEach(h=>{for(let d=-6;d<=6;d++)hit.add(h.k+d)});
for(const way of ['line','ride']){const rm=E.map((r,k)=>S[k]&&S[k].length?C.room(r,S[k],V[k],way==='ride'?L[k].g:undefined):9);
const q=(a,f)=>a.sort((x,y)=>x-y)[Math.floor(a.length*f)];const at=H.map(h=>{let m=9;for(let d=-6;d<=6;d++)m=Math.min(m,rm[(h.k+d+E.length)%E.length]);return m}),no=rm.filter((x,k)=>x<9&&!hit.has(k)&&k>100);
console.log(way,'at touches',at.map(x=>x.toFixed(2)).join(' '),'| elsewhere 0.1% 1% 10% 50%',[.001,.01,.1,.5].map(f=>q(no,f).toFixed(2)).join(' '));
for(const lim of [0,.03,.05,.08,.1]){let g=0,on=false;rm.forEach((x,k)=>{const b=x<lim&&!hit.has(k)&&k>100;if(b&&!on)g++;on=b});console.log('  limit',lim,'touches found',at.filter(x=>x<lim).length+'/'+at.length,'false places',g,'rows',no.filter(x=>x<lim).length)}}
if(n==='cw')console.log(H.map(h=>h.k+':'+(h.v|0)).join(' '));
