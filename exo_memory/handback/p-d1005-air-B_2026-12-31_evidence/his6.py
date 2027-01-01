# his6.py : his six jumps, which have no wheel loads: in the air from the highest climbing speed to where the fall stops. Nose, the body's turning, and the practice car's own flight (leap.rs's sums) from the same lip
import numpy as np
from jumps import road, TR
Z=np.load('jumps.npz',allow_pickle=True);d=np.degrees;L,E=[(z[2],z[3]) for z in road(TR['thunderhead_raceway'])][0]
for i,(k,n,tr,l) in enumerate(Z['names']):
    if k!='his': continue
    B=Z['j%d'%i];t=B[:,0];vy=B[:,8];s=(B[:,1:4]-L[:3])@L[3:6];near=np.flatnonzero((s>-40)&(s<60));a=near[np.argmax(vy[near])];b=a+int(np.argmax(np.diff(vy[a:])>.5))
    F=B[:,4:7];head=-np.unwrap(np.arctan2(F[:,0],F[:,2]));way=-np.unwrap(np.arctan2(B[:,7],B[:,9]));nose=(head-way+np.pi)%(2*np.pi)-np.pi
    y=lambda p,q:d(np.polyfit(t[p:q]-t[p],head[p:q],1)[0]);v=np.hypot(B[a,7],B[a,9]);T=t[b]-t[a];lf=E[9:12];up=E[6:9];V=B[b-1,7:10]
    print('%s lip %3.0f km/h air %.2f s | nose at lip %5.1f at the touch %5.1f | turning: 0.3-0.15 s before %5.1f, first 0.2 s %5.1f, last 0.3 s %5.1f | climbs %.1f, fall %.1f m/s2, into the road %.1f m/s | past the edge %.0f m'%(n[11:],B[a,11],T,d(nose[a+1]),d(nose[b-2]),y(max(0,a-15),a-7),y(a+1,a+11),y(b-15,b-1),vy[a],(vy[b-1]-vy[a])/T,-V@up,(B[b,1:4]-E[:3])@E[3:6]))
