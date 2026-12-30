// how near the road's edge our car and his laps went: node edge.js <from> <to> <step>
const fs=require('fs'),W='C:/consonance-scratch/e-d992/',L='C:/consonance-scratch/l416-base/lines/',id='thunderhead_raceway__no_dogbowls';
const room=require(W+'driver/race/room.js'),H=require(W+'driver/real/hands_laps.js'),{read}=require(W+'driver/real/hands_drive.js');
const R=room.readLine(L+`t180_profile_${id}.csv`,L+`t180_up_${id}.csv`),M=room.readMesh('C:/Users/nname/Downloads/t180-fresh','G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway','no_dogbowls');
const [a,b,s]=process.argv.slice(2).map(Number);
let S=read(fs.readFileSync('Z:/consonance/e-d992/first/runs/E-52-first-drive/custom_shaders_patch.log','utf8')).S.filter(x=>x.t>0);{const k=S.findIndex((x,i)=>i&&x.t<S[i-1].t);if(k>0)S=S.slice(0,k)}
const his=H.laps('C:/consonance-scratch/lib-s125/his_1230',H.road(L+`t180_profile_${id}.csv`,L+`t180_up_${id}.csv`));
console.log('his laps',his.length,'fields',Object.keys(his[0]).join(),Array.isArray(his[0].S)?Object.keys((his[0].S)[0]).join():'');
const near=(A,k,q)=>{let o=null;for(const x of A){const d=Math.abs(q(x)-k);if(d<4&&(!o||d<o.d))o={d,x}}return o&&o.x};
console.log('row bank | road left right (why) | ours off kmh asked slide° | his off@kmh');
for(let k=a;k<=b;k+=s){const r=R[k];if(!r.U||r.air){console.log(k,'air');continue}const c=room.cut(M,r),l=room.walk(c,1),g=room.walk(c,-1),o=near(S,k,x=>x.row);
 const h=his.map(z=>{const x=near(z.S,k,y=>y.row??y.k);return x?`${(+x.off).toFixed(1)}@${(x.kmh??x.v*3.6).toFixed(0)}`:null}).filter(Boolean);
 console.log(k,(Math.atan2(r.L[1],r.U[1])*57.3).toFixed(0),'|',l?l.end.toFixed(1)+' '+l.why:'-',g?g.end.toFixed(1)+' '+g.why:'-','|',o?`${o.off_m} ${o.kmh} ${o.asked_kmh} ${(o.slide*57.3).toFixed(1)}`:'-','|',h.join(' '))}
