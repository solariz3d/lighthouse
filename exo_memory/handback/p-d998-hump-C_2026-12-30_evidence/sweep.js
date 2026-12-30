// the wheels over the raw road at one steady speed: s with two or fewer wheels' worth carrying (g<0.5), spells, hardest blow, press left between
const D='C:/consonance-scratch/c-d994/driver/real/',S=require(D+'speeds.js'),RI=require(D+'ride.js');
const L='Z:/consonance/e-d997/whole/th80o/line/',T='thunderhead_raceway__no_dogbowls',data='Z:/consonance/e-d995/whole/th/cars/e_d995_th/data';
const text=f=>require('fs').readFileSync(f,'utf8');const R=S.road(L+'t180_profile_'+T+'.csv',L+'t180_up_'+T+'.csv');
const M=require('C:/consonance-scratch/c-d994/driver/race/room.js').readMesh('Z:/consonance/p-d987/builder','G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway','no_dogbowls');
const E=RI.ground(R,M),W=RI.springs(data);module.exports={R,E,W,RI,M,S};
if(require.main===module){console.log("springs",JSON.stringify(W),'no road',E.lost);const V=[110,140,170,200,230,260,300,340,380,420],Z={};for(const v of V)Z[v]=RI.ride(E,W,()=>v/3.6,.14);
for(const p of [1707,1826,2227,2276,4340,5538,5819,8512,8603,8883]){console.log('\nrow',p,' km/h: s light, spells, most g, median g, over rows -25..+60');for(const v of V){let s=0,n=0,on=false;const g=[];for(let k=p-25;k<=p+60;k++){const l=Z[v][k];g.push(l.g);if(l.g<.5){s+=1/(v/3.6);if(!on)n++;on=true}else on=false}const m=Math.max(...g);g.sort((a,b)=>a-b);console.log(String(v).padStart(5),s.toFixed(2),n,m.toFixed(0).padStart(4),g[g.length>>1].toFixed(1).padStart(5))}}}
