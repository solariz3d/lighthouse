-- the body alone, along the path the game's car took
local R=Hands.road(LINE,UP); local P={}; for l in HELD:gmatch('[^\n]+') do local q={}; for v in l:gmatch('%S+') do q[#q+1]=tonumber(v) end P[#P+1]=q end
local B,out,dt=nil,{},0.003
local a=P[1]; local function sd(x) local _,q=Apart(R,x) return q end; B=Body(R,a[2]+1,a[3]+sd(a[2]+1),a[4]); local i,t=1,a[1]
while i<#P do while i<#P and P[i+1][1]<=t do i=i+1 end; if i>=#P then break end
  local p,q=P[i],P[i+1]; local f=(t-p[1])/(q[1]-p[1]); local function m(j) return p[j]+(q[j]-p[j])*f end
  if q[1]-p[1]>0.1 then t=q[1]; else
  B:step(dt,m(2)+1,m(3)+sd(m(2)+1),m(5),m(4),m(4)*math.sin(m(6)),m(7),m(6)); t=t+dt
  local n=#out+1; if n%4==0 or true then out[n]=string.format('[%.3f,%.1f,%.1f,%.4f,%.3f,%d]',t,m(2),B.press,B.lean-select(3,Apart(R,m(2)+1)),B.touch,(B.load[0]>0 and 1 or 0)+(B.load[1]>0 and 1 or 0)+(B.load[2]>0 and 1 or 0)+(B.load[3]>0 and 1 or 0)) end end end
return '['..table.concat(out,',')..']'
