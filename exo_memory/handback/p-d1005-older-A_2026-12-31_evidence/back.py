# the nose given back: for every fine stretch of a recording, the two answers of nose.py, one chosen and smoothed. `back.py try` asks it of the 26 files whose nose is known.
import numpy as np,glob,sys
from nose import load,two
H='C:/consonance-scratch/lib-s125/his_1230/'
def frame(psi,p,r):  # look and up for a heading, the recorder's own pitch and roll
    L=np.c_[np.cos(p)*np.sin(psi),np.sin(p),np.cos(p)*np.cos(psi)];fx,fz=np.sin(psi),np.cos(psi);sy=np.cos(p)*np.sin(r);uy=np.cos(p)*np.cos(r);h=np.cos(p);a=sy/h;b=-uy*L[:,1]/h;return L,np.c_[fz*a+fx*b,uy,-fx*a+fz*b]
def nose_of(psi,p,r,V):
    L,U=frame(psi,p,r);T=V-(V*U).sum(1)[:,None]*U;T/=np.maximum(np.linalg.norm(T,axis=1),1e-6)[:,None];return np.arctan2((L*np.cross(U,T)).sum(1),(L*T).sum(1)),L,U,T
def heading(n,p,r,V):  # the heading that gives this nose: by halving, it falls or grows all the way
    c=np.arctan2(V[:,0],V[:,2]);lo,hi=np.full(len(n),-1.9),np.full(len(n),1.9);f=lambda d:(nose_of(c+d,p,r,V)[0]-n+np.pi)%(2*np.pi)-np.pi
    up=np.sign(f(np.full(len(n),.3))-f(np.full(len(n),-.3)))
    for _ in range(26):
        m=(lo+hi)/2;g=f(m)*up>0;hi=np.where(g,m,hi);lo=np.where(g,lo,m)
    return c+(lo+hi)/2
def stretches(t,least=1.5):
    c=np.flatnonzero(np.diff(t)>.1);return [s for s in np.split(np.arange(len(t)),c+1) if t[s[-1]]-t[s[0]]>least]
HZ=.02
def solve(F,cF):  # one stretch -> times of 0.02 s, all columns there, nose, how sure (degrees), air
    t=F[:,0];T=np.arange(t[0],t[-1],HZ);G=np.stack([np.interp(T,t,np.nan_to_num(F[:,k])) for k in range(F.shape[1])],1);ld=[cF.index(k) for k in('ldFL','ldFR','ldRL','ldRR')]
    air=(G[:,ld].sum(1)<=.05)|(np.interp(T,t,F[:,-1])>.5);air=np.convolve(air,np.ones(5),'same')>0
    A,B,st,kmh=two(G,cF);p=np.radians(G[:,cF.index('pitch')]);R=np.sin(np.radians(st));dif=np.radians((A-B+180)%360-180)/2;sg=np.degrees(.022/np.maximum(R*abs(np.sin(dif)),.022));sg=np.minimum(sg,40);sg[air|(kmh<30)]=400
    V=G[:,[cF.index(k) for k in('vx','vy','vz')]];r=np.radians(G[:,cF.index('roll')]);ac=np.gradient(V,HZ,axis=0);k5=np.ones(5)/5;ac=np.stack([np.convolve(ac[:,i],k5,'same') for i in range(3)],1);ac[:,1]+=9.81
    C=np.stack([A,B],1);cost=np.zeros_like(C)
    for j in(0,1):
        n,L,U,W=nose_of(heading(np.radians(C[:,j]),p,r,V),p,r,V);side=(ac*np.cross(U,W)).sum(1);cost[:,j]=np.where(abs(C[:,j])>100,6,0)+(C[:,j]/60)**2+np.where((side*C[:,j]<0)&(abs(side)>10)&(abs(C[:,j])>6),3,0)
    cost*=np.where(sg<100,1,0)[:,None]*.1
    # which of the two all along: a nose turns no faster than some 200 degrees a second
    n=len(T);D=cost[0].copy();bk=np.zeros((n,2),int);last=C[0].copy();lt=np.zeros(2)
    X=C.copy()
    for i in range(1,n):
        if sg[i]>=100:X[i]=X[i-1];bk[i]=[0,1];lt+=HZ;continue
        jump=abs(C[i][None]-X[i-1][:,None]);tr=D[:,None]+np.minimum((jump/(6+150*lt[:,None]))**2,40)*.5;bk[i]=tr.argmin(0);D=tr.min(0)+cost[i];lt=np.full(2,HZ)
    j=int(D.argmin());z=np.empty(n)
    for i in range(n-1,-1,-1):z[i]=X[i,j];j=bk[i,j]
    # smoothed: nose and its turning, forwards and back
    q=900.**2;x=np.array([z[0],0.]);P=np.diag([1e4,1e4]);xs,Ps,xp,Pp=[],[],[],[];A_=np.array([[1,HZ],[0,1]]);Q=q*np.array([[HZ**3/3,HZ**2/2],[HZ**2/2,HZ]])
    for i in range(n):
        if i:x=A_@x;P=A_@P@A_.T+Q
        xp.append(x);Pp.append(P)
        if sg[i]<100:S=P[0,0]+sg[i]**2;K=P[:,0]/S;x=x+K*(z[i]-x[0]);P=P-np.outer(K,P[0])
        xs.append(x);Ps.append(P)
    for i in range(n-2,-1,-1):G_=Ps[i]@A_.T@np.linalg.inv(Pp[i+1]);xs[i]=xs[i]+G_@(xs[i+1]-xp[i+1]);Ps[i]=Ps[i]+G_@(Ps[i+1]-Pp[i+1])@G_.T
    N=np.array([a[0] for a in xs]);u=np.sqrt(np.array([a[0,0] for a in Ps]));return T,G,N,u,air,p,r,V
