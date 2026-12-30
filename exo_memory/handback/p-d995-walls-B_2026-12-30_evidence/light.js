// the push across the four wheels give by slide, at light press; beside what the hands' PUSH says
const D='C:/consonance-scratch/b-d994/driver/real/';const {lua,steer,grip}=require(D+'hands_lua.js');const fs=require('fs');
const C='Z:/consonance/a-d994/road/cf/cars/a_d994_cf/data';const val=x=>Array.isArray(x)?`{${x.map(val).join(',')}}`:String(x);
const T='{grip=0.829,nose=37,hold=1.117,peak=0.089,fin=0.019,arm=0.523,home=0.177,damp=1.066}';
(async()=>{const head=steer(C)+'\nGRIP='+val(grip(C))+'\n'+fs.readFileSync(D+'hands_wheels.lua','utf8')+`
Hands=(function() ${fs.readFileSync(D+'t180_hands.lua','utf8')} end)()
local out={}
for _,q in ipairs({{3,44},{0,44},{6,44},{10,44},{-3,64},{3,64},{10,64},{0,80},{10,80},{3,35},{10,35}}) do local p,v=q[1],q[2]; local down=0.0024*v*v; local r={}
 for _,d in ipairs({2,4,6,8,10,13,16,20,25,30,34,40}) do local W=Wheeled(${T},{cap=40,rate=200}); W.load={[0]=p+down,p+down,p+down,p+down}; W.down=down; local s=math.rad(d); local q,push=0,0
  for _=1,700 do local a,turn=W:step(0.003,q,1,s,push/v,p,v,1); push=a; q=math.max(-1,math.min(1,q+0.0009*turn)) end
  r[#r+1]=string.format('[%d,%.1f,%.1f,%.2f]',d,push,Hands.push(Hands.SET.PUSH,s,math.max(1,p),v),q) end
 out[#out+1]=string.format('{"p":%d,"v":%d,"load":%.1f,"r":[%s]}',p,v,p+down,table.concat(r,',')) end
return '['..table.concat(out,',')..']'`;
for(const x of await lua([],head)){console.log(`press ${x.p} at ${(x.v*3.6).toFixed(0)} km/h, load ${x.load}`);console.log('  slide '+x.r.map(a=>String(a[0]).padStart(6)).join(''));console.log('  tyres '+x.r.map(a=>a[1].toFixed(1).padStart(6)).join(''));console.log('  hands '+x.r.map(a=>a[2].toFixed(1).padStart(6)).join(''));console.log('  stick '+x.r.map(a=>a[3].toFixed(2).padStart(6)).join(''))}
})().catch(e=>{console.error(e);process.exit(1)});
