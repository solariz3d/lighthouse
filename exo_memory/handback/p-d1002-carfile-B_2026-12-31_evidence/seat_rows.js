// node seat_rows.js <out folder> <record.tsv..> : the network seat's own record (first column no) as the 16-column rows of the fit, 50 a second, from what the seat measured itself:
// The header names some columns twice (nose: measured, then in the page's units): the first is the measured one
// speed, nose, turning, wheel loads, lean. Its place is written to 5 cm, too coarse to take a push from. Evened out over the same 0.13 s as fit.js does. The stick is the one pressed 0.075 s before
const F=require('./driver/one/fit.js'),{friction}=require('./driver/one/car.js'),fs=require('fs'),path=require('path'),G=9.81,H=.012,DT=.02
const track=f=>/saku/i.test(f)?'sakura_speedway__':/centri/i.test(f)?'centrifuge__':'thunderhead_raceway__no_dogbowls'
// value and slope in the middle of the points (a parabola through them)
function para(T,X){let s=[0,0,0,0,0],a=0,b=0,c=0;for(let i=0;i<T.length;i++){const t=T[i];let q=1;for(let k=0;k<5;k++){s[k]+=q;q*=t}a+=X[i];b+=X[i]*t;c+=X[i]*t*t}
 const [s0,s1,s2,s3,s4]=s,d=s0*(s2*s4-s3*s3)-s1*(s1*s4-s3*s2)+s2*(s1*s3-s2*s2);return [(a*(s2*s4-s3*s3)-s1*(b*s4-s3*c)+s2*(b*s3-s2*c))/d,(s0*(b*s4-c*s3)-a*(s1*s4-s3*s2)+s2*(s1*c-b*s2))/d]}
function rows(file){const L=fs.readFileSync(file,'utf8').split(/\r?\n/).filter(Boolean),h=L[0].split('\t'),c=Object.fromEntries(h.map((k,i)=>[k,i]).reverse()),A=L.slice(1).map(l=>l.split('\t').map(Number));
 const M=A.map((r,i)=>{let n=r[c.nose];if(Number.isFinite(n))n-=2*Math.PI*Math.round(n/2/Math.PI);const v=r[c.v],w=(r[c.load0]+r[c.load1]+r[c.load2]+r[c.load3])/850,cn=Math.cos(n),sn=Math.sin(n),f=r[c.nose_y],l=r[c.left_y]
  return {n,v,yaw:r[c.yaw],press:w-.17*v-.0009*v*v,w,side:-G*(cn*l+sn*f),slope:-G*(cn*f-sn*l),row:r[c.row],ok:r[c.phase]===1&&w>5&&[n,v,w,f,l,r[c.yaw]].every(Number.isFinite)}})
 const R=[],W=5;for(let t=.075+W*H;t<(A.length-W-2)*H;t+=DT){const m=Math.round(t/H),Z=[],T=[];for(let i=m-W;i<=m+W;i++){Z.push(M[i]);T.push(i*H-t)}if(Z.some(z=>!z||!Number.isFinite(z.n)||!Number.isFinite(z.v)||!Number.isFinite(z.w))||!(M[m].v>5)||Z.some(z=>Math.abs(z.n)>1.5)){R.push(null);continue}
  const q=k=>para(T,Z.map(z=>z[k])),n=q('n'),v=q('v'),yaw=q('yaw'),a=A[m],j=(t-.075)/H,j0=Math.floor(j),stick=A[j0][c.p_stick]+(A[j0+1][c.p_stick]-A[j0][c.p_stick])*(j-j0),jump=Z.some((z,i)=>i&&Math.abs(z.row-Z[i-1].row)>9&&Math.abs(z.row-Z[i-1].row)<3000)
  R.push([t,v[0],n[0],n[1],yaw[0]-n[1],v[1],q('press')[0],q('side')[0],q('slope')[0],stick,a[c.p_gas],a[c.p_brake],a[c.burner]>.5?1:0,a[c.gear],0,!jump&&Z.every(z=>z.ok)?1:0].map(x=>+x.toFixed(5)))}
 const e=[];A.forEach((r,i)=>{const z=M[i];if(i%7||!z.ok||z.v<40)return;const k=G*15/(4049/3),p=k*r[c.push_side],o=k/3*r[c.push_along];e.push([z.v*(z.yaw),p*Math.cos(z.n)+o*Math.sin(z.n)+z.side])});return {R,e}}
const [out,...files]=process.argv.slice(2),TR='G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks'
for(const f of files){const {R,e}=rows(f),name=path.basename(f,'.tsv'),good=R.filter(r=>r&&r[15]);fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({name,track:track(f),who:'ours',grip:friction(TR,track(f)),lost:0,cols:F.COLS,R}))
 const D={name,track:track(f),who:'ours',grip:friction(TR,track(f)),R},S=F.stretches(D,8),d=e.map(x=>x[0]-x[1]).sort((a,b)=>a-b),big=e.filter(x=>Math.abs(x[1])>20).map(x=>x[0]/x[1]).sort((a,b)=>a-b)
 const o=F.sumsOf(require('./driver/one/car.js').load('C:/consonance-scratch/lib-swarm3-1231/9/rot/2.json').file)
 console.log(name,'rows',good.length,'stretches',S.length,'| turning x speed over push, middle',big[big.length>>1]?.toFixed(2),'| old file misses',(F.score(S,o)).toFixed(3),F.misses(S,o.T,o.L).map(m=>`${m.after}s nose ${m.nose.map(x=>x.toFixed(1)).join('/')} aside ${m.aside.map(x=>x.toFixed(2)).join('/')} speed ${m.speed.map(x=>x.toFixed(1)).join('/')}`).join(' ; '))}
