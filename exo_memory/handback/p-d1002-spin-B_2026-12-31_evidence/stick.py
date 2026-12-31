# stick.py <learnt.npz>.. : yaw push per whole stick, rad/s2, from the drives' own rows: change of the yaw over 0.06 s on stick, nose, rate, way, in one bin of nose and load at a time (each drive its own middle); the files' sums put through the very same regression
import sys;from whole import *
F=sorted(glob.glob(C1+'kept/*.json'))+[f for _,f in SETS if 'kept' not in f];D=drives(F);Q=[]
for k,d in enumerate(D):
    R=d['R'];n=len(R);y=R[:,3]+R[:,4]
    i=np.arange(12,n-12);j=lambda q:R[np.clip(i+q,0,n-1)];ok=np.all([np.isfinite(j(q)[:,1])&(j(q)[:,15]==1) for q in range(-3,8)],0)&(R[i,1]>60)&np.isfinite(R[i,9]);i=i[ok]
    Q.append(np.c_[(y[i+2]-y[i-2])/.08,R[i,2],R[i+LEAD,9],R[i,3],R[i,4],R[i,1],(R[i,6]+.17*R[i,1]+.0009*R[i,1]**2)/9.81,R[i,11],R[i,12],R[i,10]*(R[i,13]!=0),np.full(len(i),k),np.full(len(i),d['grip']/.82),0*i])
Q=np.concatenate(Q);a,n,u,r,tu,v,w,b,o,g,k,mu,du=Q.T;s=np.where(n<0,-1,1);print(len(a),'rows')
def model(P,T):
    e=[];
    for c in np.array_split(np.arange(len(a)),12):
        X=ready(dict(v=v[None,c],w=w[None,c],brake=b[None,c],over=o[None,c],gas=g[None,c],nose=n[None,c]));q=np.clip(abs(n[c])/(5*RAD),0,10.9999);i=q.astype(int);q=q-i;I=X['I'][:,0]+i*(NL*NS);W=X['W'][:,0];t=((T[:,I]*W).sum(1)*(1-q)+(T[:,I+NL*NS]*W).sum(1)*q)*mu[c]**P[NAMES.index('mu')];y=r[c]+tu[c]
        e.append(np.clip(acc(P,n[c],y,v[c],w[c],u[c],g[c],b[c],o[c],mu[c],tu[c])+s[c]*t[0]*ramp(n[c])+t[1]*u[c]+t[2]*r[c]+t[3]*tu[c],-60,60))
    return np.concatenate(e)
M=[(p[:-4],model(np.load(p)['P'],np.load(p)['T'])) for p in sys.argv[1:]]
def slope(y,q):
    X=np.c_[u*s,abs(n),r*s,tu*s,v/100,w/10][q];Y=(y*s)[q];kk=k[q].astype(int)
    for c in np.unique(kk): m=kk==c;X[m]-=X[m].mean(0);Y[m]-=Y[m].mean()
    e=np.ones(len(Y))
    for _ in range(8): c=np.linalg.solve((X*e[:,None]).T@X+np.eye(6)*1e-3,(X*e[:,None]).T@Y);e=1/np.maximum(abs(Y-X@c),1.)
    return c[0],c[2],c[1],c[3]
def er(q):        # by leaving a sixth of the drives out in turn
    z=[slope(a,q&(k%6!=c)) for c in range(6)];return np.std([x[0] for x in z])*2.2
print('foot nose load | rows | yaw push a stick: game (+-) | '+' | '.join(m[0] for m in M)+' || damping by the nose rate: game | files || pull by nose: game | files || by the turning of the way')
for fn,fq in(('all but brake',b<.1),('brake',b>.6)):
    for n1,n2 in((0,6),(6,12),(12,20),(20,30),(30,50)):
        for l,h in((1,3.5),(3.5,7),(7,16)):
            q=fq&(abs(n)/RAD>=n1)&(abs(n)/RAD<n2)&(w>=l)&(w<h)
            if q.sum()<150: continue
            c=slope(a,q);z=[slope(m[1],q) for m in M];print('%-13s %2d-%2d %3.1f-%4.1f | %5d | %6.1f (%.1f) | %s || %5.1f | %s'%(fn,n1,n2,l,h,q.sum(),c[0],er(q),' '.join('%6.1f'%x[0] for x in z),c[1],' '.join('%5.1f'%x[1] for x in z))+' || %6.1f | %s || %5.1f | %s'%(c[2],' '.join('%6.1f'%x[2] for x in z),c[3],' '.join('%5.1f'%x[3] for x in z)))
