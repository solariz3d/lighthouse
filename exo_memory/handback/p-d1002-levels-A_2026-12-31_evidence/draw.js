// node draw.js <folder> <name:label> ... : where each car went on the road in lap_trial.js, by the top's rows -> <folder>/ways.json, and how far apart they are
const fs=require('fs'),S='C:/consonance-scratch/',room=require(S+'a-l420/driver/race/room.js'),L=require(S+'a-l420/driver/real/levels/level.js'),id='thunderhead_raceway__no_dogbowls',[W,...cars]=process.argv.slice(2)
const lineOf=n=>{const d=`${W}/${n}/cars/a_d920_${n}/data/`;return room.readLine(d+`t180_profile_${id}.csv`,d+`t180_up_${id}.csv`)},T=lineOf('top'),N=T.length,M=room.readMesh(S+'d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from/builder','G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway','no_dogbowls'),B=L.beside(T,M)
let last;const LL=T.map(r=>last=r.L||last||[0,0,0])
for(const e of [B.left,B.right])for(let k=0;k<N;k++)if(!(e[k]<25))e[k]=e[(k-1+N)%N]
const out={edge:T.map((r,k)=>[1,-1].map(s=>{const d=s>0?B.left[k]+L.SET.KEEP:-B.right[k]-L.SET.KEEP;return r.p.map((x,j)=>x+LL[k][j]*d)})),air:T.map(r=>+r.air),top:T.map(r=>r.p),left:B.left.map(x=>x+3.5),right:B.right.map(x=>x+3.5),cars:[]}
for(const c of cars){const [n,label]=c.split(':'),R=lineOf(n),q=JSON.parse(fs.readFileSync(`${W}/${n}/trial/rows.json`)),d=new Array(N).fill(null),v=new Array(N).fill(null);let l2;const RL=R.map(r=>l2=r.L||l2||[0,0,0])
 for(const s of q.S){if(!s)continue;const k=((Math.round(s.row)%N)+N)%N,p=R[k].p.map((x,j)=>x+RL[k][j]*s.off);d[k]=p.reduce((a,x,j)=>a+(x-T[k].p[j])*LL[k][j],0);v[k]=s.v*3.6}
 for(let k=0,p=null;k<2*N;k++){if(d[k%N]===null){d[k%N]=p;v[k%N]=v[(k-1+N)%N]}else p=d[k%N]}
 out.cars.push({n,label,lap:q.lap,d,v})}
fs.writeFileSync(W+'/ways.json',JSON.stringify(out));const ground=k=>!out.air[k]
for(let a=0;a<out.cars.length;a++)for(let b=a+1;b<out.cars.length;b++){const x=out.cars[a].d.map((q,k)=>Math.abs(q-out.cars[b].d[k])).filter((_,k)=>ground(k)).sort((p,q)=>p-q),of=m=>(100*x.filter(y=>y>m).length/x.length).toFixed(0);console.log(`${out.cars[a].label} / ${out.cars[b].label}: apart ${x[x.length>>1].toFixed(1)} m in the middle, 9 in 10 under ${x[Math.floor(x.length*.9)].toFixed(1)}, most ${x[x.length-1].toFixed(1)}; over 1 m ${of(1)} %, over 2 m ${of(2)} % of the way`)}
const field=out.cars.map(c=>c.d);let s=0,m=0,w=0;for(let k=0;k<N;k++)if(ground(k)){const x=field.map(d=>d[k]);s+=Math.max(...x)-Math.min(...x);w+=out.left[k]+out.right[k];m++}console.log(`the ${cars.length} together cover ${(s/m).toFixed(1)} m of ${(w/m).toFixed(1)} m of road, mean`)
// straights: most speed of each car, and shaking: how often a lap its sideways way turns back by more than 0.5 m
for(const c of out.cars){let turns=0,ext=c.d[0],dir=1;for(const x of c.d){if(dir>0&&x>ext||dir<0&&x<ext)ext=x;else if(Math.abs(x-ext)>.5){turns++;dir=Math.sign(x-ext);ext=x}}console.log(`${c.label}: ${c.lap.toFixed(1)} s, fastest ${Math.max(...c.v).toFixed(0)} km/h, at the lip ${c.v[5320].toFixed(0)}, sideways turns back ${turns} times`)}