def clean(F):
    o=np.argsort(F[:,0],kind='stable');F=F[o];return F[np.r_[True,np.diff(F[:,0])>1e-4]]
if __name__=='__main__' and sys.argv[1]=='try':
    E=[]
    for f in sorted(glob.glob(H+'*.tsv')):
        S,cS,F,cF=load(f)
        if len(F)<50:continue
        F=clean(F);s=lambda k:S[:,cS.index(k)]
        for q in stretches(F[:,0]):
            T,G,N,u,air,p,r,V=solve(F[q],cF);lk=np.stack([np.interp(T,s('t'),s(k)) for k in('lx','ly','lz')],1);true=np.degrees(nose_of(np.arctan2(lk[:,0],lk[:,2]),p,r,V)[0]);E.append(np.c_[true,N,u,air,np.linalg.norm(V,axis=1)*3.6])
    E=np.concatenate(E);e=abs((E[:,1]-E[:,0]+180)%360-180);g=(E[:,3]==0)&(E[:,4]>50);print('on the ground %.0f s'%(g.sum()*HZ))
    for l,h in((0,1),(1,2),(2,3),(3,5),(5,8),(8,15),(15,999)):
        k=g&(E[:,2]>=l)&(E[:,2]<h)
        if k.sum()>50:print('sure to %3d-%3d: %5.0f s  off by, middle %.1f, 8 in 10 under %.1f, 19 in 20 under %.1f; over 10 degrees off %.1f%%'%(l,h,k.sum()*HZ,np.median(e[k]),np.quantile(e[k],.8),np.quantile(e[k],.95),100*(e[k]>10).mean()))
    k=g&(E[:,2]<3)
    for l,h in((0,8),(8,20),(20,35),(35,60),(60,180)):
        m=k&(abs(E[:,0])>=l)&(abs(E[:,0])<h)
        if m.sum()>20:print('  true nose %d-%d: %.0f s, off by %.1f, 19 in 20 under %.1f, leaning %+.1f'%(l,h,m.sum()*HZ,np.median(e[m]),np.quantile(e[m],.95),np.median(((E[m,1]-E[m,0])*np.sign(E[m,0])))))
