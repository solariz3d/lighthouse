local function t(p) local f=assert(io.open(p,'rb')) local s=f:read('*a') f:close() return s end
local M=assert(loadstring(t('Z:/consonance/b-d1002/shift/feet_new.lua')))() local d={} for _,k in ipairs({'engine.ini','drivetrain.ini','brakes.ini','car.ini','tyres.ini','power.lut'}) do d[k]=t('Z:/consonance/b-d1002/car/e_d902_np1/car/cars/e_d902_np1/data/'..k) end
M.LOCK_S=M.NONE_S local f=M.new(d) local out,worst={},{0} f:reset() local n,few=0,0
for g=1,4 do for rpm=6000,9100,100 do for left=0.8,4,0.1 do local v=rpm*f:perRev(g) local lip=v*left local s={v=v,boost=1.0}
 if rpm*f:perRev(g)/f:perRev(g+1)>M.MUST_RPM then n=n+1 local a,b=f:reach(s,lip,g,0),f:reach(s,lip,g,nil) if a>b+M.GAIN then few=few+1 end if a-b>worst[1] then worst={a-b,g,rpm,left,v*3.6,a*3.6,b*3.6} end end end end end
return string.format('of %d run-ups the early change brings over %.1f m/s in %d; most %.2f m/s: gear %d, %d rpm, %.1f s before the lip, %.0f km/h, at the lip %.0f against %.0f km/h',n,M.GAIN,few,unpack(worst))
