# both.py: the car file as long as the rear wheels hold, the axles' sum as they break away. s = how far over: 0 at a rear slip of s0, 1 at s0 + s1
from axles import *
from axles import _acc
FB='Z:/consonance/b-d1002/carfile/files/'
def text(f):
    o={}
    for l in open(f).read().rstrip('\n').split('\n')[1:]:
        i=min(x for x in(l.find('='),l.find(',')) if x>0);o[l[:i]]=l[i+1:] if l[i]=='=' else np.array(l[i+1:].split(','),float)
    return o
NN,NL,NS=12,11,11
def lay(X,name='b30'):
    """what the file wants at each row for its 12 noses: out, home, keep"""
    T,M=X['nose'].shape;res=np.zeros((3,12,T,M),np.float32)
    for mu in np.unique(X['mu']):
        q=X['mu']==mu;c=text(FB+'%s_%g.txt'%(name,round(mu*.82,2)));v=X['v'][:,q];w=X['w'][:,q]*9.81;x=np.maximum(w-.17*v-.0009*v*v,0)/9.81/1.5;b,o=X['brake'][:,q],X['over'][:,q];g=X['gas'][:,q];ft=[b,(1-b)*(1-o)*(1-g),(1-b)*(1-o)*g,(1-b)*o]
        x=np.clip(x,0,NL-1.0001);e=np.clip(v/20,0,NS-1.0001);B=x.astype(int);S=e.astype(int);x=x-B;e=e-S
        for k,key in enumerate(('out','home','keep')):
            A=c[key].reshape(4,NN,NL,NS)
            for f in range(4):
                for i in(0,1):
                    for j in(0,1): res[k][:,:,q]+=(A[f][:,B+i,S+j]*(ft[f]*(x if i else 1-x)*(e if j else 1-e))[None]).astype(np.float32)
    X['F']=res;return X
def part2(X,q): Y=part({k:a for k,a in X.items() if k!='F'},q);Y['F']=X['F'][:,:,:,q];return Y
E0=np.array([.075,.05]);EP=np.array([.02,.02])
def roll2(P,X,n=None,sub=4,plain=False):
    P=np.asarray(P);many=P.ndim==2;p=P[:,:,None] if many else P;Q=P;M=X['nose'].shape[1];no=X['nose'][0]+(np.zeros((P.shape[1],1)) if many else 0);y=X['y0']+0*no;r=y-X['turn'][0];h=.02/sub;out=[no];N=len(X['nose'])-1 if n is None else n;m1=np.arange(M);S=np.zeros_like(no)
    for k in range(N):
        F=X['F'][:,:,k];mw=X['w'][k]
        for q in range(sub):
            f=(q+.5)/sub;m=lambda a:X[a][k]*(1-f)+X[a][k+1]*f;v,w,u,tu=m('v'),m('w'),m('u0' if plain else 'u'),m('turn');s=np.where(no<0,-1.,1.);a=np.clip(abs(no)/(5*RAD),0,10.9999);i=a.astype(int);a=a-i;ho,hh,ke=(F[j][i,m1]*(1-a)+F[j][i+1,m1]*a for j in range(3))
            o=u*s;want=np.where(o>=ke,ho*(o-ke)/np.maximum(1-ke,1e-6),hh*(ke-o)/np.maximum(1+ke,1e-6));want=np.clip(np.clip(want,np.minimum(hh,ho),np.maximum(hh,ho)),-1.75,1.75)*s
            ag=(want-(y-tu))/np.where(w<1,.077,.03)
            if plain: y=y+np.clip(ag*h,-9,9);no=no+(y-tu)*h; continue
            n3=np.clip(no,-1.3,1.3);sr=p[4]*n3+p[5]*u+p[6]*y/v+p[7]*n3**3;z=np.clip((abs(sr)-p[-2])/np.maximum(p[-1],.005),0,1)
            aa=np.clip(_acc(p[:-2],P[:-2],no,y,v,w,u,X['gas'][k],X['brake'][k],X['over'][k],X['mu']),-60,60);y=y+((1-z)*ag+z*aa)*h;no=no+(y-tu)*h
        out.append(no)
    return np.array(out)
def cost(O,S): return np.sqrt(1+((np.clip(O,-3,3)-S)/(3*RAD))**2)-1
def fit2(X,it=10,seed=0,many=700,ridge=1.,P=None,log=True):
    PP=np.r_[P0,E0];PR=np.r_[PRI,EP];P=PP.copy() if P is None else P.copy();rng=np.random.default_rng(seed)
    n0=abs(X['nose'][15])/RAD;sl=abs(.3*X['nose'][:]-.09*X['u']).max(0);W=np.where(sl>.07,2.,.35)*np.where(n0>30,1.5,1);lo=X['mu']<1.1;W=W*np.where(lo,.5/lo.mean(),.5/max((~lo).mean(),1e-9));pr=W/W.sum();lam=1e-2;eps=PR*.03;R=ridge*2e-3/PR**2
    for t in range(it):
        S=part2(X,rng.choice(len(pr),many,p=pr));O=np.clip(roll2(np.c_[P,P[:,None]+np.diag(eps)],S,sub=2)[CUT],-3,3);T=S['nose'][CUT];e=(O-T[:,None])/(3*RAD);r=e[:,0].ravel();J=np.stack([((e[:,i+1]-e[:,0])/eps[i]).ravel() for i in range(len(P))],1);w=1/np.sqrt(1+r*r);w=w*(abs(J).max(1)<300)
        A=(J*w[:,None]).T@J/len(r);g=(J*w[:,None]).T@r/len(r);best=None
        for l in(lam*.2,lam,lam*6,lam*40):
            q=P+np.linalg.solve(A+np.diag(R+l*np.diag(A)),-(g+R*(P-PP)));q[-1]=max(q[-1],.01);c=cost(roll2(q,S,sub=2)[CUT],T).mean()+.5*np.sum(R*(q-PP)**2)
            if best is None or c<best[0]: best=(c,l,q)
        c0=cost(O[:,0],T).mean()+.5*np.sum(R*(P-PP)**2)
        if best[0]<c0: P=best[2];lam=max(best[1],1e-4)
        else: lam=min(lam*10,1e3)
        if log and (t%3==0 or t==it-1): print('round',t,'%.4f > %.4f'%(c0,best[0]),flush=True)
    return P
def miss2(P,X,plain=False,at=(12,25,50)):
    O=roll2(P,X,plain=plain);return [np.minimum(abs(O[a]-X['nose'][a])/RAD,25) for a in at]
def spin(P,D,a=3000,b=3121,plain=False):
    """one long roll from row a to b by the drive's own presses: nose there, and the game's. D: a drive's .json, its .tsv beside for the rows"""
    f,tsv=D;d=drives([f])[0];import csv
    h=open(tsv).readline().rstrip('\n').split('\t');A=np.genfromtxt(tsv,skip_header=1,delimiter='\t',usecols=[h.index('row'),h.index('phase')],invalid_raise=False);t=np.arange(len(A))*.012;ok=(A[:,1]==1)&(t>5);ta=t[ok&(A[:,0]>=a)][0];tb=t[ok&(A[:,0]>=b)][0];T=d['R'][:,0];i=np.nanargmin(abs(T-ta));j=np.nanargmin(abs(T-tb));n=j-i;X=windows([d],every=1,n=n)
    k=np.argmin(abs(X['i']-i));X=lay(part(X,np.array([k])));return roll2(P,X,plain=plain)[-1][0]/RAD,X['nose'][-1][0]/RAD
