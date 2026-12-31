# past 0.1 s: how much of the nose's own swing is left (a) and how much of what the file wants has come (b): real = a * now + b * want + c, by foot and nose. The file says a = 0.37, b = 0.63
import numpy as np,sys,json,glob
from swing import car,hold,R,rows,D
S='C:/consonance-scratch/'
def drive(n,rot):
    c=car(R+rot+'.txt'); seg=[];cur=[]
    for l in open(n+'.loads').read().split('\n')[1:]:
        q=l.split('\t')
        if len(q)<17:
            if len(cur)>120: seg.append(np.array(cur))
            cur=[]
        else: cur.append([float(x) for x in q])
    if len(cur)>120: seg.append(np.array(cur))
    O=[]
    for A in seg:
        t,row,d,v,way,nose,wt,vg,rate,stick,brake,gas,over=A[:,:13].T; L=A[:,13:17].sum(1)/850; air=float(c['down'])*v+float(c['more'])*v*v; s=np.where(nose<0,-1.,1.)
        foot=np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over]); P=np.maximum(L-air,0); out,home,keep=(hold(c,x,nose,P,v,foot) for x in('out','home','keep')); u=stick*s
        want=np.where(u>=keep,out*(u-keep)/np.maximum(1-keep,1e-6),home*(keep-u)/np.maximum(1+keep,1e-6)); k=33; i=np.arange(0,len(t)-k,7)
        W=np.convolve(want,np.ones(k)/k,'valid')[i]; O.append(np.c_[np.degrees(np.abs(nose[i])),rate[i]*s[i],W,rate[i+k]*s[i],brake[i],gas[i],over[i],L[i]/9.81,v[i],row[i],np.abs(nose[i+k]-nose[i])])
    return np.vstack(O)
X={n:drive(n,r) for n,r in (('n1','2'),('n2','2'),('n5','2'),('n6','2'),('n7','2'),('nf','2'),('n3','3'),('n4','3'))}
for nm,cond in (('brake',lambda Z:Z[:,4]>.8),('not',lambda Z:Z[:,4]<.1)):
    for a,b in ((5,12),(12,20),(20,30),(30,50)):
        for who,ks in (('Thunderhead',('n1','n2','n5','n6','n7','nf')),('Sakura',('n3','n4'))):
            Z=np.vstack([X[k] for k in ks]); m=cond(Z)&(Z[:,0]>=a)&(Z[:,0]<b)&(Z[:,7]>2)&(Z[:,10]<.6)&(np.abs(Z[:,1])<6); Z=Z[m]
            if len(Z)<25: print(nm,a,b,who,len(Z)); continue
            f=np.c_[Z[:,1],Z[:,2],np.ones(len(Z))]; co,*_=np.linalg.lstsq(f,Z[:,3],rcond=None); e=Z[:,3]-(.37*Z[:,1]+.63*Z[:,2])
            print('%-6s %2d-%2d %-12s n %4d  keeps %.2f takes %.2f and %.2f | game less file: middle %.2f, 10 %.2f 90 %.2f; now %.2f want %.2f'%(nm,a,b,who,len(Z),*co,np.median(e),*np.percentile(e,[10,90]),np.median(Z[:,1]),np.median(Z[:,2])))
