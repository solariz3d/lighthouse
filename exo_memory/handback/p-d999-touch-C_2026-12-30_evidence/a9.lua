local at,as=TH:see(TH.lips[1]),SK:see(SK.lips[1])
local function st(z,vz,y,vy,p,q) return {z=z,vz=vz,y=y,vy=vy,pitch=p,q=q,thr=jetT.minThrottle,ab=0,shaft=850} end
for _,x in ipairs{{'th drive 1',TH,at,st(18.74,93.82,3.76,17.40,8.07,6.8)},{'th drive 2',TH,at,st(18.74,94.05,3.77,17.43,8.09,6.8)},{'sk drive 4',SK,as,st(15.65,78.16,3.71,15.19,7.96,-4)}} do say('%s: clear %.1f past %.1f nose %.1f into %.1f t %.2f pressed %.2f',x[1],closed(x[2],x[3],x[4],0)) end
