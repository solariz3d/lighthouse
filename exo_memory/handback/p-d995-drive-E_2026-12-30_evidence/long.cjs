// a record of over ten minutes made from the fourth drive: its lap from row 320 on, laid end to end five times, with a tyre line each second
const fs=require('fs'),path=require('path'),S='Z:/consonance/e-d994/drives/whole/runs/E-56-whole-lap',O='Z:/consonance/e-d995/long';
fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O+'/rec',{recursive:true});fs.cpSync(S+'/work/removed/car/data',O+'/work/removed/car/data',{recursive:true});
for(const f of ['run.out','done.json','run.ini','custom_shaders_patch.log'])fs.copyFileSync(S+'/'+f,O+'/'+f);
const {record}=require('C:/consonance-scratch/e-d994/driver/real/real_record.js'),r=record(S),t0=r.T0+r.S.find(s=>s.row>=320).t,t1=r.T0+r.S[r.S.length-1].t,dur=t1-t0+0.01;
let k=0;for(let p=0;p<5;p++)for(const f of fs.readdirSync(S+'/rec').filter(x=>/^rec_/.test(x)).sort()){const out=[];
 for(const l of fs.readFileSync(S+'/rec/'+f,'utf8').split('\n')){if(!l)continue;const c=l.split('\t');if(c[0]==='H'||c[0]==='C'){if(!p)out.push(l);continue;}const t=+c[1];if((p&&t<t0)||(t>t1))continue;c[1]=(t+p*dur).toFixed(3);out.push(c.join('\t'));}
 if(p===4&&f==='rec_0036.tsv')out.push(['E',(t1+4*dur+.1).toFixed(3),-1,'end',0,0,0,0,0,'reason=end_at'].join('\t'));
 const a=out.find(l=>l[0]==='A');if(a)for(let i=0;i<5;i++){const T=+a.split('\t')[1]+i,h=Math.round(80+T/5);out.push(['E',T.toFixed(3),1,'tyres',0,0,0,0,0,`skin=${h},${h+3},${h-5},${h};core=70,71,69,70;blown=${h>250?1:0}`].join('\t'));}
 if(out.length)fs.writeFileSync(`${O}/rec/rec_${String(k++).padStart(4,'0')}.tsv`,out.join('\n')+'\n');}
console.log('seconds',(t1+4*dur).toFixed(0),'chunks',k);
