# when2.py : when does the stick's push arrive, by how far the nose is out? stick shifted by sh (s, + = later than the clocks of drives()); left over of a regression in each bin, summed over loads; also for the nose itself (does its pull come late?)
from whole import *
D=drives(sorted(glob.glob(C1+'kept/*.json'))+[f for _,f in SETS if 'kept' not in f]);SH=(-.02,0,.02,.04,.06,.08,.1,.14)
def get(sh,what):
    o=[]
    for k,d in enumerate(D):
        R=d['R'];n=len(R);t=np.arange(n)*1.;y=R[:,3]+R[:,4];f=lambda c:np.interp(t-sh/.02,t,np.nan_to_num(R[:,c]));i=np.arange(16,n-16);ok=np.all([np.isfinite(R[i+q,1])&(R[i+q,15]==1) for q in range(-9,10)],0)&(R[i,1]>60)&np.isfinite(R[i,9]);i=i[ok]
        o.append(np.c_[(y[i+2]-y[i-2])/.08,R[i,2],(f(9) if what=='stick' else R[:,9])[i],R[i,3],R[i,4],R[i,1],(R[i,6]+.17*R[i,1]+.0009*R[i,1]**2)/9.81,R[i,11],(f(2) if what=='nose' else R[:,2])[i],np.full(len(i),k)])
    return np.concatenate(o)
for what in('stick','nose'):
    Q=[get(s,what) for s in SH];print(what)
    for lab,c0 in (('foot on',lambda b:b<.1),('brake',lambda b:b>.5)):
        for n1,n2 in((0,6),(6,12),(12,20),(20,27),(27,40)):
            o=[]
            for q_ in Q:
                a,n,u,r,tu,v,w,b,nl,k=q_.T;s=np.where(n<0,-1,1);E=0;M=0;C=[]
                for l,h in((1,5),(5,9),(9,16)):
                    q=c0(b)&(abs(n)/RAD>=n1)&(abs(n)/RAD<n2)&(w>=l)&(w<h)
                    if q.sum()<100: continue
                    X=np.c_[u*s,nl*s,r*s,tu*s,v/100,w/10,np.ones(len(u))][q];Y=(a*s)[q];e=np.ones(len(Y))
                    for _ in range(6): c=np.linalg.solve((X*e[:,None]).T@X+np.eye(7)*1e-3,(X*e[:,None]).T@Y);e=1/np.maximum(abs(Y-X@c),1.)
                    E+=abs(Y-X@c).sum();M+=len(Y);C.append(c[0]*len(Y))
                if M: o.append((E/M,sum(C)/M))
            if o: j=int(np.argmin([x[0] for x in o]));print('  %-8s nose %2d-%2d | best %+.2f s | '%(lab,n1,n2,SH[j])+'  '.join('%+.2f: %.2f (%.0f)'%(s,*x) for s,x in zip(SH,o)))
