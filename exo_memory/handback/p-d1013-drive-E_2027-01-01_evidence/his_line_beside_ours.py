# look.py: the keeper's 101.22 lap beside our 111.43, row by row: metres from the middle (+ left), km/h, nose, gas and brake, gear, seconds lost. Writes line.pkl (his rows: in no repository)
import numpy as np,pickle
D='Z:/consonance/b-d1002/roads/line/';ID='thunderhead_raceway__no_dogbowls'
def csv(f):return np.array([[float(x) for x in l.split(',')] for l in open(D+f) if l[0].isdigit()])
P=csv(f't180_profile_{ID}.csv')[:,1:4];n=len(P);U=np.full((n,3),np.nan)
for l in csv(f't180_up_{ID}.csv'):U[int(l[0])-1]=l[1:4]
for i in range(n):
    if np.isnan(U[i,0]):U[i]=U[i-1]
nm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
T_=nm(np.roll(P,-3,0)-np.roll(P,3,0));L_=nm(np.cross(U,T_))
def on(X):
    r=[];d=[];last=None
    for p in X:
        k=np.arange(n) if last is None else np.arange(last-15,last+50)%n
        e=((P[k]-p)**2).sum(1);last=int(k[int(e.argmin())]);r.append((last+float(((p-P[last])*T_[last]).sum()))%n);d.append(float(((p-P[last])*L_[last]).sum()))
    return np.array(r),np.array(d)
def rd(f,sel,vk,vm,nk,nm_,gk,bk):
    L=[l.rstrip('\n').split('\t') for l in open(f) if not l.startswith('#')];F={}
    for i,k in enumerate(L[0]): F.setdefault(k,i)
    o=[]
    for l in L[1:]:
        try:o.append([float(l[F[k]])*q for k,q in(('t',1),('row',1),('x',1),(vk,vm),(nk,nm_),(gk,1),(bk,1),('gear',1),('y',1),('z',1))])
        except ValueError: pass
    o=np.array([r for r in o if sel(r)]);r,d=on(o[:,[2,8,9]]);old=o[:,1].copy();o[:,1]=r;o[:,2]=d
    print(f[-34:],'own row minus road row, by 1000:',[round(float(np.median((old-r)[(r>=a)&(r<a+1000)])),0) for a in range(0,9000,1000)]);return o
he=rd('C:/consonance-scratch/lib-research-1231/data/new_2026-12-30_044329_thunderhead.tsv',lambda r:15<=r[0]<=123,'kmh',1,'slide',1,'gas','brake')
al=rd('Z:/consonance/e-d1006/read/e_d906_de_c.tsv',lambda r:True,'v',3.6,'nose',57.3,'p_gas','p_brake')
def laps(A):
    c=[0]+[i for i in range(1,len(A)) if A[i,1]<A[i-1,1]-4000]+[len(A)];return [A[a:b] for a,b in zip(c,c[1:]) if b-a>800 and A[b-1,1]-A[a,1]>8500]
H,O=laps(he),laps(al);print('his laps',[round(l[-1,0]-l[0,0],2) for l in H],'ours',[round(l[-1,0]-l[0,0],2) for l in O])
h=H[0];o=min(O,key=lambda l:l[-1,0]-l[0,0])
def g(A,k,q):
    i=np.maximum.accumulate(A[:,1]);_,u=np.unique(i,return_index=True);return np.interp(q,i[u],A[u,k])
Q=np.arange(20,9340,10.);T={m:np.array([g(A,k,Q) for k in range(8)]) for m,A in(('he',h),('we',o))}
pickle.dump((Q,T),open('line.pkl','wb'));a,b=T['he'],T['we'];lost=(b[0]-b[0][0])-(a[0]-a[0][0])
print('place check at 7,200 (Charlie: he 5 to 6 left): %.1f'%g(h,2,7200))
print('rows        | lost s | he: d in..out (span) least/mean km/h widest nose flat% brake% | ours')
for r in range(0,9250,250):
    m=(Q>=r)&(Q<r+250);f=lambda X:'%5.1f..%5.1f (%4.1f) %3.0f/%3.0f n%3.0f %3.0f%% %3.0f%%'%(X[2][m][0],X[2][m][-1],np.ptp(X[2][m]),X[3][m].min(),X[3][m].mean(),abs(X[4][m]).max(),100*(X[5][m]>.95).mean(),100*(X[6][m]>.1).mean())
    print('%4d-%4d | %+.2f | %s | %s | apart %.1f m'%(r,r+250,lost[m][-1]-lost[m][0],f(a),f(b),np.abs(a[2][m]-b[2][m]).mean()))
print('mean distance between the lines %.1f m; lost in all %.2f'%(np.abs(a[2]-b[2]).mean(),lost[-1]))
