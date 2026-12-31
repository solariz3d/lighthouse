# par.py <learnt.npz> : 60 states through the Python sum, for the Rust one to be held to
import sys;from whole import *
z=np.load(sys.argv[1]);P,T=z['P'],z['T'];g=np.random.default_rng(3);o=[];n=60
no,y,tu,v,w,u=g.uniform(-1.2,1.2,n),g.uniform(-2,2,n),g.uniform(-.5,.5,n),g.uniform(40,140,n),g.uniform(3.5,18,n),g.uniform(-1,1,n);ga=g.integers(0,2,n)*1.;b=np.where(g.random(n)<.3,g.random(n),0.);ov=g.integers(0,2,n)*1.
X=ready(dict(v=v[None],w=w[None],brake=b[None],over=ov[None],gas=ga[None],nose=no[None]));a=np.clip(abs(no)/(5*RAD),0,10.9999);i=a.astype(int);a=a-i;I=X['I'][:,0]+i*(NL*NS);W=X['W'][:,0];t=(T[:,I]*W).sum(1)*(1-a)+(T[:,I+NL*NS]*W).sum(1)*a
s=np.where(no<0,-1.,1.);A=np.clip(acc(P,no,y,v,w,u,ga,b,ov,1.,tu)+s*t[0]*ramp(no)+t[1]*u+t[2]*(y-tu)+t[3]*tu,-60,60)
open('par.txt','w').write('\n'.join(' '.join('%.7g'%q for q in r) for r in zip(no,y,tu,v,w,u,ga,b,ov,A))+'\n')
