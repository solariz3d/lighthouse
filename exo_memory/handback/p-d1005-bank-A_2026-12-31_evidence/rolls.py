import numpy as np
from miss import D
A=[];B=[];T=[];N=[]
for n,t in D:
    a=np.loadtxt('rolls/%s.old'%n,skiprows=1,ndmin=2);b=np.loadtxt('rolls/%s.new'%n,skiprows=1,ndmin=2);assert len(a)==len(b) and (a[:,0]==b[:,0]).all();A.append(a);B.append(b);T+=[t[:5]]*len(a);N+=[n]*len(a)
A=np.concatenate(A);B=np.concatenate(B);T=np.array(T);N=np.array(N);ok=np.isfinite(A[:,6]+B[:,6])&(abs(A[:,6])<15)&(A[:,5]>5);print('rolls of 1.2 s',len(A),'left out',(~ok).sum())
print('m too far in at the end, old > new (middle; half of them within; share further off than before by over 0.3 m)')
for t in('thund','sakur','eagle','centr'):
    for nm,q in(('flat or outward lean',A[:,3]<3),('bank',(A[:,3]>=3)),('bank, heavy press',(A[:,3]>=3)&(A[:,2]>65)),('no bank to speak of, heavy',(A[:,3]<3)&(A[:,2]>65))):
        m=ok&(T==t)&q
        if m.sum()<20: continue
        x,y=A[m,6],B[m,6];print('%-6s %-27s n %4d | %+.2f > %+.2f | size %.2f > %.2f | nearer %d further %d'%(t,nm,m.sum(),np.median(x),np.median(y),np.sqrt(np.mean(x**2)),np.sqrt(np.mean(y**2)),(abs(y)<abs(x)-.3).sum(),(abs(y)>abs(x)+.3).sum()))
np.savez('rolls.npz',A=A,B=B,T=T,N=N,ok=ok)
m=ok&(T=='thund')&(A[:,0]>8480)&(A[:,0]<8800);print('Thunderhead 8480 to 8800, row old new:',' '.join('%d %+.1f %+.1f;'%(a[0],a[6],b[6]) for a,b in zip(A[m],B[m])))
w=ok&(abs(B[:,6])>abs(A[:,6])+.5);import collections;print('made worse by over 0.5 m:',collections.Counter((t,int(r//100*100)) for t,r in zip(T[w],A[w,0])).most_common(14))
