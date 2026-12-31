// whole laps, his and ours, one shape at 100 a second: per lap arrays t,row,v,slide,stick,gas,brake,push(own path across the road),turn,on,off
const fs=require('fs');const P0='C:/consonance-scratch/c-d988-rec/exo_memory/handback/p-d998-hump-C_2026-12-30_evidence/passes.js';
const src=fs.readFileSync(P0,'utf8').replace(/Z:\/consonance\/e-d997\/whole\/drives\//,'Z:/consonance/e-d999/whole/drives/').replace("which=['1-thunderhead','4-three-laps']","which=['1-thunderhead','2-thunderhead-084','3-three-laps']");
fs.writeFileSync(__dirname+'/passes9.js',src);const{his,ours,R}=require('./passes9.js');const{dot,sub}=require('C:/consonance-scratch/c-d994/driver/real/hands_laps.js');
function out(a){const S=a.S.filter(s=>s.k>=0&&s.slide!==undefined),r=[];let lt=-1;for(let i=0;i<S.length;i++){const s=S[i];if(s.t-lt<.0095&&s.t>=lt)continue;lt=s.t;
 let p=i,q=i;while(p>0&&s.t-S[p].t<.04)p--;while(q<S.length-1&&S[q].t-s.t<.04)q++;const dt=S[q].t-S[p].t;if(!(dt>.03&&dt<.2))continue;
 const E=R.E[s.k],acc=dot(sub(S[q].vel,S[p].vel),E)/dt+9.81*E[1];
 r.push([s.t,s.row,s.v*3.6,s.slide,s.stick,s.gas,s.brake,acc,(s.hdg-0),s.ld?s.ld.filter(x=>x>0).length:-1,s.off].map(x=>+(+x).toFixed(3)))}return{name:a.name,r}}
const A=[...ours(),...his()].map(out);fs.writeFileSync(__dirname+'/laps.json',JSON.stringify(A));
for(const a of A)console.log(a.name,a.r.length,a.r.length?`rows ${a.r[0][1]}..${a.r[a.r.length-1][1]} t ${(a.r[a.r.length-1][0]-a.r[0][0]).toFixed(0)}s wheels known ${(100*a.r.filter(x=>x[9]>=0).length/a.r.length).toFixed(0)}%`:'');
