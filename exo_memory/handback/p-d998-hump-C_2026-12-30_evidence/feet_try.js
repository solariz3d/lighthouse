// the feet module itself over the raw road: four wheels on their springs with the car's own damper; brake and push reach the road only through the load that is there
const fs=require('fs'),path=require('path'),os=require('os'),{execFile}=require('child_process');const{E,W}=require('./sweep.js');const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],n=E.length,w=k=>((k%n)+n)%n;
const D='Z:/consonance/e-d997/whole/th80o/cars/e_d997_th80o/data/',root='C:/consonance-scratch/c-d994',q=s=>'[====[\n'+s+']====]',rd=f=>fs.readFileSync(f,'latin1');
const sp=fs.readFileSync(D+'t180_speeds_thunderhead_raceway__no_dogbowls.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number)),ask=k=>Math.max(.8*sp[w(k)][1],Math.min(sp[w(k)][2],sp[w(k)][1]))/3.6;
function lua(feet,p,v0,flat){const a=p-150,b=p+260,T=[];for(let k=a-5;k<=b+420;k++){const r=E[w(k)];T.push(`{${(dot(r.k,r.U)).toFixed(6)},${(9.81*r.U[1]).toFixed(3)},${(r.h?r.h[0]:0).toFixed(4)},${(r.h?r.h[1]:0).toFixed(4)},${(flat&&k>p-60&&k<p+90?flat/3.6:flat&&k<=p-60?Math.max(ask(k),flat/3.6):ask(k)).toFixed(3)},${(-9.81*r.T[1]).toFixed(3)}}`)}
return `local DATA={ ${['engine.ini','drivetrain.ini','brakes.ini','car.ini','tyres.ini','power.lut'].map(f=>'["'+f+'"]='+q(rd(D+f))).join(',')} }
local Feet=assert(loadstring(${q(rd(feet))},'feet'))() local f=Feet.new(DATA) local T={${T.join(',')}} local A=${a-5}
local function at(r) local k=math.floor(r) local i=k-A+1 return T[math.max(1,math.min(#T,i))],T[math.max(1,math.min(#T,i+1))],r-k end
local function h(r,i) local x,y,u=at(r) return x[2+i]+(y[2+i]-x[2+i])*u end
local X={} for _,d in ipairs{${W.base/2},${-W.base/2}} do for i=1,2 do X[#X+1]={d=d,i=i,z=0,vz=0,u=0,vu=0} end end
local mu,m,dt=${W.hub},${W.mass},1/1500 local ms=m/4-mu local row,v,t=${a},${v0}/3.6,0 local gear,to,toS,rpm=2,nil,0,8000 local o={gas=0,brake=0}
local per={} for g=1,6 do per[g]=f.file[g] end
local tl,nl,run,bl,flips,was,gb,vmin,spd,long=0,0,false,0,0,nil,0,999,{},0
local w={n=nil,phase='ground',speed=function(r) local x,y,u=at(r) return x[5]+(y[5]-x[5])*u end}
while row<${b} do local r=at(row) local on,sum,L=0,0,{}
 for j,x in ipairs(X) do local c=at(row+x.d) local press=c[1]*v*v+c[2] local F=math.max(0,${W.tyre}*(h(row+x.d,x.i)-x.u)) local g=x.u-x.z local dv=x.vu-x.vz local a=math.abs(dv) local dm=a<.2 and 4000*a or 800+1000*(a-.2) if dv<0 then dm=-dm end
  local S=${W.rate}*g+dm if math.abs(g)>.1 then S=S+(g-(g>0 and .1 or -.1))*100000 end x.vz=x.vz+dt*(S/ms-press-.14*v*(ms+mu)/ms) x.vu=x.vu+dt*((F-S)/mu-press) x.z=x.z+dt*x.vz x.u=x.u+dt*x.vu sum=sum+F L[j-1]=F if F>50 then on=on+1 end end
 local free=v/per[gear] if to then toS=toS+dt if toS>.2 then gear=to to=nil end end
 if o.brake>.05 and on<=2 then rpm=math.max(2500,rpm-60000*dt) elseif on==0 then rpm=rpm+((o.gas>.5 and 9400 or free)-rpm)*dt/.1 else rpm=rpm+(free-rpm)*math.min(1,dt/.03) end
 if (math.floor(t/dt)%5)==0 then f:update({dt=dt*5,v=v,row=row,rpm=rpm,gear=to and 0 or gear,boost=.8,slide=.12,ground=on,load=L,heatCore=300,heatFrame=300},w,o) if o.gear and o.gear~=gear and not to and o.gear>=1 then to,toS=o.gear,0 if row>${p} then gb=gb+1 end end end
 local grip=1.05*sum/m local push=(to and 0 or o.gas*(f.full or 20)) push=math.min(push,grip) local br=math.min(o.brake*f.brakes,grip*.9) v=v+dt*(push-br+r[6]-.0004*v*v-1.5) row=row+v*dt t=t+dt
 if row>${p}-20 and row<${p}+90 then if on<=2 then if not run then nl=nl+1 end run=true tl=tl+dt if o.brake>.05 then bl=bl+dt end else run=false end local g=o.gas>.5 if was~=nil and g~=was then flips=flips+1 end was=g vmin=math.min(vmin,v) end
 local k=math.floor(row)-${p} if (k==-10 or k==20 or k==45 or k==90) and not spd[k] then spd[k]=string.format('%d:%.0f/%.0f',k,v*3.6,w.speed(row)*3.6) end end
print(string.format('light %.2f s, %d times | braking while light %.2f s | gas on/off %d | changes of gear %d | km/h there/asked %s %s %s %s',tl,nl,bl,flips,gb,spd[-10] or '',spd[20] or '',spd[45] or '',spd[90] or ''))`}
const go=(feet,p,v0,flat)=>new Promise(ok=>{const f=path.join(os.tmpdir(),'ft_'+process.pid+'_'+Math.random().toString(36).slice(2)+'.lua');fs.writeFileSync(f,lua(feet,p,v0,flat),'latin1');execFile('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',root+'/harness/tools/luarun.ps1',f],{windowsHide:true,maxBuffer:1e7},(e,o,r)=>{fs.unlinkSync(f);ok((o||'').trim()||('FAILED '+(r||e)).slice(0,600))})});
(async()=>{const P=[[1707,300],[1826,255],[2227,225],[4340,360],[5819,200],[8512,250],[8603,215],[8883,230]],J=[];for(const[p,v]of P)for(const[n,f]of[['was','Z:/consonance/c-d998/feet_was.lua'],['now',root+'/driver/real/t180_feet.lua']])J.push([p,n,go(f,p,v)]);if(process.argv[2]==='speeds'){J.length=0;for(const u of [140,150,166,180,195,210,230,250])J.push([2227,'steady '+u,go(root+'/driver/real/t180_feet.lua',2227,u,u)])}for(const[p,n,r]of J)console.log(p,n,await r)})();
