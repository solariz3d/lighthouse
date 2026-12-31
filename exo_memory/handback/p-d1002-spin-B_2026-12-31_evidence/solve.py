# solve.py <out> <kernel nose,press,speed> <ridge> : the tables that fit the measured rows best, solved, not walked to (conjugate gradients, weights 1/miss as in stick.py)
import sys,time;from whole import *
import whole
RARE=float(os.environ.get('RARE','1'))      # how much a row counts with the brake on and the nose over 10 out: there are few
def solve(P,Z,k,ridge,outer=4,inner=120,pre=None,scaled=True,T0=None):
    whole.KER=ker(k);n,u,y,tu,mu=(Z[q] for q in('n','u','y','tu','mu'));v,w,b,o,g=(Z[q][0] for q in('v','w','brake','over','gas'));mk=mu**P[NAMES.index('mu')];q=np.clip(abs(n)/(5*RAD),0,10.9999);i=q.astype(np.int32);q=q-i;I=Z['I'][:,0]+i*(NL*NS);W=Z['W'][:,0];s=np.where(n<0,-1.,1.);J=np.concatenate([I,I+NL*NS]);V=np.concatenate([W*(1-q),W*q]).astype(np.float32);keep=np.where(abs(V).sum(1)>0)[0];J=J[keep];V=V[keep]
    F=np.array([s*ramp(n),u,y-tu,tu])*mk;base=np.clip(acc(P,n,y,v,w,u,g,b,o,mu,tu),-90,90);t=Z['a']-base-(0 if T0 is None else sum((T0[c][J]*V).sum(0)*F[c] for c in range(4)));pr=Z['p']*len(t)
    fw=lambda th:sum((table(th)[c][J]*V).sum(0)*F[c] for c in range(4));N1=4*SZ
    def bk(r): G=np.array([np.bincount(J.ravel(),(V*(r*F[c])).ravel(),N1) for c in range(4)]);return smooth((G*UN[:,None]).reshape(4,4,SZ),True).reshape(4,-1)
    sc=np.ones((4,N1))
    if scaled:      # each unknown by its own weight in the rows: the same answer, sooner
        own=smooth((np.array([np.bincount(J.ravel(),(V*(pr*F[c]**2)).ravel(),N1) for c in range(4)])*(UN[:,None]**2)).reshape(4,4,SZ),True).reshape(4,-1);sc=1/np.sqrt(own*.02+ridge)
    f0,b0=fw,bk;fw=lambda x:f0(x*sc);bk=lambda r_:b0(r_)*sc;R=ridge*sc*sc
    th=np.zeros((4,N1)) if pre is None else pre/sc
    for _ in range(outer):
        e=fw(th)-t;wt=pr/np.maximum(abs(e),1.);r=-bk(wt*e)-R*th;d=r.copy();rr=(r*r).sum()
        for _ in range(inner): Ad=bk(wt*fw(d))+R*d;a=rr/(d*Ad).sum();th=th+a*d;r=r-a*Ad;q2=(r*r).sum();d=r+q2/rr*d;rr=q2
        print('  round',_,'left %.4f'%abs(fw(th)-t).mean(),flush=True)
    return th*sc,abs(fw(th)-t)
def rows(F,thin=1):
    Z=points(drives(F));lo=Z['mu']<1.1;q=np.where(lo,.5/lo.mean(),.5/(~lo).mean());q=q*np.where((Z['brake'][0]>.5)&(abs(Z['n'])/RAD>10),RARE,1.);Z['p']=q/q.sum();c=np.arange(0,len(q),thin);return {a:(b[...,c] if a not in('I','W') else b[:,:,c]) for a,b in Z.items()}
def two(P,F,broad=(2.6,2.6,4.),r1=.003,r2=.3,thin=2):
    """the broad shape first, hardly pulled to nothing; the detail on top"""
    Z=rows(F,thin);th,e=solve(P,Z,broad,r1,outer=3,inner=130);T0=table(th);th,e=solve(P,Z,(1.2,1.2,1.5),r2,outer=3,inner=70,T0=T0);whole.KER=ker((1.2,1.2,1.5));return T0+table(th),e
if __name__=='__main__':
    t0=time.time();out,r1,r2=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);F=[f for f in sorted(glob.glob(C1+'kept/*.json')) if os.environ.get('WHO','all')=='all' or 'np1' not in f];P=np.load(os.environ.get('PBASE','m_4.npz'))['P'];T,e=two(P,F,r1=r1,r2=r2);np.savez(out,P=P,T=T);print(sys.argv[1:],'left over, middle %.2f, mean %.2f'%(np.median(e),e.mean()),'%.0f s'%(time.time()-t0))
