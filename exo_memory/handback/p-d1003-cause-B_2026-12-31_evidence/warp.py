import numpy as np,sys;sys.path.insert(0,'Z:/consonance/b-d1003');from roadrd import Road
exec(open('Z:/consonance/b-d1003/road.py').read().split("print('the share not")[0])
ID=dict(th='thunderhead_raceway__no_dogbowls',cen='centrifuge',eag='eagleton__eagleton',sak='sakura_speedway');G_={}
# way to the line from the drive: d's change
feat=open('Z:/consonance/b-d1003/feat.py').read()
tm=c('t');k_=c('k');way=np.zeros(len(n));wp=np.zeros(len(n));pr=np.zeros(len(n))
A={}
for k in np.unique(k_):
    m=np.where(k_==k)[0];r=Road(ID[tr[m[0]]]);g=r.at(c('row')[m],c('d')[m]);dd=np.gradient(c('d')[m],tm[m]+np.arange(len(m))*1e-9);way[m]=np.clip(np.convolve(dd,np.ones(7)/7,'same')*g['wide']/c('v')[m],-.6,.6)
    for q in('press','twist','bowl'): A.setdefault(q,np.zeros(len(n)))[m]=g[q]
def warp(z): s,co=np.sin(z),np.cos(z);return (A['bowl']-A['press'])*s*co+A['twist']*(co*co-s*s)
cross=Y['cross']
for nm,h in(('nose+way',n+way),('nose alone',n),('way alone',way),('-nose',-n+way)): 
    x=warp(h);print(nm.ljust(11),'correlation of the road twist under the car with the measured cross load:',{t:round(float(np.corrcoef(x[ok&(tr==t)],cross[ok&(tr==t)])[0,1]),2) for t in ID},'nose>14:',{t:round(float(np.corrcoef(x[(q:=ok&(tr==t)&(abs(n)*D>14))],cross[q])[0,1]),2) for t in ID})
x=warp(n+way);
for t in ID:
    q=ok&(tr==t);co=np.linalg.lstsq(np.c_[one,x][q],cross[q],rcond=None)[0];print(t,'g of cross for a twist of 1/m:',co.round(2),'spread of twist',x[q].std().round(4),'| from the springs: 4 x 108 kN/m x 1.715 x .9 /mass/g =',round(4*108e3*1.715*.9/mass/g,1))
np.savez('Z:/consonance/b-d1003/warp.npz',x=x,way=way)
