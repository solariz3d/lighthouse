// where the fourth drive lost time to his lap, by the line's own rows, 500 at a time
const {record}=require('C:/consonance-scratch/e-d994/driver/real/real_record.js'),{road,laps}=require('C:/consonance-scratch/e-d994/driver/real/hands_laps.js');
const r=record('Z:/consonance/e-d994/drives/whole/runs/E-56-whole-lap'),fs=require('fs'),os=require('os'),path=require('path');
const d=fs.mkdtempSync(path.join(os.tmpdir(),'his-'));fs.copyFileSync('C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv',d+'/a.tsv');
const L=laps(d,road(r.files.profile,r.files.up))[0].S.filter(s=>s.k>=0);fs.rmSync(d,{recursive:true});
// his lap: from the line to the line, the first time the row falls back
const cross=[];for(let i=1;i<L.length;i++)if(L[i-1].k>r.n-300&&L[i].k<300)cross.push(i);console.log('his crossings of the line at s',cross.map(i=>L[i].t.toFixed(1)).join(' '));
const pick=cross.length>1?L.slice(cross[0],cross[1]):L;const his=new Map();for(const s of pick)if(!his.has(s.k))his.set(s.k,s.t);
const ours=new Map();for(const s of r.S)if(!ours.has(s.row))ours.set(s.row,s.t);
const near=(m,k)=>{for(let q=0;q<40;q++){if(m.has(k+q))return m.get(k+q);}return NaN;};
const out=[];for(let a=500;a+500<=9600;a+=500){const o=near(ours,a+500)-near(ours,a),h=near(his,a+500)-near(his,a);out.push([a,o,h,o-h]);}
console.log('row | ours s | his s | lost');for(const x of out)console.log(x[0],x.slice(1).map(v=>v.toFixed(1)).join(' '));
console.log('sum lost',out.reduce((m,x)=>m+x[3],0).toFixed(1));
