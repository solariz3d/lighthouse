# lay.py : every pass over the jump, his recordings and our drives, on the same rows of the road -> passes.pkl
# his nose and turning out of look and velocity; ours recomputed the same way where it can be, else its own columns
import numpy as np,glob,pickle,os
from multiprocessing import Pool
D='Z:/consonance/b-d1002/roads/line/';ID='thunderhead_raceway__no_dogbowls'
def csv(f):return np.array([[float(x) for x in l.split(',')] for l in open(D+f) if l[0].isdigit()])
P=csv(f't180_profile_{ID}.csv')[:,1:4];n=len(P);U=np.full((n,3),np.nan)
for l in csv(f't180_up_{ID}.csv'):U[int(l[0])-1]=l[1:4]
for i in range(n):
    if np.isnan(U[i,0]):U[i]=U[i-1]
nm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
T=nm(np.roll(P,-3,0)-np.roll(P,3,0));L=nm(np.cross(U,T))
A,B=5100,6150
def rows(X):
    o=np.full(len(X),np.nan);last=None
    for i,p in enumerate(X):
        k=np.arange(n) if last is None else np.arange(last-8,last+40)%n
        d=((P[k]-p)**2).sum(1);j=int(d.argmin())
        if d[j]>60**2:last=None;continue
        last=int(k[j]);o[i]=last+float(((p-P[last])*T[last]).sum())
    return o
ang=lambda a,b,u:np.degrees(np.arctan2((np.cross(a,b)*u).sum(1),(a*b).sum(1)))
def split(r,t):
    out=[];i=0;N=len(r)
    while i<N:
        if A<=r[i]<A+120:
            j=i
            while j+1<N and r[j+1]>=A-5 and r[j+1]<B and t[j+1]-t[j]<.5 and abs(r[j+1]-r[j])<60:j+=1
            out.append((i,j+1));i=j+1
        else:i+=1
    return out
def frame(X,V,look,r):
    k=np.clip(np.nan_to_num(r).astype(int),0,n-1);u=U[k]
    f=V-(V*u).sum(1)[:,None]*u;l=look-(look*u).sum(1)[:,None]*u
    return dict(d=((X-P[k])*L[k]).sum(1),h=((X-P[k])*u).sum(1),nose=ang(f,l,u),way=ang(T[k],f,u),head=ang(T[k],l,u))
def his(f):
    S=[];F=[];cS=cF=None;bu=[];H={}
    for l in open(f,errors='replace'):
        q=l.rstrip('\r\n').split('\t')
        if q[0]=='H' and len(q)>2:
            H[q[1]]=q[2]
            if q[1]=='cols_S':cS=q[2].split(',')
            if q[1]=='cols_F':cF=q[2].split(',')
        elif q[0] in('S','F') and len(q)>5:
            v=[float(x) if x not in('na','') else np.nan for x in q[1:]]
            if q[0]=='S' and len(v)>=19:S.append((v+[np.nan]*9)[:len(cS)])
            elif q[0]=='F' and len(v)==len(cF):F.append(v)
        elif q[0]=='B':bu.append(q[1:4])
    S=np.array(S);F=np.array(F) if F else None;s=lambda k:S[:,cS.index(k)]
    X=np.c_[s('x'),s('y'),s('z')];r=rows(X);o=[]
    for a,b in split(r,s('t')):
        if b-a<20:continue
        m=slice(a,b);fr=frame(X[m],np.c_[s('vx'),s('vy'),s('vz')][m],np.c_[s('lx'),s('ly'),s('lz')][m],r[m])
        p=dict(who='he',name=os.path.basename(f)[11:17],t=s('t')[m],row=r[m],kmh=s('kmh')[m],gas=s('gas')[m],brake=s('brake')[m],stick=s('steer')[m],gear=s('gear')[m],btn=s('btn')[m],wing=np.nanmedian(s('wing1')),burner=bu,**fr)
        if F is not None:
            q=(F[:,0]>=p['t'][0])&(F[:,0]<=p['t'][-1]);p['F']=F[q];p['cF']=cF
        o.append(p)
    return o
def ours(f):
    g=open(f);h=g.readline().rstrip('\n').split('\t');I={}
    for i,k in enumerate(h):I.setdefault(k,i)
    ks='t row d v nose yaw h load0 load1 load2 load3 gear stick foot override jacks p_stick p_gas p_brake p_burner p_jacks phase x y z way slip0 slip1 slip2 slip3 weight push_side'.split();M=[]
    for l in g:
        q=l.rstrip('\n').split('\t')
        try:M.append([float(q[I[k]] or 0) for k in ks])
        except(ValueError,IndexError):pass
    M=np.array(M);o=[];c=lambda k:M[:,ks.index(k)]
    for a,b in split(c('row'),c('t')):
        if b-a<20:continue
        p={k:c(k)[a:b] for k in ks};p.update(who='ours',name=os.path.basename(f)[7:-4],kmh=p['v']*3.6);o.append(p)
    return o
def go(a):return (his if a[0] else ours)(a[1])
if __name__=='__main__':
    J=[(1,f) for f in sorted(glob.glob('C:/consonance-scratch/lib-s125/his_1230/*.tsv'))]+[(0,f) for f in sorted(glob.glob('Z:/consonance/e-d1006/read/e_d906_*.tsv'))]
    with Pool(6) as q:R=[p for x in q.map(go,J,1) for p in x]
    pickle.dump(R,open('Z:/consonance/c-d1012/his/passes.pkl','wb'))
    for p in R:
        v=lambda w:np.interp(w,p['row'],p['kmh']) if p['row'].max()>w else np.nan
        print(p['who'],p['name'],'t %.1f'%p['t'][0],'hz %.0f'%(len(p['t'])/(p['t'][-1]-p['t'][0])),'F %d'%len(p.get('F',[])),'last %.0f'%p['row'].max(),'lip/5400/5540/5800 %.0f %.0f %.0f %.0f'%tuple(map(v,(5195,5400,5540,5800))),'d %.1f'%np.interp(5180,p['row'],p['d']))
