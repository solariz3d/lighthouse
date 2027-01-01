// warm3.cjs: speed as the heat; leave groups out; brake and turning by seconds since the start
const fs=require('fs');const W=require('./warm.cjs');const{S,best,run}=W;const Q=(v,p=.5)=>{v=v.slice().sort((a,b)=>a-b);return v.length?v[Math.round((v.length-1)*p)]:NaN};
S.v=S.time.map(d=>({f:d.f,q:d.q.map(x=>({...x,p:x.o.v/80}))}));
const grp={'hotlap spawn':/^(copy4p?|hhot|him4|khot)$/,'other roads':/^(him4sh|none3c)$/,'grid, the older brains':/^(l0|l0g|l0g2|l1|p53|t3|t3b|t3c)$/,'grid, the newer':/^(own|none3|k|hgrid)$/};
for(const n of['time','v','push x v x sin nose','load x v']){const b=best(S[n]);console.log(n.padEnd(22),'all',b[0].toFixed(4),b[1].map(x=>x.toFixed(3)).join(' '),'| left out, miss with the rule of the others (and with no heat, level 1.01):',Object.entries(grp).map(([g,r])=>{const p=best(S[n].filter(d=>!r.test(d.f)))[1];const t=S[n].filter(d=>r.test(d.f));return g+' '+run(t,...p).toFixed(4)+' ('+run(t,0,0,1.01/W.cu(+(process.env.T0||26))).toFixed(4)+')'}).join(', '))}
const B=[2,6,10,14,20,30,60,200];const row=(n,f)=>console.log(n.padEnd(34),B.slice(1).map((b,i)=>{const v=[];for(const d of S.time)for(const x of d.q)if(x.o.t>=B[i]&&x.o.t<b){const e=f(x.o);if(e!==null)v.push(e)}return(v.length>20?`${Q(v).toFixed(2)}(${v.length})`:'-').padStart(13)}).join(''));
console.log('seconds'.padEnd(34),B.slice(1).map((b,i)=>`${B[i]}-${b}`.padStart(13)).join(''));
row('across / file, nose 8 on',o=>o.load>30&&Math.abs(o.nose)>.14&&Math.abs(o.file_g)>20?Math.abs(o.across/o.file_g):null);
row('brake over .8, nose under 15: game/file',o=>o.brake>.8&&Math.abs(o.nose)<.26&&o.load>20&&o.along_g<-8?o.onward/o.along_g:null);
row('brake .3-.8: game/file',o=>o.brake>.3&&o.brake<=.8&&o.load>20&&o.along_g<-8?o.onward/o.along_g:null);
row('flat foot, nose under 8: game-file',o=>o.gas>.95&&o.burner<.1&&Math.abs(o.nose)<.14&&o.load>20?o.onward-o.along_g:null);
const T=[];for(const f of fs.readdirSync('q_n').filter(f=>f.endsWith('.tsv'))){const L=fs.readFileSync('q_n/'+f,'utf8').trim().split('\n').map(l=>l.split('\t')),h=L.shift();for(const r of L){const o=Object.fromEntries(h.map((k,i)=>[k,+r[i]]));o.miss=(o.yaw-o.yaw_p)/.12;T.push(o)}}
const yr=(n,g)=>console.log(n.padEnd(34),B.slice(1).map((b,i)=>{const v=T.filter(o=>o.t>=B[i]&&o.t<b&&g(o)&&Number.isFinite(o.miss)).map(o=>o.miss);return(v.length>9?`${Q(v).toFixed(2)}(${v.length})`:'-').padStart(13)}).join(''));
yr('turning missing, nose 10-20',o=>o.nose0>=10&&o.nose0<20);yr('turning missing, nose 20-30',o=>o.nose0>=20&&o.nose0<30);yr('turning missing, nose 30 on',o=>o.nose0>=30);yr('the same, stick holds out >.2',o=>o.nose0>=15&&o.works_m*Math.sign(o.nose_m)>.2);
