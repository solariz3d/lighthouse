// the arms side by side over the same roads.  node score.js <arms.json> <seeds> [car] [pace]
// round; cars lost; a wheel over; metres off in the 18 turn-ins where nothing goes light (0 to 0.7 s from the line's 3 degrees) and in the whole lap; the slide's rise there, its most, how far it falls back in the next 0.4 s; the stick's work and the slide's swing on straights
const fs=require('fs'),C=require('./cars.js'),D='C:/consonance-scratch/b-d994/driver/real/',{road}=require(D+'hands_laps.js');
const A=Object.keys(JSON.parse(fs.readFileSync(process.argv[2]))),S=process.argv[3].split(','),car=process.argv[4]||'t84n',pace=process.argv[5]||'0.84',R=road(C.a2.line,C.a2.up),T=JSON.parse(fs.readFileSync('turnins_a2.json')).map(t=>t.k);
const sg={};for(const k of T){let b=0;for(let j=0;j<60;j++)b+=R.BEND[R.w(k+j)];sg[k]=Math.sign(b)}
const straight=new Uint8Array(R.n+2);for(let k=0;k<R.n;k++){let m=0;for(let j=-40;j<=60;j+=4)m=Math.max(m,Math.abs(R.BEND[R.w(k+j)]));straight[k]=m<8e-4?1:0}
const med=(a,p=.5)=>{const s=a.filter(Number.isFinite).sort((x,y)=>x-y);return s.length?s[Math.floor(p*(s.length-1))]:NaN},f=(x,d=2,w=6)=>(Number.isFinite(x)?x.toFixed(d):'-').padStart(w),P={};
for(const a of A){let round=0,lost=0,over=0;const lap=[],l9=[],ti=[],inn=[],rise=[],peak=[],back=[],work=[],swing=[],per={};
 for(const s of S){const O=`out/${a}_${car}_${pace}_${s}`;if(!fs.existsSync(O+'.txt'))continue;const t=fs.readFileSync(O+'.txt','utf8');if(!/ROUND:/.test(t)){console.log('ERR',O,t.slice(0,200));continue}const L=/LEAVES/.test(t);if(L)lost++;else if(/NOT ROUND/.test(t))over++;else round++;
  const off=[];let sw=0,st=0,sn=0;for(let i=0;i<8;i++){const q=JSON.parse(fs.readFileSync(`${O}/part${i}.json`)).filter(x=>x[2]!==99);
   for(let j=1;j<q.length;j++){const x=q[j],p=q[j-1];off.push(Math.abs(x[2]));if(straight[R.w(Math.round(x[1]-1))]){sw+=(x[3]*57.3)**2;st+=Math.abs(x[4]-p[4]);sn+=x[0]-p[0]}}
   for(const k of T){const j0=q.findIndex(x=>x[1]-1>=k);if(j0<8||q[j0][1]-1>k+8)continue;const t0=q[j0][0],w=q.filter(x=>x[0]>=t0&&x[0]<t0+.8);if(w.length<10)continue;const o=w.map(x=>x[2]*sg[k]);ti.push(med(o.map(Math.abs)));inn.push(med(o));(per[k]=per[k]||[]).push(med(o));
    const z=q.filter(x=>x[0]>=t0-.3&&x[0]<t0+1.3).map(x=>[x[0],x[3]*57.3*sg[k]]);const pk=Math.max(...z.map(x=>x[1])),ip=z.findIndex(x=>x[1]>=pk),b=z.findIndex(x=>x[1]>=.9*pk);let c=b;while(c>0&&z[c][1]>3)c--;rise.push(z[b][0]-z[c][0]);peak.push(pk);const after=z.slice(ip).filter(x=>x[0]<z[ip][0]+.4);back.push(pk-Math.min(...after.map(x=>x[1])))}}
  lap.push(med(off));l9.push(med(off,.9));work.push(st/sn);swing.push(Math.sqrt(sw/(sn/((0.003*17)||1))))}
 P[a]=per;console.log(a.padEnd(10),'round',round,'lost',lost,'over',over,'| turn-ins off',f(med(ti)),'9in10',f(med(ti,.9)),'inside',f(med(inn)),'| lap off',f(med(lap)),'9in10',f(med(l9)),'| slide 3->90%',f(med(rise)),'s most',f(med(peak),1),'falls back',f(med(back),1),'| straight: stick/s',f(med(work)),'slide',f(med(swing)))}
console.log('by turn-in, m to the inside, middle road:\n'+'row'.padEnd(10)+T.map(k=>String(k).padStart(6)).join(''));for(const a of A)console.log(a.padEnd(10)+T.map(k=>f(med(P[a][k]||[]),1)).join(''));
