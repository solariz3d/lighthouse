local H,F,V=require('t180_hands'),require('t180_feet'),require('t180_speeds')
local sp=V.new(DATA) DATA.road=H.road(LINE,UP)
local R=DATA.road
local line={n=R.n,x={},y={},z={},air={}} do local i=0 for l in LINE:gmatch('[^\n]+') do local c={} for f in l:gmatch('[^,]+') do c[#c+1]=tonumber(f) end if #c>=4 then line.x[i],line.y[i],line.z[i],line.air[i]=c[2],c[3],c[4],c[8] or 0 i=i+1 end end line.n=i end
local S,row={},nil
for l in ROWS:gmatch('[^\n]+') do local c={} for f in l:gmatch('%S+') do c[#c+1]=tonumber(f) end
  local best,at=1e18 local a,b=0,line.n-1 if row then a,b=row-10,row+60 end
  for i=a,b do local k=i%line.n local x,y,z=line.x[k]-c[3],line.y[k]-c[4],line.z[k]-c[5] local d=x*x+y*y+z*z if d<best then best,at=d,k end end
  row=at local u,v=(at-1)%line.n,(at+1)%line.n local dx,dy,dz=line.x[v]-line.x[u],line.y[v]-line.y[u],line.z[v]-line.z[u] local h=math.sqrt(dx*dx+dy*dy+dz*dz)
  local fr=((c[3]-line.x[at])*dx+(c[4]-line.y[at])*dy+(c[5]-line.z[at])*dz)/h/(h/2) fr=math.max(-.5,math.min(.5,fr))
  local up,fw,ve={x=c[12],y=c[13],z=c[14]},{x=c[9],y=c[10],z=c[11]},{x=c[6],y=c[7],z=c[8]}
  local sd={x=up.y*fw.z-up.z*fw.y,y=up.z*fw.x-up.x*fw.z,z=up.x*fw.y-up.y*fw.x}
  local load,g={[0]=c[16],c[17],c[18],c[19]},0 for i=0,3 do if load[i]>0 then g=g+1 end end
  S[#S+1]={dt=c[2],t=c[1],v=math.sqrt(ve.x^2+ve.y^2+ve.z^2),vel=ve,pos={x=c[3],y=c[4],z=c[5]},fwd=fw,side=sd,up=up,yaw=c[15],slide=math.atan2(ve.x*sd.x+ve.y*sd.y+ve.z*sd.z,ve.x*fw.x+ve.y*fw.y+ve.z*fw.z),load=load,ground=g,air=g==0,rpm=c[20],gear=c[21],clutch=1,boost=BOOST,turbine=c[22],burnerNow=c[23],heatCore=c[24],heatFrame=c[25],row=(at+fr)%line.n,off=0,ax=0,ay=1,az=0,stickLast=c[26],gasP=c[27],brakeP=c[28],stickRange=180,isStarted=true}
end
local function coach() local w={line=line,n=line.n,phase='ground',turn=0,speed=function(r) return sp:speed(r) end}
  LASTW=w local h,f,o=H.new(DATA),F.new(DATA),{stick=0,gas=0,brake=0,clutch=1,gear=1,burner=false} if h.reset then h:reset() end
  local last return function(s) if TELL and last then h.stick=last.stickLast if FEET==1 then f.gas,f.brake=last.gasP,last.brakeP end end last=s w.phase='ground' h:update(s,w,o) f:update(s,w,o) return o,h,f end end
local out,run={},{} local c=coach()
for i,s in ipairs(S) do local o=c(s) run[i]={o.stick,o.gas,o.brake,o.burner and 1 or 0,o.gear} out[i]=string.format('[%.4f,%.4f,%.3f,%.3f,%d,%d,%.4f,%.4f,%.3f,%.4f,%.2f]',s.t,o.stick,o.gas,o.brake,o.burner and 1 or 0,o.gear,s.slide,s.yaw,sp:speed(s.row)*3.6,LASTW.turn or 0,s.row) end
local AT={0,0.05,0.1,0.2,0.35,0.5,1,2} local sum={} for k=1,#AT do sum[k]={n=0,st={},g=0,b=0,u=0,ge=0} end
local t0=S[1].t+2 local i=1
while i<#S do if S[i].t>=t0 then t0=t0+0.9 local d=coach() local k,j=1,i
  while j<=#S and k<=#AT do local o=d(S[j]) if S[j].t-S[i].t>=AT[k] then local a,r=sum[k],run[j] a.n=a.n+1 a.st[#a.st+1]=math.abs(o.stick-r[1]) a.g=a.g+math.abs(o.gas-r[2]) a.b=a.b+math.abs(o.brake-r[3]) a.u=a.u+math.abs((o.burner and 1 or 0)-r[4]) a.ge=a.ge+(o.gear~=r[5] and 1 or 0) k=k+1 end j=j+1 end end i=i+1 end
local cold={} for k,a in ipairs(sum) do if a.n>0 then table.sort(a.st) local s=0 for _,x in ipairs(a.st) do s=s+x end cold[#cold+1]=string.format('{"s":%g,"n":%d,"stick":%.5f,"s90":%.5f,"gas":%.5f,"brake":%.5f,"burn":%.5f,"gear":%.5f}',AT[k],a.n,s/a.n,a.st[math.max(1,math.floor(a.n*0.9))],a.g/a.n,a.b/a.n,a.u/a.n,a.ge/a.n) end end
return '{"run":['..table.concat(out,',')..'],"cold":['..table.concat(cold,',')..']}'
