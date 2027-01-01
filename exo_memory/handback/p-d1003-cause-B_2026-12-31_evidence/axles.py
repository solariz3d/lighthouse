# axles.py: the body's yaw as a state, pushed by two axles that can each break away. All it is told practice knows too: speed, load, the way's turning, stick at the wheels, foot, override
import json,glob,os,numpy as np
RAD=np.pi/180;K=np.array([0,.03,.06,.1,.15,.22,.32,.5,.9]);nk=len(K)-1
NAMES=['fn','fu','fy','fn3','rn','ru','ry','rn3']+['F%g'%k for k in K[1:]]+['R%g'%k for k in K[1:]]+['bn','bu','bv','an','an3','dy','dvy','dwy','kbf','kbr','kor','kgr','mu','p','fr','rr']
#   slips: front = fn nose + fu stick + fy yaw x 10/v + fn3 nose^3, rear the same | what each axle turns the body with at that slip | override by nose, stick | air by nose | yaw's own | what brake, override and foot leave | friction, load power
P0=np.array([.262,.096,-.20,0., .324,-.096,.28,.06]+[1.9,3.0,3.3,3.7,3.9,2.7,2.,1.]+[-2.4,-3.5,-4.4,-4.7,-5.,-3.,-2.,-1.2]+[1.,-3.,0.,1.5,-.6,2.,-1.3,-.1,.3,.3,.1,.0,1.,.9,-.004,.0084])
PRI=np.array([.02,.01,.3,.06,.02,.01,.3,.08]+[1.2]*16+[3,3,1.5,2.5,2.,2.,2.,.5,.3,.3,.3,.3,.4,.15,.004,.004])
C=['t','v','nose','rate','turn','along','press','side','slope','stick','gas','brake','over','gear','h','ok']
WIDE=float(os.environ.get('WIDE','4'))
LEAD=int(os.environ.get('LEAD','0'))   # rows of 0.02 s by which the stick is taken earlier than 0.075 s after the press
# s by which each kind of record has its stick later than the wheels had it (when.py): the network's seat, the older driver's run folders, a player's recording
CLOCK=lambda n:.02 if n.startswith('his') else .09 if n.startswith('e-l4') else .075
def drives(fs):
    D=[]
    for f in fs:
        J=json.load(open(f));R=np.array([r if r else [np.nan]*16 for r in J['R']],float);t=np.arange(len(R))*1.;a=t+CLOCK(J['name'])/.02;R=np.c_[R,R[:,9]];R[:,9]=np.interp(a,t,np.nan_to_num(R[:,9]));R[~np.isfinite(R[np.minimum(np.ceil(a).astype(int),len(R)-1),1]),9]=np.nan;G=np.load('Z:/consonance/b-d1003/learn/road/%s.npy'%J['name']);G=G[:len(R)] if len(G)>=len(R) else np.pad(G,((0,len(R)-len(G)),(0,0)));R=np.c_[R,G[:,:4],R[:,1]*R[:,4]-R[:,7],R[:,5]-R[:,8]];D.append(dict(name=J['name'],who=J['who'],grip=J['grip'],track=J['track'],R=R))
    return D
def windows(D,every=8,n=50,vmin=33):
    """whole stretches of n rows of 0.02 s -> [n+1, windows] of each input"""
    I=[];X={k:[] for k in('v','nose','w','turn','u','gas','brake','over','u0','r0','r1','r2','r3','r4','r5')};meta=[]
    for k,d in enumerate(D):
        R=d['R'];o=np.isfinite(R[:,1])&np.isfinite(R[:,9])&(R[:,15]==1)&(R[:,1]>vmin)&(R[:,14]<.4);o[1:]&=~(abs(np.diff(np.nan_to_num(R[:,2])))>.25);bad=np.r_[0,np.cumsum(~o)]
        i=np.arange(8,len(R)-n-1,every);i=i[i+n+2+LEAD<len(R)];i=i[bad[i+n+1+LEAD]-bad[i-3]==0]
        if not len(i): continue
        j=i[None]+np.arange(n+1)[:,None];v=R[j,1]
        for a,b in(('v',v),('nose',R[j,2]),('w',np.maximum(0,R[j,6]+.17*v+.0009*v*v)/9.81),('turn',R[j,4]),('u',R[np.minimum(j+LEAD,len(R)-1),9]),('u0',R[j,16]),('gas',R[j,10]*(R[j,13]!=0)),('brake',R[j,11]),('over',R[j,12]),*(('r%d'%q,R[j,17+q]) for q in range(6))): X[a].append(b)
        meta+=[(k,a,d['grip']) for a in i]
    X={k:np.concatenate(a,1) for k,a in X.items()};X['mu']=np.array([m[2] for m in meta])/.82;X['k']=np.array([m[0] for m in meta]);X['i']=np.array([m[1] for m in meta]);X['y0']=np.array([D[k]['R'][i,3]+D[k]['R'][i,4] for k,i,_ in meta]);return X
