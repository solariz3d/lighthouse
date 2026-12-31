// one run's record read once into a small file, so later questions are quick: node cache.cjs <run> <out.json> ; per moment: t row lap km/h off across slide turn press asked push stick gas brake gear loads(4, N) in(edge m, from the reader)
const W='C:/consonance-scratch/e-d994/driver/real/',fs=require('fs'),{drive}=require(W+'hands_game.js'),{road}=require(W+'hands_laps.js'),{record}=require(W+'real_record.js'),{edges}=require(W+'real_lapread.js');
const [run,out]=process.argv.slice(2),R=record(run),X=road(R.files.profile,R.files.up);let c=null;const ld=new Map();
for(const f of fs.readdirSync(run+'/rec').filter(f=>/^rec_/.test(f)).sort())for(const l of fs.readFileSync(run+'/rec/'+f,'utf8').split('\n')){const p=l.split('\t');if(p[0]==='H'&&p[1]==='cols_S')c=p[2].split(',');if(p[0]==='A'&&p[2]==='1'&&c)ld.set(+p[1],[0,1,2,3].map(i=>+(+p[1+c.indexOf("lk"+i)]).toFixed(3)))}
let E=[];try{E=edges(R,run,'C:/Users/nname/Downloads/t180-fresh').map(e=>[e.s.t,e.in,e.left?1:0])}catch(e){console.error(run,'edges not read:',e.message)}
let lap=1,pk=-1;const r=(x,d)=>+x.toFixed(d),A=[];
for(const s of drive(run,X,{from:R.T0+3})){if(!s.ok)continue;if(pk>=0&&s.k<pk-3000)lap++;pk=s.k;A.push([r(s.t-R.T0,3),s.k,lap,r(s.kmh,1),r(s.off,2),r(s.v*Math.sin(s.head),2),r(s.slide*57.2958,1),r(s.yaw,2),r(s.press,1),r(s.v*s.v*X.BEND[s.k]+9.81*X.E[s.k][1],1),r(s.push,1),r(s.stick,3),r(s.gas,2),r(s.brake,2),s.gear,ld.get(s.t)||null])}
fs.writeFileSync(out,JSON.stringify({run,A,E}));console.log(out,A.length,E.length);
