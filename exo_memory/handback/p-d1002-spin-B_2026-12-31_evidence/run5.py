# run5.py <start .npz> <out> <row weight> <ridge> <rounds> : the rolled learning, from a start solved on the rows. WHO=noT leaves the network's Thunderhead drives out
import sys,time;from whole import *
RARE=float(os.environ.get('RARE','1'))
t=time.time();a,out,rw,rg,R=sys.argv[1],sys.argv[2],*(float(x) for x in sys.argv[3:6]);z=np.load(a);P,T0=z['P'],z['T'];F=[f for f in sorted(glob.glob(C1+'kept/*.json')) if os.environ.get('WHO','all')=='all' or 'np1' not in f]
D=drives(F);X=ready(lay(windows(D,every=14)));Z=points(D);n0=abs(Z['n'])/RAD;q=np.where(n0<6,.3,1.)*np.where(Z['brake'][0]>.5,np.where(n0>10,RARE,2),1.)*np.where(n0>20,2,1.);lo=Z['mu']<1.1;q=q*np.where(lo,.5/lo.mean(),.5/(~lo).mean());Z['p']=q/q.sum()
RARE_=min(RARE,6);n1=abs(X['nose']).max(0)/RAD;sl=abs(.3*X['nose']-.09*X['u']).max(0);W=np.where(n1<8,.5,1.)*np.where(sl>.08,2,1.)*np.where(n1>42,4,np.where(n1>30,1.5,1.))*np.where((X['brake'].mean(0)>.4)&(n1>10),RARE_,1.)
T=learn(P,X,Z,rw,T0,rounds=int(R),seed=int(os.environ.get('SEED','2')),ridge=rg,W=W,rate=float(os.environ.get('RATE','.03')));np.savez(out,P=P,T=T);print('learnt %.0f s'%(time.time()-t))