def part(X,q): return {k:(a[:,q] if a.ndim==2 else a[q]) for k,a in X.items()}
if 'POW' in os.environ: P0[NAMES.index('p')]=float(os.environ['POW']);PRI[NAMES.index('p')]=.01   # a tyre's push by its load, held
def curve(c,x):
    a=np.minimum(abs(x),K[-1]-1e-9);i=np.searchsorted(K,a,side='right')-1;c=np.concatenate([np.zeros_like(c[:1]),c]);f=(a-K[i])/(K[i+1]-K[i])
    if c.ndim==1: return np.sign(x)*(c[i]*(1-f)+c[i+1]*f)
    m=np.arange(c.shape[1])[:,None];return np.sign(x)*(c[i,m]*(1-f)+c[i+1,m]*f)
STOP=.70                                        # rad: 40 degrees, where a wheel's steering ends. Slip = nose + steering, so past it the slip grows with the nose
stop=lambda sl,n:np.where(abs(n-sl)>STOP,n-np.sign(n-sl)*STOP,sl)
KT=float(os.environ.get('TWIST','0'));_F=dict(l.rstrip().split('=',1) for l in open('Z:/consonance/a-d1003/figures_air.txt') if '=' in l);_G=np.array(_F['grips'].split(','),float).reshape(-1,2);_G[0,1]=_G[1,1];NM,MU=_G.T;ONE=float(_F['mass'])*9.81;PER=80.;TALL=.32
def holds(S,T,C):
    """what the front axle holds more than the rear, g: S on all wheels, T push to the left across the body, C cross load (LF+RR less RF+LR), g"""
    t=T*TALL/1.8;q=S/4;L=[q-t/2+C/4,q+t/2-C/4,q-t/2-C/4,q+t/2+C/4]
    # a wheel that would pull has nothing, its neighbours carry less for it and the opposite corner too
    for _ in range(2):
        m=[np.minimum(x,0) for x in L];L=[L[0]-m[0]+(m[1]+m[2]-m[3]),L[1]-m[1]+(m[0]+m[3]-m[2]),L[2]-m[2]+(m[0]+m[3]-m[1]),L[3]-m[3]+(m[1]+m[2]-m[0])]
    f=lambda x:(lambda x:x*np.interp(x*ONE,NM,MU))(np.maximum(x,0));return f(L[0])+f(L[1])-f(L[2])-f(L[3])
def twist(n,w,mu,r):
    """rad/s2 to the left by the road's twist under the turned car"""
    if r is None or KT==0: return 0.
    pr,tw,bo,way,ps,dv=r;h=n+way;s,c=np.sin(h),np.cos(h);C=np.clip(PER*((bo-pr)*s*c+tw*(c*c-s*s)),-4,4);sn,cn=np.sin(n),np.cos(n);T=(ps*cn-dv*sn)/9.81;S=np.maximum(w,.02)
    return KT*mu/1.22*np.clip(n/.2,-1,1)*(holds(S,T,C)-holds(S,T,0*C))
def acc(P,n,y,v,w,u,g,b,o,mu,tu,r=None): return acc0(P,n,y,v,w,u,g,b,o,mu,tu)+twist(n,w,mu,r)
def acc0(P,n,y,v,w,u,g,b,o,mu,tu):
    q=dict(zip(NAMES,P)) ;s=np.clip(n,-1.3,1.3);yv=10*y/v;sf=q['fn']*s+q['fu']*u+q['fy']*yv*.1+q['fn3']*s**3+q['fr']*(y-tu);sr=q['rn']*s+q['ru']*u+q['ry']*yv*.1+q['rn3']*s**3+q['rr']*(y-tu);sf=stop(sf,s);sr=stop(sr,s)
    L=np.maximum(w,.02)**q['p']*mu**q['mu'];F=curve(P[8:8+nk],sf)*(1-q['kbf']*b);R=curve(P[8+nk:8+2*nk],sr)*(1-q['kbr']*b-q['kor']*o*(1-b)-q['kgr']*g*(1-o)*(1-b));ob=o*(1-b)
    return L*.5*(F+R)+ob*(q['bn']*s+q['bu']*u+q['bv']*np.sin(2*s)*v/100)+v*v*1e-4*(q['an']*s+q['an3']*s**3)+q['dy']*y+q['dvy']*y*v/100+q['dwy']*y*w*10/v
