# the car's own up, averaged along the line: which side of the road is up. ref.csv: row, moments, up
import numpy as np,glob
from nose import load
from back import clean,stretches,solve,heading,frame
P=np.loadtxt('ai_profile.csv',delimiter=',',skiprows=1)[:,1:4];n=len(P);A=np.zeros((n,4))
for f in sorted(glob.glob('C:/Users/nname/Documents/Assetto Corsa/jump_practice/2026-12-25*TRACK_G*.tsv')):
    S,cS,F,cF=load(f)
    if len(F)<50:continue
    F=clean(F)
    for q in stretches(F[:,0]):
        T,G,N,u,air,p,r,V=solve(F[q],cF);L,W=frame(heading(np.radians(N),p,r,V),p,r);k=np.flatnonzero(~air&(u<6))[::4]
        if not len(k):continue
        X=G[k][:,[cF.index(c) for c in'xyz']];d=((X[:,None]-P[None])**2).sum(2);j=d.argmin(1);g=d.min(1)<225
        for jj,w in zip(j[g],W[k][g]):A[jj,0]+=1;A[jj,1:]+=w
print('rows with his own up within 25 m: %.3f'%np.mean([A[max(0,i-25):i+26,0].sum()>0 for i in range(n)]));np.savetxt('ref.csv',np.c_[np.arange(n),A],delimiter=',',fmt='%.4f')
