# whole.py: the yaw with its two axles all the time, and tables on the car file's own grid that only set it right: turning push = axles + mu^k x ( side x still + keen x stick + damp x yaw ), each by nose, press, speed, foot
from both import *
SZ=NN*NL*NS;UN=np.array([3.,4.,1.5,1.5])            # what one unit of a sought number is worth: rad/s2, rad/s2 a stick, 1/s
def ker(b): 
    K=[]
    for n,s in zip((NN,NL,NS),b):
        i=np.arange(n);A=np.exp(-(i[:,None]-i[None])**2/2/s**2);K.append(A/A.sum(1,keepdims=True))
    return K
KER=ker((1.2,1.2,1.5))
def smooth(th,back=False):
    a,b,c=[k.T if back else k for k in KER];return np.einsum('ia,jb,kc,...abc->...ijk',a,b,c,th.reshape(th.shape[:2]+(NN,NL,NS)),optimize=True).reshape(th.shape)
def ready(X):
    """for every row the 16 cells of press, speed and foot, and their weights"""
    v,w=X['v'],X['w']*9.81;x=np.clip((w-.17*v-.0009*v*v)/9.81/1.5,0,NL-1.0001);e=np.clip(v/20,0,NS-1.0001);B=x.astype(np.int32);S=e.astype(np.int32);x=x-B;e=e-S;b,o,g=X['brake'],X['over'],X['gas'];ft=[b,(1-b)*(1-o)*(1-g),(1-b)*(1-o)*g,(1-b)*o]
    I=[];W=[]
    for f in range(4):
        for i in(0,1):
            for j in(0,1): I.append(f*SZ+(B+i)*NS+S+j);W.append(ft[f]*(x if i else 1-x)*(e if j else 1-e))
    X['I']=np.array(I,np.int32);X['W']=np.array(W,np.float32);return X
def part3b(X,q): Y=part3(X,q);Y["F"]=X["F"][:,:,:,q];return Y
def part3(X,q): Y=part({k:a for k,a in X.items() if k not in('I','W','F')},q);Y['I']=X['I'][:,:,q];Y['W']=X['W'][:,:,q];return Y
def roll3(P,T,X,n=None,grad=None,sub=2,trace=False):
    """T [3, 4 x cells]: still, keen, damp. grad: (weights of the windows) -> cost, dT"""
    N=len(X['nose'])-1 if n is None else n;h=.02/sub;no=X['nose'][0].copy();y=X['y0'].copy();out=[no];st=[];mk=X['mu']**P[NAMES.index('mu')];M=len(no)
    for k in range(N):
        for q in range(sub):
            f=(q+.5)/sub;m=lambda a:X[a][k]*(1-f)+X[a][k+1]*f;v,w,u,tu=m('v'),m('w'),m('u'),m('turn');ex=(v,w,u,X['gas'][k],X['brake'][k],X['over'][k],X['mu'],tu);s=np.where(no<0,-1.,1.);a=np.clip(abs(no)/(5*RAD),0,10.9999);i=a.astype(np.int32);a=a-i
            I=X['I'][:,k];W=X['W'][:,k];i0=I+i*(NL*NS);g0=(T[:,i0]*W).sum(1);g1=(T[:,i0+NL*NS]*W).sum(1);g=(g0*(1-a)+g1*a)*mk;A=acc(P,no,y,*ex);ac=A+s*g[0]*ramp(no)+g[1]*u+g[2]*(y-tu)+g[3]*tu;cl=abs(ac)<60
            if grad is not None:
                d=1e-4;An=(acc(P,no+d,y,*ex)-A)/d;Ay=(acc(P,no,y+d,*ex)-A)/d;dg=(g1-g0)*mk*s/(5*RAD)*(abs(no)<54.9*RAD);st.append((i0,W,a,s*ramp(no)*mk,u*mk,(y-tu)*mk,tu*mk,(An+s*dg[0]*ramp(no)+dg[1]*u+dg[2]*(y-tu)+dg[3]*tu+g[0]*dramp(no))*cl,(Ay+g[2])*cl,cl))
            y=y+np.clip(ac,-60,60)*h;no=no+(y-tu)*h
        out.append(no)
    O=np.array(out)
    if grad is None: return O
    G=np.zeros_like(T);c=0;dn=np.zeros(M);dy=np.zeros(M);C={}
    for x in CUT:
        z=(np.clip(O[x],-3,3)-X['nose'][x])/(3*RAD);H=np.sqrt(1+z*z);c+=((H-1)*grad).sum()/len(CUT);C[x]=np.clip(z/H,-1,1)/(3*RAD)*grad/len(CUT)
    IX=[];WX=[[],[],[],[]]
    for k in range(N-1,-1,-1):
        if k+1 in C: dn=dn+C[k+1]
        for q in range(sub-1,-1,-1):
            i0,W,a,fs,fk,fd,fw,Dn,Dy,cl=st[k*sub+q];ly=(dy+dn*h);la=ly*h*cl;IX+=[i0,i0+NL*NS]
            for t,F in enumerate((fs,fk,fd,fw)): z=(la*F)[None]*W;WX[t]+=[z*(1-a),z*a]
            dn,dy=np.clip(dn+la*Dn,-300,300),np.clip(ly+la*Dy,-300,300)
    J=np.concatenate(IX).ravel()
    for t in range(4): G[t]=np.bincount(J,np.concatenate(WX[t]).ravel(),T.shape[1])
    return c,G
