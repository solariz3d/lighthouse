// can the override be told from the boost byte? learnt on the first half of the common minutes, tried on the second
const R=require('./rd.cjs');const H='C:/consonance-scratch/lib-s125/his_1230/';const x=R.read(H+'AC_301226-044656_O_ohyeah2389_t180_mach6_thunderhead_raceway_no_dogbowls.acreplay');const rec=R.rec(H+'2026-12-30_044329_thunderhead_raceway.tsv');const[m,off]=R.lay(x,rec);
const fr=[];let k=0;for(let i=40;i<x.N-40;i++){const t=i*x.dt+off;while(k+1<rec.length&&rec[k+1].t<=t)k++;if(!rec[k]||Math.abs(rec[k].t-t)>.1||rec[k].kmh<40)continue;fr.push([i,rec[k].btn&32?1:0])}
const s=(a,f)=>{let tp=0,fp=0,fn=0,tn=0;for(const[i,y]of a){const p=f(i);p?y?tp++:fp++:y?fn++:tn++}return`right ${(100*(tp+tn)/a.length).toFixed(1)}%  of presses found ${(100*tp/(tp+fn)).toFixed(1)}%  true when named ${(100*tp/(tp+fp)).toFixed(1)}%`};
const h=fr.length>>1,A=fr.slice(0,h),Z=fr.slice(h);console.log('frames',fr.length,'pressed',fr.reduce((q,p)=>q+p[1],0));
for(const th of[72,73,74])for(const g of[0,1,2,3,4,5,6]){const f=i=>x.boost[i+g]>=th;console.log('byte>='+th,'looked at',g,'frames later | first half',s(A,f),'| second',s(Z,f))}
const hist={};for(const[i,y]of fr){(hist[x.boost[i+3]]=hist[x.boost[i+3]]||[0,0])[y]++}console.log(Object.entries(hist).map(([b,c])=>b+':'+c).join('  '));
