// node gather.js <out folder> <drive..> : each drive as the 16-column rows of the fit. A run folder or a player's recording goes the old way (fit.js); the network seat's own
// record (.tsv, first column no) is read here: its nose is laid on its own way, its stick is what was pressed 0.075 s before, as the car's steering has it
const F=require('./driver/one/fit.js'),{friction}=require('./driver/one/car.js'),fs=require('fs'),path=require('path'),S='C:/consonance-scratch/'
const o={tracks:'G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks',builder:S+'d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from/builder'},[out,...files]=process.argv.slice(2)
const X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const h=Math.hypot(...a)||1;return a.map(x=>x/h)}
function seat(f){const L=fs.readFileSync(f,'utf8').split(/\r?\n/),h=L[0].split('\t'),c=Object.fromEntries(h.map((k,i)=>[k,i]).reverse()),R=L.slice(1).filter(Boolean).map(l=>l.split('\t').map(Number)).filter(r=>r.length>=h.length-1&&r[c.phase]===1&&Number.isFinite(r[c.x])&&Number.isFinite(r[c.nose]))
 const A=[];let j=0;for(const r of R){const t=r[c.t];if(A.length&&!(t>A[A.length-1].t))continue;while(j<R.length-1&&R[j+1][c.t]<=t-.075)j++;const a=R[j],b=R[Math.min(j+1,R.length-1)],q=Math.max(0,Math.min(1,(t-.075-a[c.t])/(b[c.t]-a[c.t]||1)))
  A.push({t,pos:[r[c.x],r[c.y],r[c.z]],vel:null,up:null,nose:r[c.nose],stick:a[c.p_stick]+(b[c.p_stick]-a[c.p_stick])*q,gas:r[c.p_gas],brake:r[c.p_brake],over:r[c.burner]>.5?1:0,gear:r[c.gear],v:r[c.v]})}
 A.forEach((s,i)=>{const a=A[Math.max(0,i-3)].pos,b=A[Math.min(A.length-1,i+3)].pos,d=b.map((x,k)=>x-a[k]);s.way=Math.hypot(...d)>.05?unit(d):(i?A[i-1].way:[0,0,1]);s.fwd=s.way});return A}
const track=f=>/saku/i.test(f)?'sakura_speedway__':/centri/i.test(f)?'centrifuge__':'thunderhead_raceway__no_dogbowls'
for(const f of files){const t0=Date.now();let r;if(/\.tsv$/.test(f)&&/^no\t/.test(fs.readFileSync(f,'utf8').slice(0,3))){
  const D=F.lay({track:track(f),who:'ours',A:seat(f)},o);for(const s of D.A){const u=s.u,k=dot(s.way,u),w=unit(s.way.map((x,i)=>x-k*u[i])),l=X(u,w);s.fwd=w.map((x,i)=>x*Math.cos(s.nose)+l[i]*Math.sin(s.nose))}
  const R=F.even(D);r={name:path.basename(f,'.tsv'),track:D.track,who:'ours',grip:friction(o.tracks,D.track),lost:+D.lost.toFixed(3),cols:F.COLS,R:R.map(x=>x&&x.map(y=>+y.toFixed(5)))}}
 else{r=F.gather(f,o);r.name=path.resolve(f).split(path.sep).slice(-2).join('_').replace(/[^\w.-]/g,'_').replace(/\.tsv$/,'')}
 fs.writeFileSync(path.join(out,r.name+'.json'),JSON.stringify(r));console.log(r.name,r.track,r.who,'grip',r.grip,'no road',r.lost,'rows',r.R.filter(Boolean).length,((Date.now()-t0)/1000).toFixed(0)+' s')}