ramp=lambda n:np.minimum(abs(n)/.05,1.);dramp=lambda n:(abs(n)<.05)/.05      # so nothing leaps where the nose changes sides
def table(th): return smooth(th.reshape(4,4,SZ)).reshape(4,-1)*UN[:,None]
def points(D):
    """every row by itself: the yaw's change over 0.08 s round it, and all that pushes it"""
    o=[]
    for d in D:
        R=d['R'];n=len(R);y=R[:,3]+R[:,4];i=np.arange(12,n-12);j=lambda q:R[i+q];ok=np.all([np.isfinite(j(q)[:,1])&(j(q)[:,15]==1) for q in range(-3,8)],0)&(R[i,1]>36)&np.isfinite(R[i,9]);i=i[ok]
        o.append(np.c_[(y[i+2]-y[i-2])/.08,R[i,2],R[i+LEAD,9],y[i],R[i,4],R[i,1],np.maximum(R[i,6]+.17*R[i,1]+.0009*R[i,1]**2,0)/9.81,R[i,11],R[i,12],R[i,10]*(R[i,13]!=0),np.full(len(i),d['grip']/.82)])
    a,n,u,y,tu,v,w,b,o_,g,mu=np.concatenate(o).T;Z=ready(dict(v=v[None],w=w[None],brake=b[None],over=o_[None],gas=g[None]));Z.update(a=a,n=n,u=u,y=y,tu=tu,mu=mu);return Z
def press(P,T,Z,c,grad=True):
    n,u,y,tu,mu=(Z[k][c] for k in('n','u','y','tu','mu'));v,w,b,o,g=(Z[k][0,c] for k in('v','w','brake','over','gas'));mk=mu**P[NAMES.index('mu')];q=np.clip(abs(n)/(5*RAD),0,10.9999);i=q.astype(np.int32);q=q-i;I=Z['I'][:,0,c]+i*(NL*NS);W=Z['W'][:,0,c];s=np.where(n<0,-1.,1.)
    t=((T[:,I]*W).sum(1)*(1-q)+(T[:,I+NL*NS]*W).sum(1)*q)*mk;F=(s*ramp(n),u,y-tu,tu);e=np.clip(acc(P,n,y,v,w,u,g,b,o,mu,tu),-90,90)+t[0]*F[0]+t[1]*F[1]+t[2]*F[2]+t[3]*F[3]
    if not grad: return e
    z=(e-Z['a'][c])/3;H=np.sqrt(1+z*z);h=z/H/3/len(c)*mk;J=np.concatenate([I,I+NL*NS]).ravel();return (H-1).mean(),np.array([np.bincount(J,np.concatenate([(h*f)[None]*W*(1-q),(h*f)[None]*W*q]).ravel(),T.shape[1]) for f in F])
NOFEED=[int(x) for x in os.environ.get('NOFEED','2').split(',') if x]     # tables that may only take from a turning, never feed it: 2 by the nose's rate, 3 by the way's
def held(T):
    T=T.copy()
    for k in NOFEED: T[k]=np.minimum(T[k],0)
    return T
