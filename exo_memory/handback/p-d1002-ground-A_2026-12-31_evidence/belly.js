// belly.js <tsv..>: how high the car's box stands over the road by its springs and wheel loads, beside the speed it loses beyond a tyre's
const fs=require('fs');const P=[];
for(const f of process.argv.slice(2)){const L=fs.readFileSync(f,'latin1').trim().split('\n').map(l=>l.split('\t')),h=L[0],i=k=>h.indexOf(k);const c={};for(const k of ['t','row','v','phase','gear','nose','foot','pitch','roll','along','h'])c[k]=i(k);const ld=[0,1,2,3].map(j=>i('load'+j)),sp=[0,1,2,3].map(j=>i('spring'+j));
 const R=L.slice(1);for(let n=1;n+2<R.length;n++){const r=R[n],q=R[n+1],v=+r[c.v],dt=+q[c.t]-+r[c.t];if(v<30||dt<.006||dt>.02||+r[c.phase]!==1)continue;
  const least=x=>{const g=ld.map((j,m)=>.395+.057e-3*(+x[c.v]/.395)+.01-(+x[j])/270000-(+x[sp[m]]));const fr=(g[0]+g[1])/2,re=(g[2]+g[3])/2,le=(g[0]+g[2])/2,ri=(g[1]+g[3])/2,mid=(fr+re)/2;return mid-Math.abs(fr-re)/2*1.5/1.715-Math.abs(le-ri)/2*1/.9};
  P.push({f:f.split('/').pop(),row:+r[c.row],v,loss:(v-+q[c.v])/dt/9.81,gap:Math.min(least(r),least(q)),load:ld.reduce((a,j)=>a+ +r[j],0)/850/9.81,sp:Math.max(...sp.map(j=>+r[j]))});}}
const B=[-1,-.05,-.02,0,.02,.04,.06,.08,.1,.15,.5];console.log('box over road m\tdecisions\tloss g: middle\t9 in 10\tshare over 5 g\tshare over 3 g');
for(let b=0;b+1<B.length;b++){const S=P.filter(p=>p.gap>=B[b]&&p.gap<B[b+1]);if(!S.length)continue;const x=S.map(p=>p.loss).sort((a,b)=>a-b);console.log([B[b]+'..'+B[b+1],S.length,x[x.length>>1].toFixed(2),x[Math.floor(x.length*.9)].toFixed(2),(S.filter(p=>p.loss>5).length/S.length).toFixed(3),(S.filter(p=>p.loss>3).length/S.length).toFixed(3)].join('\t'))}
const H=P.filter(p=>p.loss>5);console.log('blows over 5 g',H.length,'with gap under .04:',H.filter(p=>p.gap<.04).length);
console.log(H.slice(0,60).map(p=>`${p.f.slice(7,20)} ${p.row.toFixed(0)} ${(p.v*3.6).toFixed(0)}km/h loss ${p.loss.toFixed(1)} gap ${p.gap.toFixed(3)} load ${p.load.toFixed(1)} spring ${p.sp.toFixed(3)}`).join('\n'));