def roll(P,X,n=None,sub=4,keep=False):
    """P [params] or [params, m]: m cars at once -> nose at each row"""
    P=np.asarray(P);P=P if P.ndim==1 else P[:,:,None] if P.ndim==2 else P;Q=P if P.ndim==1 else P[:,:,0]
    no=X['nose'][0]+(0 if P.ndim==1 else np.zeros((P.shape[1],1)));y=X['y0']+0*no;h=.02/sub;out=[no];N=len(X['nose'])-1 if n is None else n
    class V(list): pass
    for k in range(N):
        for q in range(sub):
            f=(q+.5)/sub;m=lambda a:X[a][k]*(1-f)+X[a][k+1]*f;v=m('v')
            a=_acc(P,Q,no,y,v,m('w'),m('u'),X['gas'][k],X['brake'][k],X['over'][k],X['mu'],m('turn'));y=y+np.clip(a,-60,60)*h;no=no+(y-m('turn'))*h
        out.append(no)
    return np.array(out)
def _acc(P,Q,*a):
    if P.ndim==1: return acc(P,*a)
    n,y,v,w,u,g,b,o,mu,tu=a;p={k:P[i] for i,k in enumerate(NAMES)};s=np.clip(n,-1.3,1.3);yv=y/v;sf=p['fn']*s+p['fu']*u+p['fy']*yv+p['fn3']*s**3+p['fr']*(y-tu);sr=p['rn']*s+p['ru']*u+p['ry']*yv+p['rn3']*s**3+p['rr']*(y-tu);sf=stop(sf,s);sr=stop(sr,s)
    L=np.maximum(w,.02)**p['p']*mu**p['mu'];ob=o*(1-b);F=curve(Q[8:8+nk],sf)*(1-p['kbf']*b);R=curve(Q[8+nk:8+2*nk],sr)*(1-p['kbr']*b-p['kor']*ob-p['kgr']*g*(1-o)*(1-b))
    return L*.5*(F+R)+ob*(p['bn']*s+p['bu']*u+p['bv']*np.sin(2*s)*v/100)+v*v*1e-4*(p['an']*s+p['an3']*s**3)+p['dy']*y+p['dvy']*y*v/100+p['dwy']*y*w*10/v
CUT=[5,10,15,25,35,50]
def fit(X,it=14,P=None,say=True,seed=0,many=1800,ridge=1.,his=1.):
    P=(P0 if P is None else P).copy();rng=np.random.default_rng(seed);n0=abs(X['nose'][15])/RAD;W=np.where(n0<7,.5,np.where(n0<20,1,np.where(n0<30,1.5,np.where(n0<42,2.,WIDE))));lo=X['mu']<1.1;W=W*np.where(lo,.5/lo.mean(),.5/max((~lo).mean(),1e-9));lam=1e-2;eps=PRI*.02
    pr=W/W.sum()
    for t in range(it):
        S=part(X,rng.choice(len(pr),many,p=pr));B=np.c_[P,P[:,None]+np.diag(eps)];O=roll(B,S)[CUT]        # cut, 1+params, windows
        O=np.clip(O,-3,3);e=(O-S['nose'][CUT][:,None])/(3*RAD);r=e[:,0].ravel();J=np.stack([((e[:,i+1]-e[:,0])/eps[i]).ravel() for i in range(len(P))],1);w=1/np.sqrt(1+r*r);w=w*(abs(J).max(1)<300)
        A=(J*w[:,None]).T@J/len(r);g=(J*w[:,None]).T@r/len(r);R=ridge*2e-3/PRI**2;best=None
        for l in(lam*.2,lam,lam*6,lam*40):
            d=np.linalg.solve(A+np.diag(R+l*np.diag(A)),-(g+R*(P-P0)));q=P+d;Z=np.clip(roll(q,S)[CUT],-3,3);c=np.mean(np.sqrt(1+((Z-S['nose'][CUT])/(3*RAD))**2)-1)+.5*np.sum(R*(q-P0)**2)
            if best is None or c<best[0]: best=(c,l,q)
        c0=np.mean(np.sqrt(1+r*r)-1)+.5*np.sum(R*(P-P0)**2)
        if best[0]<c0: P=best[2];lam=max(best[1],1e-4)
        else: lam=min(lam*10,1e3)
        if say and t%3==0 or t==it-1: print('round',t,'miss %.4f > %.4f'%(c0,best[0]),flush=True)
    return P
def miss(P,X,at=(12,25)):
    O=roll(P,X,n=max(at));return np.mean([np.minimum(abs(O[a]-X['nose'][a])/RAD,25) for a in at],0)
