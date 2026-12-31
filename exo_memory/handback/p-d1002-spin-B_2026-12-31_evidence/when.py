# when.py : for each kind of record, at which shift of the stick do the drives' rows leave the least over? regressions in bins of nose and load; shift in s of the row's stick (itself 0.075 s after the press): + is earlier at the wheels
from whole import *
F=sorted(glob.glob(C1+'kept/*.json'))+[f for _,f in SETS if 'kept' not in f];D=drives(F)
kind=lambda n:'player' if n.startswith('his') else 'run folder' if n.startswith('e-l4') else 'seat 420' if 'd420' in n else 'seat 902'
G={}
for d in D: G.setdefault(kind(d['name']),[]).append(d)
def get(ds,sh):
    o=[]
    for k,d in enumerate(ds):
        R=d['R'];n=len(R);y=R[:,3]+R[:,4];t=np.arange(n)*1.;st=np.interp(t+sh/.02,t,np.nan_to_num(R[:,9]));i=np.arange(16,n-16);ok=np.all([np.isfinite(R[i+q,1])&(R[i+q,15]==1) for q in range(-9,10)],0)&(R[i,1]>60);i=i[ok]
        o.append(np.c_[(y[i+2]-y[i-2])/.08,abs(R[i,2]),st[i],R[i,3],R[i,4],R[i,1],(R[i,6]+.17*R[i,1]+.0009*R[i,1]**2)/9.81,np.where(R[i,2]<0,-1,1),R[i,11],np.full(len(i),k)])
    return np.concatenate(o)
for g,ds in G.items():
    o=[]
    for sh in(0,.02,.04,.05,.06,.07,.08,.10,.12):
        Q=get(ds,sh);a,n,u,r,tu,v,w,s,b,k=Q.T;E=0;N_=0;S=[]
        for n1,n2 in((0,6),(6,12),(12,20),(20,35)):
            for l,h in((1,3.5),(3.5,7),(7,16)):
                q=(b<.1)&(n/RAD>=n1)&(n/RAD<n2)&(w>=l)&(w<h)
                if q.sum()<120: continue
                X=np.c_[u*s,n,r*s,tu*s,v/100,w/10][q];Y=(a*s)[q];kk=k[q]
                for c in np.unique(kk): m=kk==c;X[m]-=X[m].mean(0);Y[m]-=Y[m].mean()
                e=np.ones(len(Y))
                for _ in range(6): c=np.linalg.solve((X*e[:,None]).T@X+np.eye(6)*1e-3,(X*e[:,None]).T@Y);e=1/np.maximum(abs(Y-X@c),1.)
                E+=abs(Y-X@c).sum();N_+=len(Y)
                if n1==6 and l==3.5: S=(c[0],c[2])
        o.append('%.2f: %.3f (%.0f, %.1f)'%(sh,E/N_,*S) if len(S) else '%.2f: %.3f'%(sh,E/N_))
    print(g.ljust(10),N_,'| shift: left over (push, damping at 6-12 deg, 3.5-7 g) |',' | '.join(o))