def learn(P,X,Z=None,by_row=0.,T0=0.,rounds=160,many=900,seed=0,ridge=.02,rate=.05,W=None,log=True):
    rng=np.random.default_rng(seed);th=np.zeros((4,4*SZ));m=th*0;s=th*0;n0=abs(X['nose']).max(0)/RAD;sl=abs(.3*X['nose']-.09*X['u']).max(0)
    if W is None: W=np.where(n0<8,.5,1.)*np.where(sl>.08,2,1.)*np.where(n0>42,WIDE,np.where(n0>30,1.5,1.))
    lo=X['mu']<1.1;W=W*np.where(lo,.5/lo.mean(),.5/max((~lo).mean(),1e-9));p=W/W.sum();e=0
    for t in range(1,rounds+1):
        S=part3(X,rng.choice(len(p),many,p=p));Tr=T0+table(th);Th=held(Tr);c,G=roll3(P,Th,S,grad=np.full(many,1/many));
        if Z is not None: q=rng.choice(len(Z['a']),6000,p=Z['p']);G=G+by_row*press(P,Th,Z,q)[1]
        G[(Tr>Th)&(G<0)]=0      # held at 0 and would go over: no push from there
        g=smooth((G*UN[:,None]).reshape(4,4,SZ),True).reshape(4,-1)+ridge*th/SZ;e=.95*e+.05*c if t>1 else c
        m=.9*m+.1*g;s=.98*s+.02*g*g;th-=rate*(1 if t<rounds*.6 else .3)*(m/(1-.9**t))/(np.sqrt(s/(1-.98**t))+3e-6)
        if log and (t%40==0 or t==1): print('round',t,'%.4f'%e,flush=True)
    return held(T0+table(th))
def miss3(P,T,X,at=(12,25,50)):
    O=roll3(P,T,X);return [np.minimum(abs(O[a]-X['nose'][a])/RAD,25) for a in at]
def rows(tsv):
    h=open(tsv).readline().rstrip('\n').split('\t');A=np.genfromtxt(tsv,skip_header=1,delimiter='\t',usecols=[h.index('row'),h.index('phase')],invalid_raise=False);return A
def spins(f,tsv,starts=(3000,3040,3060,3075,3085,3095,3105),b=3121):
    d=drives([f])[0];A=rows(tsv);t=np.arange(len(A))*.012;ok=(A[:,1]==1)&(t>5);T=d['R'][:,0];j=np.nanargmin(abs(T-t[ok&(A[:,0]>=b)][0]));o=[]
    for a in starts:
        i=np.nanargmin(abs(T-t[ok&(A[:,0]>=a)][0]));X=windows([d],every=1,n=j-i);k=np.argmin(abs(X['i']-i));o.append(ready(lay(part(X,np.array([k])))))
    return o
C1='Z:/consonance/b-d1002/carfile/';E='Z:/consonance/e-d1002/drives/'
SETS=(('np1',C1+'kept/e_d902_np1.json'),('np1g','new/b_d902_np1g.json'),('wild','new/e_d902_wild.json'),('hfoot','new/e_d902_hfoot.json'),('Sakura',C1+'judge/e_d902_np1sakura.json'),('Centrifuge',C1+'judge/e_d902_np1centri.json'),('wildcentri','new/e_d902_wildcentri.json'))
def tell(P,T,learnt=None):
    B=np.r_[P0,E0];print('miss of the nose, degrees, mean of 0.25 and 0.5 s: b30 > axles alone > with tables; and at 1 s');Z=np.zeros_like(T)
    for nm,f in((('learnt',None),) if learnt is not None else ())+SETS:
        Y=learnt if f is None else ready(lay(windows(drives([f]),every=3)));a,z,b=miss2(B,Y,True),miss3(P,Z,Y),miss3(P,T,Y);v=Y['v'][0]>84;s=abs(.3*Y['nose']-.09*Y['u'])[:25].max(0)>.08;g=lambda m,q:(m[0]+m[1])[q].mean()/2
        print('%-11s %5d all %.2f > %.2f > %.2f | over 302 %.2f > %.2f > %.2f | rear slipping (%d) %.2f > %.2f > %.2f | 1 s %.2f > %.2f'%(nm,len(v),*(g(x,v|True) for x in(a,z,b)),*(g(x,v) for x in(a,z,b)),s.sum(),*(g(x,s) for x in(a,z,b)),a[2].mean(),b[2].mean()))
    for nm,f in(('np1',C1+'kept/e_d902_np1.json'),('wild','new/e_d902_wild.json')):
        S=spins(f,E+'e_d902_%s.tsv'%nm);Q=spins(f,E+'e_d902_%s.tsv'%nm,b=3138);print('nose at 3138',nm,'game %.0f | with tables %s'%(Q[0]['nose'][-1][0]/RAD,' '.join('%.0f'%(roll3(P,T,x)[-1][0]/RAD) for x in Q)));print('nose at 3121 from 3000 3040 3060 3075 3085 3095 3105',nm,'game %.0f | b30 %s | axles %s | with tables %s'%(S[0]['nose'][-1][0]/RAD,*(' '.join('%.0f'%(r(x)[-1][0]/RAD) for x in S) for r in(lambda x:roll2(B,x,plain=True),lambda x:roll3(P,Z,x),lambda x:roll3(P,T,x)))))
